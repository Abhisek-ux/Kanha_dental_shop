import Attendance from '../models/Attendance.model.js';
import User from '../models/User.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';
import { logActivity } from '../utils/activityLogger.js';

const today = () => new Date().toISOString().split('T')[0];
const nowTime = () => new Date().toTimeString().slice(0, 5);

// @POST /api/attendance/check-in
export const checkIn = asyncHandler(async (req, res) => {
  const date = today();
  const exists = await Attendance.findOne({ user: req.user._id, date });
  if (exists) return errorResponse(res, 'Already checked in today', 400);

  const time = nowTime();
  const hour = parseInt(time.split(':')[0]);
  const min  = parseInt(time.split(':')[1]);
  let status = 'present';
  if (hour > 9 || (hour === 9 && min > 15)) status = 'late';

  const record = await Attendance.create({
    user: req.user._id, date, checkIn: time, status,
  });

  logActivity(req, 'Checked in', 'attendance', {
    details: `Checked in at ${time}${status === 'late' ? ' (late)' : ''}`,
    targetType: 'Attendance', targetId: date,
  });

  return successResponse(res, { record }, `Checked in at ${time}`);
});

// @POST /api/attendance/check-out
export const checkOut = asyncHandler(async (req, res) => {
  const date = today();
  const record = await Attendance.findOne({ user: req.user._id, date });
  if (!record) return errorResponse(res, 'You have not checked in today', 400);
  if (record.checkOut) return errorResponse(res, 'Already checked out', 400);

  const time = nowTime();
  record.checkOut = time;
  await record.save();

  logActivity(req, 'Checked out', 'attendance', {
    details: `Checked out at ${time}`,
    targetType: 'Attendance', targetId: date,
  });

  return successResponse(res, { record }, `Checked out at ${time}`);
});

// @GET /api/attendance/my  (employee's own history)
export const getMyAttendance = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const filter = { user: req.user._id };
  if (month && year) {
    const pad = String(month).padStart(2, '0');
    filter.date = { $regex: `^${year}-${pad}` };
  }
  const records = await Attendance.find(filter).sort({ date: -1 });
  return successResponse(res, { records });
});

// @GET /api/attendance  (admin — all employees)
export const getAllAttendance = asyncHandler(async (req, res) => {
  const { date, userId, month, year } = req.query;
  const filter = {};
  if (date) filter.date = date;
  if (userId) filter.user = userId;
  if (month && year) {
    const pad = String(month).padStart(2, '0');
    filter.date = { $regex: `^${year}-${pad}` };
  }

  const records = await Attendance.find(filter)
    .populate('user', 'name avatar department')
    .sort({ date: -1, createdAt: -1 });
  return successResponse(res, { records });
});

// @POST /api/attendance/mark  (admin — manually mark for employee)
export const markAttendance = asyncHandler(async (req, res) => {
  const { userId, date, checkIn, checkOut, status } = req.body;
  const user = await User.findById(userId);
  if (!user) return errorResponse(res, 'User not found', 404);

  const record = await Attendance.findOneAndUpdate(
    { user: userId, date },
    { user: userId, date, checkIn, checkOut, status, markedBy: req.user._id },
    { upsert: true, new: true }
  ).populate('user', 'name');

  logActivity(req, 'Manually marked attendance', 'attendance', {
    details: `Marked ${user.name} as "${status}" for ${date}`,
    targetType: 'Attendance', targetId: `${user.name} — ${date}`,
  });

  return successResponse(res, { record }, 'Attendance marked');
});

// @GET /api/attendance/summary/:userId  (admin)
export const getUserAttendanceSummary = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const pad = month ? String(month).padStart(2, '0') : new Date().toISOString().slice(5, 7);
  const yr  = year || new Date().getFullYear();

  const records = await Attendance.find({
    user: req.params.userId,
    date: { $regex: `^${yr}-${pad}` },
  });

  const summary = {
    present:  records.filter(r => r.status === 'present').length,
    late:     records.filter(r => r.status === 'late').length,
    absent:   records.filter(r => r.status === 'absent').length,
    halfDay:  records.filter(r => r.status === 'half_day').length,
    total:    records.length,
    records,
  };

  return successResponse(res, { summary });
});
