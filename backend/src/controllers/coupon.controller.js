import Coupon from '../models/Coupon.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';
import { logActivity } from '../utils/activityLogger.js';

// @POST /api/coupons/validate  (any logged-in user — check a code against cart total)
export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, orderValue } = req.body;
  if (!code) return errorResponse(res, 'Coupon code is required', 400);

  const coupon = await Coupon.findOne({ code: code.trim().toUpperCase() });
  if (!coupon) return errorResponse(res, 'Invalid coupon code', 404);

  const check = coupon.isValidFor(Number(orderValue) || 0);
  if (!check.valid) return errorResponse(res, check.reason, 400);

  const discount = coupon.calculateDiscount(Number(orderValue) || 0);
  return successResponse(res, {
    coupon: { code: coupon.code, description: coupon.description, discountType: coupon.discountType, discountValue: coupon.discountValue },
    discount,
  }, 'Coupon applied');
});

// @GET /api/coupons  (admin/superadmin)
export const getAllCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  return successResponse(res, { coupons });
});

// @POST /api/coupons  (admin/superadmin)
export const createCoupon = asyncHandler(async (req, res) => {
  const { code, description, discountType, discountValue, maxDiscount, minOrderValue, usageLimit, expiresAt } = req.body;
  if (!code || discountValue == null) return errorResponse(res, 'Code and discount value are required', 400);

  const exists = await Coupon.findOne({ code: code.trim().toUpperCase() });
  if (exists) return errorResponse(res, 'A coupon with this code already exists', 400);

  const coupon = await Coupon.create({
    code, description, discountType, discountValue, maxDiscount, minOrderValue, usageLimit, expiresAt,
    createdBy: req.user._id,
  });
  logActivity(req, 'Created coupon', 'coupon', {
    details: `${coupon.code} — ${discountType === 'flat' ? `₹${discountValue} off` : `${discountValue}% off`}`,
    targetType: 'Coupon', targetId: coupon.code,
  });
  return successResponse(res, { coupon }, 'Coupon created', 201);
});

// @PUT /api/coupons/:id  (admin/superadmin)
export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!coupon) return errorResponse(res, 'Coupon not found', 404);
  logActivity(req, 'Updated coupon', 'coupon', {
    details: `${coupon.code} settings updated`,
    targetType: 'Coupon', targetId: coupon.code,
  });
  return successResponse(res, { coupon }, 'Coupon updated');
});

// @DELETE /api/coupons/:id  (admin/superadmin)
export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) return errorResponse(res, 'Coupon not found', 404);
  logActivity(req, 'Deleted coupon', 'coupon', {
    details: `${coupon.code} removed`,
    targetType: 'Coupon', targetId: coupon.code,
  });
  return successResponse(res, {}, 'Coupon deleted');
});
