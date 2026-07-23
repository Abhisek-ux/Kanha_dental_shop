import Order from '../models/Order.model.js';
import Product from '../models/Product.model.js';
import User from '../models/User.model.js';
import Coupon from '../models/Coupon.model.js';
import fs from 'fs';
import { asyncHandler, successResponse, errorResponse, paginatedResponse } from '../utils/response.js';
import { sendEmail, emailTemplates } from '../utils/email.js';
import { notifyUser, notifyAdmins } from '../config/socket.js';
import generateInvoicePDF from '../utils/pdfGenerator.js';
import { logActivity } from '../utils/activityLogger.js';
import { toCSV, sendCSV } from '../utils/csvExport.js';

// Helper: deduct stock after order
const deductStock = async (items) => {
  const ops = items.map(item => ({
    updateOne: {
      filter: { _id: item.product },
      update: { $inc: { stock: -item.qty } },
    },
  }));
  await Product.bulkWrite(ops);

  // Check for low stock after deduction and notify admins
  try {
    for (const item of items) {
      const product = await Product.findById(item.product).select('name stock');
      if (product && product.stock <= 10) {
        notifyAdmins('stock:low', {
          productId: product._id,
          productName: product.name,
          currentStock: product.stock,
        });
      }
    }
  } catch (err) {
    console.error('Low stock check error:', err.message);
  }
};

// Helper: restore stock (on cancel)
const restoreStock = async (items) => {
  const ops = items.map(item => ({
    updateOne: {
      filter: { _id: item.product },
      update: { $inc: { stock: item.qty } },
    },
  }));
  await Product.bulkWrite(ops);
};

// @POST /api/orders
export const placeOrder = asyncHandler(async (req, res) => {
  const { items, address, paymentMethod, paymentDetails, customerName, customerPhone, guestEmail, isWalkIn, notes, couponCode } = req.body;

  if (!items || items.length === 0) return errorResponse(res, 'Order must have at least one item', 400);

  const isGuest = !req.user && !isWalkIn;
  if (isGuest) {
    if (!customerName?.trim() || !customerPhone?.trim() || !guestEmail?.trim()) {
      return errorResponse(res, 'Name, phone, and email are required for guest checkout', 400);
    }
  }

  // Fetch products to verify price + stock
  const productIds = items.map(i => i.product);
  const products = await Product.find({ _id: { $in: productIds } });

  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const prod = products.find(p => p._id.toString() === item.product);
    if (!prod) return errorResponse(res, `Product ${item.product} not found`, 404);
    if (prod.stock < item.qty) return errorResponse(res, `Insufficient stock for ${prod.name}`, 400);

    const { unitPrice, totalPrice: lineTotal } = prod.calculateBulkPrice(item.qty);
    subtotal += lineTotal;
    orderItems.push({
      product: prod._id,
      name: prod.name,
      brand: prod.brand,
      image: prod.image,
      price: unitPrice,
      mrp: prod.mrp,
      qty: item.qty,
      total: lineTotal,
    });
  }

  // Validate & apply coupon, if provided
  let discount = 0;
  let appliedCoupon = null;
  if (couponCode) {
    appliedCoupon = await Coupon.findOne({ code: couponCode.trim().toUpperCase() });
    if (!appliedCoupon) return errorResponse(res, 'Invalid coupon code', 404);
    const check = appliedCoupon.isValidFor(subtotal);
    if (!check.valid) return errorResponse(res, check.reason, 400);
    discount = appliedCoupon.calculateDiscount(subtotal);
  }

  const shipping = subtotal >= 2000 ? 0 : 150;
  const gst = Math.round((subtotal - discount) * 0.18);
  const total = subtotal - discount + gst + shipping;

  const order = await Order.create({
    user: isWalkIn || isGuest ? undefined : req.user?._id,
    customerName: req.user?.name || customerName,
    customerPhone: req.user?.phone || customerPhone,
    guestEmail: isGuest ? guestEmail.trim() : undefined,
    isWalkIn: !!isWalkIn,
    items: orderItems,
    address: address || {},
    subtotal, gst, shipping, discount, total,
    paymentMethod: paymentMethod || 'Cash',
    paymentStatus: paymentMethod === 'COD' || paymentMethod === 'Cash' ? 'pending' : 'paid',
    paymentDetails: paymentDetails || undefined,
    billedBy: req.user?._id,
    notes,
    statusHistory: [{ status: 'processing', changedAt: new Date(), changedBy: req.user?._id }],
  });

  if (appliedCoupon) {
    appliedCoupon.usedCount += 1;
    await appliedCoupon.save();
  }

  // Deduct stock
  await deductStock(orderItems);

  // Populate user data if exists
  let populatedOrder = order;
  if (order.user) {
    populatedOrder = await Order.findById(order._id).populate('user', 'name email');

    // Send confirmation email (async, don't wait)
    if (populatedOrder.user?.email) {
      sendEmail(populatedOrder.user.email, emailTemplates.orderConfirmation(populatedOrder, populatedOrder.user))
        .catch(err => console.error('Email error:', err));
    }

    // Real-time notification to user
    try {
      notifyUser(populatedOrder.user._id, 'order:placed', {
        orderId: populatedOrder.orderId,
        total: populatedOrder.total,
      });
    } catch (err) {
      console.error('Socket notification error:', err);
    }
  } else if (order.guestEmail) {
    // Guest checkout — send confirmation to the email they provided
    sendEmail(order.guestEmail, emailTemplates.orderConfirmation(order, { name: order.customerName }))
      .catch(err => console.error('Email error:', err));
  }

  // Notify admins of new order
  try {
    notifyAdmins('order:new', {
      orderId: populatedOrder.orderId,
      customerName: populatedOrder.customerName,
      total: populatedOrder.total,
    });
  } catch (err) {
    console.error('Socket notification error:', err);
  }

  return successResponse(res, { order: populatedOrder }, 'Order placed successfully', 201);
});

// @GET /api/orders  (admin/superadmin — all orders)
export const getAllOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, paymentMethod, search, from, to } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (paymentMethod) filter.paymentMethod = paymentMethod;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to)   filter.createdAt.$lte = new Date(new Date(to).setHours(23, 59, 59));
  }
  if (search) filter.$or = [
    { orderId: new RegExp(search, 'i') },
    { customerName: new RegExp(search, 'i') },
    { customerPhone: new RegExp(search, 'i') },
  ];

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit))
      .populate('user', 'name email phone')
      .populate('billedBy', 'name')
      .lean(),
    Order.countDocuments(filter),
  ]);
  return paginatedResponse(res, orders, total, page, limit);
});

// @GET /api/orders/export  (admin/superadmin/employee — CSV download, same filters as getAllOrders)
export const exportOrdersCSV = asyncHandler(async (req, res) => {
  const { status, paymentMethod, from, to } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (paymentMethod) filter.paymentMethod = paymentMethod;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to)   filter.createdAt.$lte = new Date(new Date(to).setHours(23, 59, 59));
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 })
    .populate('user', 'name email phone')
    .populate('billedBy', 'name')
    .lean();

  const csv = toCSV(orders, [
    { key: 'orderId', label: 'Order ID' },
    { key: (o) => new Date(o.createdAt).toLocaleString('en-IN'), label: 'Date' },
    { key: 'customerName', label: 'Customer' },
    { key: 'customerPhone', label: 'Phone' },
    { key: (o) => o.isWalkIn ? 'Walk-in' : 'Online', label: 'Type' },
    { key: (o) => o.items?.length || 0, label: 'Items' },
    { key: 'subtotal', label: 'Subtotal' },
    { key: 'discount', label: 'Discount' },
    { key: 'gst', label: 'GST' },
    { key: 'shipping', label: 'Shipping' },
    { key: 'total', label: 'Total' },
    { key: 'paymentMethod', label: 'Payment Method' },
    { key: 'paymentStatus', label: 'Payment Status' },
    { key: 'status', label: 'Status' },
    { key: (o) => o.billedBy?.name || '', label: 'Billed By' },
  ]);

  logActivity(req, 'Exported orders CSV', 'order', {
    details: `Exported ${orders.length} orders to CSV`,
    metadata: { count: orders.length, filters: { status, paymentMethod, from, to } },
  });

  sendCSV(res, `orders-export-${Date.now()}.csv`, csv);
});
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  return successResponse(res, { orders });
});

// @GET /api/orders/:id
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate('billedBy', 'name');
  if (!order) return errorResponse(res, 'Order not found', 404);

  // Logged-in customers can only view their own orders. Orders with no `user`
  // (guest checkout or walk-in) are viewable by direct link — the order's
  // unguessable ID itself acts as the access credential, same as most guest
  // checkout confirmation pages. Staff can view any order.
  if (req.user) {
    if (req.user.role === 'user' && order.user?._id.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Not authorized', 403);
    }
  } else if (order.user) {
    // No one is logged in, but this order belongs to a real account — don't expose it.
    return errorResponse(res, 'Not authorized', 403);
  }

  return successResponse(res, { order });
});

// @PATCH /api/orders/:id/status  (admin/employee)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['processing', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return errorResponse(res, 'Invalid status', 400);
  }

  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) return errorResponse(res, 'Order not found', 404);

  const oldStatus = order.status;

  // Restore stock if cancelled
  if (status === 'cancelled' && order.status !== 'cancelled') {
    await restoreStock(order.items);
  }

  order.status = status;
  order.statusHistory = order.statusHistory || [];
  order.statusHistory.push({ status, changedAt: new Date(), changedBy: req.user._id });
  await order.save();

  // Send email notification
  if (order.user?.email) {
    sendEmail(order.user.email, emailTemplates.orderStatusUpdate(order, order.user, status))
      .catch(err => console.error('Email error:', err));
  }

  // Real-time notification
  try {
    if (order.user) {
      notifyUser(order.user._id, 'order:status-updated', {
        orderId: order.orderId,
        oldStatus,
        newStatus: status,
      });
    }
  } catch (err) {
    console.error('Socket notification error:', err);
  }

  logActivity(req, `Updated order status to "${status}"`, 'order', {
    details: `Order ${order.orderId}: ${oldStatus} → ${status}`,
    targetType: 'Order',
    targetId: order.orderId,
    metadata: { oldStatus, newStatus: status },
  });

  return successResponse(res, { order }, 'Order status updated');
});

// @PATCH /api/orders/:id/cancel  (logged-in user — cancels their own order)
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) return errorResponse(res, 'Order not found', 404);

  if (order.user?._id.toString() !== req.user._id.toString()) {
    return errorResponse(res, 'Not authorized', 403);
  }

  const cancellableStatuses = ['processing', 'confirmed'];
  if (!cancellableStatuses.includes(order.status)) {
    return errorResponse(res, `Order cannot be cancelled once it is ${order.status}`, 400);
  }

  await restoreStock(order.items);
  order.status = 'cancelled';
  order.statusHistory = order.statusHistory || [];
  order.statusHistory.push({ status: 'cancelled', changedAt: new Date(), changedBy: req.user._id });
  await order.save();

  if (order.user?.email) {
    sendEmail(order.user.email, emailTemplates.orderStatusUpdate(order, order.user, 'cancelled'))
      .catch(err => console.error('Email error:', err));
  }

  try {
    notifyAdmins('order:cancelled', { orderId: order.orderId, cancelledBy: order.user?.name });
  } catch (err) {
    console.error('Socket notification error:', err);
  }

  return successResponse(res, { order }, 'Order cancelled successfully');
});

// @DELETE /api/orders/:id  (superadmin only)
export const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) return errorResponse(res, 'Order not found', 404);
  return successResponse(res, {}, 'Order deleted');
});

// @GET /api/orders/:id/invoice  (download PDF invoice)
export const downloadInvoice = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) return errorResponse(res, 'Order not found', 404);

  // Check authorization (same guest-access model as getOrder)
  if (req.user) {
    if (req.user.role === 'user' && order.user?._id.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Not authorized', 403);
    }
  } else if (order.user) {
    return errorResponse(res, 'Not authorized', 403);
  }

  try {
    const { filePath, fileName } = await generateInvoicePDF(order, order.user);
    
    res.download(filePath, fileName, (err) => {
      if (err) {
        console.error('Download error:', err);
        return errorResponse(res, 'Error downloading invoice', 500);
      }
      // Clean up file after download
      setTimeout(() => {
        try {
          fs.unlinkSync(filePath);
        } catch (e) {
          console.error('File cleanup error:', e);
        }
      }, 1000);
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    return errorResponse(res, 'Error generating invoice', 500);
  }
});
