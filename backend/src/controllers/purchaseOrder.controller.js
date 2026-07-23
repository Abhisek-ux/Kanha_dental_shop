import PurchaseOrder from '../models/PurchaseOrder.model.js';
import Product from '../models/Product.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';
import { logActivity } from '../utils/activityLogger.js';

const generatePoNumber = () => `PO-${Date.now().toString().slice(-8)}-${Math.floor(Math.random() * 1000)}`;

// @GET /api/purchase-orders  (admin/employee — filterable by status)
export const getPurchaseOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const orders = await PurchaseOrder.find(filter)
    .populate('supplier', 'name contactPerson phone')
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 })
    .lean();

  return successResponse(res, { purchaseOrders: orders });
});

// @GET /api/purchase-orders/:id
export const getPurchaseOrder = asyncHandler(async (req, res) => {
  const order = await PurchaseOrder.findById(req.params.id)
    .populate('supplier')
    .populate('createdBy', 'name');
  if (!order) return errorResponse(res, 'Purchase order not found', 404);
  return successResponse(res, { purchaseOrder: order });
});

// @POST /api/purchase-orders  (admin/employee)
export const createPurchaseOrder = asyncHandler(async (req, res) => {
  const { supplier, items, expectedDelivery, notes, status } = req.body;
  if (!supplier || !items?.length) return errorResponse(res, 'Supplier and at least one item are required', 400);

  const totalCost = items.reduce((sum, i) => sum + (i.costPrice * i.qty), 0);

  const po = await PurchaseOrder.create({
    poNumber: generatePoNumber(),
    supplier,
    items: items.map(i => ({ product: i.product, name: i.name, qty: i.qty, costPrice: i.costPrice, qtyReceived: 0 })),
    totalCost,
    expectedDelivery,
    notes,
    status: status === 'ordered' ? 'ordered' : 'draft',
    orderedAt: status === 'ordered' ? new Date() : undefined,
    createdBy: req.user._id,
  });

  logActivity(req, status === 'ordered' ? 'Placed purchase order' : 'Created purchase order (draft)', 'inventory', {
    details: `${po.poNumber} — ${items.length} item(s), ₹${totalCost.toLocaleString()}`,
    targetType: 'PurchaseOrder', targetId: po.poNumber,
  });

  return successResponse(res, { purchaseOrder: po }, 'Purchase order created', 201);
});

// @PATCH /api/purchase-orders/:id/status  (admin/employee — mark as ordered or cancelled)
export const updatePurchaseOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['ordered', 'cancelled'].includes(status)) {
    return errorResponse(res, 'Can only manually set status to "ordered" or "cancelled" here', 400);
  }

  const po = await PurchaseOrder.findById(req.params.id);
  if (!po) return errorResponse(res, 'Purchase order not found', 404);
  if (!['draft', 'ordered'].includes(po.status)) {
    return errorResponse(res, `Cannot change status once a purchase order is ${po.status}`, 400);
  }

  po.status = status;
  if (status === 'ordered') po.orderedAt = new Date();
  await po.save();

  logActivity(req, status === 'ordered' ? 'Confirmed purchase order' : 'Cancelled purchase order', 'inventory', {
    details: `${po.poNumber} marked ${status}`,
    targetType: 'PurchaseOrder', targetId: po.poNumber,
  });

  return successResponse(res, { purchaseOrder: po }, `Purchase order ${status}`);
});

// @POST /api/purchase-orders/:id/receive  (admin/employee — record stock received, full or partial)
export const receiveStock = asyncHandler(async (req, res) => {
  const { receipts } = req.body; // [{ product, qty }] — qty being received now
  if (!Array.isArray(receipts) || receipts.length === 0) {
    return errorResponse(res, 'receipts must be a non-empty array', 400);
  }

  const po = await PurchaseOrder.findById(req.params.id);
  if (!po) return errorResponse(res, 'Purchase order not found', 404);
  if (!['ordered', 'partially_received'].includes(po.status)) {
    return errorResponse(res, `Cannot receive stock for a purchase order that is ${po.status}`, 400);
  }

  const stockOps = [];
  for (const receipt of receipts) {
    const item = po.items.find(i => i.product.toString() === receipt.product);
    if (!item) continue;

    const remaining = item.qty - item.qtyReceived;
    const receiveQty = Math.min(Number(receipt.qty) || 0, remaining);
    if (receiveQty <= 0) continue;

    item.qtyReceived += receiveQty;
    stockOps.push({ updateOne: { filter: { _id: item.product }, update: { $inc: { stock: receiveQty } } } });
  }

  if (stockOps.length === 0) return errorResponse(res, 'Nothing to receive', 400);
  await Product.bulkWrite(stockOps);

  const fullyReceived = po.items.every(i => i.qtyReceived >= i.qty);
  po.status = fullyReceived ? 'received' : 'partially_received';
  if (fullyReceived) po.receivedAt = new Date();
  await po.save();

  logActivity(req, fullyReceived ? 'Received purchase order (complete)' : 'Received purchase order (partial)', 'inventory', {
    details: `${po.poNumber} — stock updated for ${stockOps.length} item(s)`,
    targetType: 'PurchaseOrder', targetId: po.poNumber,
  });

  return successResponse(res, { purchaseOrder: po }, `Stock received — ${po.status.replace('_', ' ')}`);
});

// @DELETE /api/purchase-orders/:id  (admin — draft only)
export const deletePurchaseOrder = asyncHandler(async (req, res) => {
  const po = await PurchaseOrder.findById(req.params.id);
  if (!po) return errorResponse(res, 'Purchase order not found', 404);
  if (po.status !== 'draft') return errorResponse(res, 'Only draft purchase orders can be deleted', 400);

  await po.deleteOne();
  return successResponse(res, {}, 'Purchase order deleted');
});
