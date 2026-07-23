import Order from '../models/Order.model.js';
import Product from '../models/Product.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';
import { logActivity } from '../utils/activityLogger.js';

// @POST /api/billing/create  (admin/employee — walk-in billing)
export const createBill = asyncHandler(async (req, res) => {
  const { customerName, customerPhone, customerAddress, items, paymentMethod } = req.body;

  if (!customerName) return errorResponse(res, 'Customer name is required', 400);
  if (!items || items.length === 0) return errorResponse(res, 'At least one item required', 400);

  // Fetch + verify products
  const productIds = items.map(i => i.productId);
  const products = await Product.find({ _id: { $in: productIds } });

  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const prod = products.find(p => p._id.toString() === item.productId);
    if (!prod) return errorResponse(res, `Product not found: ${item.productId}`, 404);
    if (prod.stock < item.qty) return errorResponse(res, `Insufficient stock for ${prod.name} (available: ${prod.stock})`, 400);

    const { unitPrice, totalPrice: lineTotal } = prod.calculateBulkPrice(item.qty);
    subtotal += lineTotal;
    orderItems.push({
      product: prod._id,
      name:    prod.name,
      brand:   prod.brand,
      image:   prod.image,
      price:   unitPrice,
      mrp:     prod.mrp,
      qty:     item.qty,
      total:   lineTotal,
    });
  }

  const gst      = Math.round(subtotal * 0.18);
  const shipping = 0; // walk-in = no shipping
  const total    = subtotal + gst;

  const order = await Order.create({
    customerName,
    customerPhone: customerPhone || '',
    isWalkIn: true,
    items: orderItems,
    address: { full: customerAddress || 'Walk-in Customer' },
    subtotal, gst, shipping, total,
    paymentMethod: paymentMethod || 'Cash',
    paymentStatus: 'paid',
    status: 'delivered',
    billedBy: req.user._id,
    statusHistory: [{ status: 'delivered', changedAt: new Date(), changedBy: req.user._id }],
  });

  // Deduct stock
  const ops = orderItems.map(i => ({
    updateOne: { filter: { _id: i.product }, update: { $inc: { stock: -i.qty } } },
  }));
  await Product.bulkWrite(ops);

  // Populate billedBy for response
  await order.populate('billedBy', 'name');

  logActivity(req, 'Created bill', 'billing', {
    details: `Billed ₹${total.toLocaleString()} for ${customerName} (${orderItems.length} item${orderItems.length > 1 ? 's' : ''})`,
    targetType: 'Order',
    targetId: order.orderId,
    metadata: { total, itemCount: orderItems.length, paymentMethod: paymentMethod || 'Cash' },
  });

  return successResponse(res, { bill: order }, 'Bill created & stock updated', 201);
});

// @GET /api/billing/today  (admin/employee)
export const getTodayBills = asyncHandler(async (req, res) => {
  const start = new Date(); start.setHours(0,0,0,0);
  const end   = new Date(); end.setHours(23,59,59,999);

  const bills = await Order.find({
    isWalkIn: true,
    createdAt: { $gte: start, $lte: end },
  }).populate('billedBy', 'name').sort({ createdAt: -1 });

  const totalRevenue = bills.reduce((s, b) => s + b.total, 0);
  return successResponse(res, { bills, count: bills.length, totalRevenue });
});

// @GET /api/billing/:id  (admin/employee)
export const getBill = asyncHandler(async (req, res) => {
  const bill = await Order.findById(req.params.id).populate('billedBy', 'name');
  if (!bill) return errorResponse(res, 'Bill not found', 404);
  return successResponse(res, { bill });
});
