import ActivityLog from '../models/ActivityLog.model.js';
import { asyncHandler, successResponse } from '../utils/response.js';

// @GET /api/activity-logs  (admin/superadmin) — filterable, paginated
export const getActivityLogs = asyncHandler(async (req, res) => {
  const { user, category, from, to, page = 1, limit = 50 } = req.query;

  const filter = {};
  if (user) filter.user = user;
  if (category) filter.category = category;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [logs, total] = await Promise.all([
    ActivityLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
    ActivityLog.countDocuments(filter),
  ]);

  return successResponse(res, {
    logs,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
  });
});

// @GET /api/activity-logs/summary  (admin/superadmin) — per-employee activity counts, last 30 days
export const getActivitySummary = asyncHandler(async (req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const summary = await ActivityLog.aggregate([
    { $match: { createdAt: { $gte: since } } },
    {
      $group: {
        _id: '$user',
        userName: { $first: '$userName' },
        userRole: { $first: '$userRole' },
        totalActions: { $sum: 1 },
        lastActive: { $max: '$createdAt' },
      },
    },
    { $sort: { totalActions: -1 } },
  ]);

  return successResponse(res, { summary });
});
