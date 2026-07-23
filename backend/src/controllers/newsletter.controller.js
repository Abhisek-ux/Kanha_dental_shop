import Newsletter from '../models/Newsletter.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';

// @POST /api/newsletter/subscribe  (public)
export const subscribe = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return errorResponse(res, 'Please enter a valid email address', 400);
  }

  const existing = await Newsletter.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    if (existing.isActive) return successResponse(res, {}, "You're already subscribed!");
    existing.isActive = true;
    await existing.save();
    return successResponse(res, {}, 'Welcome back! Subscription reactivated.');
  }

  await Newsletter.create({ email: email.toLowerCase().trim() });
  return successResponse(res, {}, 'Subscribed successfully! 🦷', 201);
});

// @GET /api/newsletter  (admin/superadmin)
export const getSubscribers = asyncHandler(async (req, res) => {
  const subscribers = await Newsletter.find({ isActive: true }).sort({ createdAt: -1 });
  return successResponse(res, { subscribers });
});
