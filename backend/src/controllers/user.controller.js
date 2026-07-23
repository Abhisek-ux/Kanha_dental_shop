import User from '../models/User.model.js';
import Order from '../models/Order.model.js';
import Attendance from '../models/Attendance.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';
import { logActivity } from '../utils/activityLogger.js';

// @GET /api/users  (admin/superadmin)
export const getAllUsers = asyncHandler(async (req, res) => {
  const { role, search, isActive } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  if (search) filter.$or = [
    { name: new RegExp(search, 'i') },
    { email: new RegExp(search, 'i') },
    { phone: new RegExp(search, 'i') },
  ];

  // Non-superadmin cannot see superadmins
  if (req.user.role !== 'superadmin') filter.role = { $ne: 'superadmin' };

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();
  return successResponse(res, { users });
});

// @GET /api/users/employees  (admin/superadmin)
export const getEmployees = asyncHandler(async (req, res) => {
  const employees = await User.find({ role: 'employee' }).sort({ name: 1 }).lean();
  return successResponse(res, { employees });
});

// @GET /api/users/:id  (admin/superadmin)
export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return errorResponse(res, 'User not found', 404);

  // Get user's order stats
  const orderStats = await Order.aggregate([
    { $match: { user: user._id } },
    { $group: { _id: null, totalOrders: { $sum: 1 }, totalSpent: { $sum: '$total' } } },
  ]);

  return successResponse(res, { user, stats: orderStats[0] || { totalOrders: 0, totalSpent: 0 } });
});

// @POST /api/users  (admin/superadmin — create employee)
export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role, department, salary, joiningDate, avatar } = req.body;

  // Only superadmin can create admin
  if (role === 'admin' && req.user.role !== 'superadmin') {
    return errorResponse(res, 'Only superadmin can create admin accounts', 403);
  }
  if (role === 'superadmin') {
    return errorResponse(res, 'Cannot create superadmin via this endpoint', 403);
  }

  const exists = await User.findOne({ email });
  if (exists) return errorResponse(res, 'Email already registered', 400);

  const user = await User.create({ name, email, password, phone, role: role || 'employee', department, salary, joiningDate, avatar });
  logActivity(req, `Created ${role || 'employee'} account`, 'user', {
    details: `Created account for ${name} (${email})`,
    targetType: 'User', targetId: name,
  });
  return successResponse(res, { user }, 'User created', 201);
});

// @PUT /api/users/:id  (admin/superadmin)
export const updateUser = asyncHandler(async (req, res) => {
  const { name, phone, role, department, salary, joiningDate, isActive, address, avatar } = req.body;

  const target = await User.findById(req.params.id);
  if (!target) return errorResponse(res, 'User not found', 404);

  // Only superadmin can change roles to admin/superadmin
  if (role && ['admin', 'superadmin'].includes(role) && req.user.role !== 'superadmin') {
    return errorResponse(res, 'Only superadmin can assign admin/superadmin roles', 403);
  }
  // Cannot modify another superadmin
  if (target.role === 'superadmin' && req.user.role !== 'superadmin') {
    return errorResponse(res, 'Cannot modify superadmin', 403);
  }

  const updated = await User.findByIdAndUpdate(
    req.params.id,
    { name, phone, role, department, salary, joiningDate, isActive, address, avatar },
    { new: true, runValidators: true }
  );
  logActivity(req, 'Updated user', 'user', {
    details: `Updated ${updated.name}'s account details`,
    targetType: 'User', targetId: updated.name,
  });
  return successResponse(res, { user: updated }, 'User updated');
});

// @PATCH /api/users/:id/role  (superadmin only)
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const allowed = ['user', 'employee', 'admin', 'superadmin'];
  if (!allowed.includes(role)) return errorResponse(res, 'Invalid role', 400);

  const target = await User.findById(req.params.id);
  if (!target) return errorResponse(res, 'User not found', 404);
  if (target._id.toString() === req.user._id.toString()) {
    return errorResponse(res, 'Cannot change your own role', 400);
  }

  const oldRole = target.role;
  target.role = role;
  await target.save();

  logActivity(req, 'Changed user role', 'user', {
    details: `${target.name}: ${oldRole} → ${role}`,
    targetType: 'User', targetId: target.name,
    metadata: { oldRole, newRole: role },
  });

  return successResponse(res, { user: target }, `Role updated to ${role}`);
});

// @PATCH /api/users/:id/toggle-active  (admin/superadmin)
export const toggleActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return errorResponse(res, 'User not found', 404);
  user.isActive = !user.isActive;
  await user.save();
  logActivity(req, user.isActive ? 'Activated user' : 'Deactivated user', 'user', {
    details: `${user.name} was ${user.isActive ? 'activated' : 'deactivated'}`,
    targetType: 'User', targetId: user.name,
  });
  return successResponse(res, { user }, `User ${user.isActive ? 'activated' : 'deactivated'}`);
});

// @DELETE /api/users/:id  (superadmin only)
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return errorResponse(res, 'User not found', 404);
  if (user.role === 'superadmin') return errorResponse(res, 'Cannot delete superadmin', 403);
  await User.findByIdAndDelete(req.params.id);
  logActivity(req, 'Deleted user', 'user', {
    details: `Deleted account for ${user.name} (${user.email})`,
    targetType: 'User', targetId: user.name,
  });
  return successResponse(res, {}, 'User deleted');
});
