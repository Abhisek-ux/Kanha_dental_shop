import ReturnRequest from '../models/ReturnRequest.model.js';
import Order from '../models/Order.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';
import { sendEmail, emailTemplates } from '../utils/email.js';
import { logActivity } from '../utils/activityLogger.js';
import { notifyAdmins } from '../config/socket.js';

const RETURN_WINDOW_DAYS = 7;

// @POST /api/returns  (logged-in customer)
export const createReturnRequest = asyncHandler(async (req, res) => {
  const { orderId, items, reason, notes } = req.body;
  if (!orderId || !items?.length || !reason?.trim()) {
    return errorResponse(res, 'Order, items, and a reason are required', 400);
  }

  const order = await Order.findById(orderId);
  if (!order) return errorResponse(res, 'Order not found', 404);
  if (order.user?.toString() !== req.user._id.toString()) {
    return errorResponse(res, 'Not authorized', 403);
  }
  if (order.status !== 'delivered') {
    return errorResponse(res, 'Only delivered orders are eligible for return', 400);
  }

  const deliveredAt = order.deliveredAt || order.updatedAt;
  const daysSinceDelivery = (Date.now() - new Date(deliveredAt).getTime()) / (1000 * 60 * 60 * 24);
  if (daysSinceDelivery > RETURN_WINDOW_DAYS) {
    return errorResponse(res, `The return window (${RETURN_WINDOW_DAYS} days from delivery) has passed for this order`, 400);
  }

  const existing = await ReturnRequest.findOne({ order: orderId, status: { $ne: 'rejected' } });
  if (existing) return errorResponse(res, 'A return request already exists for this order', 400);

  const returnReq = await ReturnRequest.create({
    order: orderId,
    user: req.user._id,
    items,
    reason: reason.trim(),
    notes: notes?.trim() || '',
  });

  try {
    notifyAdmins('return:requested', { orderId: order.orderId, customerName: req.user.name });
  } catch (err) {
    console.error('Socket notification error:', err);
  }

  return successResponse(res, { returnRequest: returnReq }, 'Return request submitted', 201);
});

// @GET /api/returns/my  (logged-in customer)
export const getMyReturnRequests = asyncHandler(async (req, res) => {
  const returns = await ReturnRequest.find({ user: req.user._id })
    .populate('order', 'orderId total')
    .sort({ createdAt: -1 })
    .lean();
  return successResponse(res, { returns });
});

// @GET /api/returns  (admin/employee — all requests, filterable by status)
export const getAllReturnRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const returns = await ReturnRequest.find(filter)
    .populate('user', 'name email phone')
    .populate('order', 'orderId total paymentMethod')
    .sort({ createdAt: -1 })
    .lean();

  return successResponse(res, { returns });
});

// @PATCH /api/returns/:id/status  (admin/employee)
export const updateReturnStatus = asyncHandler(async (req, res) => {
  const { status, adminNote, refundAmount } = req.body;
  const validStatuses = ['approved', 'rejected', 'refunded'];
  if (!validStatuses.includes(status)) return errorResponse(res, 'Invalid status', 400);

  const returnReq = await ReturnRequest.findById(req.params.id).populate('user', 'name email').populate('order', 'orderId total paymentStatus');
  if (!returnReq) return errorResponse(res, 'Return request not found', 404);

  returnReq.status = status;
  returnReq.adminNote = adminNote || returnReq.adminNote;
  returnReq.processedBy = req.user._id;
  returnReq.processedAt = new Date();
  if (status === 'refunded') {
    returnReq.refundAmount = refundAmount || returnReq.order.total;
    await Order.findByIdAndUpdate(returnReq.order._id, { paymentStatus: 'refunded' });
  }
  await returnReq.save();

  if (returnReq.user?.email) {
    sendEmail(returnReq.user.email, emailTemplates.returnStatusUpdate(returnReq, returnReq.user, returnReq.order))
      .catch(err => console.error('Email error:', err));
  }

  logActivity(req, `${status === 'refunded' ? 'Processed refund' : status === 'approved' ? 'Approved' : 'Rejected'} return request`, 'order', {
    details: `Order ${returnReq.order.orderId}: return ${status}${status === 'refunded' ? ` — ₹${returnReq.refundAmount.toLocaleString()}` : ''}`,
    targetType: 'Order', targetId: returnReq.order.orderId,
  });

  return successResponse(res, { returnRequest: returnReq }, `Return request ${status}`);
});
