import crypto from 'crypto';
import User from '../models/User.model.js';
import TwoFactorOTP from '../models/TwoFactorOTP.model.js';
import { generateToken } from '../utils/token.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';
import { sendEmail, emailTemplates } from '../utils/email.js';
import { logActivity } from '../utils/activityLogger.js';

// @POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) return errorResponse(res, 'Name, email and password are required', 400);

  const exists = await User.findOne({ email });
  if (exists) return errorResponse(res, 'Email already registered', 400);

  const user = await User.create({ name, email, password, phone, role: 'user' });
  const token = generateToken(user._id);

  // Send welcome email (async, don't block)
  sendEmail(email, emailTemplates.welcomeEmail(user))
    .catch(err => console.error('Welcome email error:', err.message));

  return successResponse(res, { token, user }, 'Registration successful', 201);
});

// @POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return errorResponse(res, 'Email and password are required', 400);

  const user = await User.findOne({ email }).select('+password');
  if (!user) return errorResponse(res, 'Invalid email or password', 401);
  if (!user.isActive) return errorResponse(res, 'Account has been deactivated. Contact admin.', 403);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return errorResponse(res, 'Invalid email or password', 401);

  // If this account has 2FA enabled, don't issue a token yet — send a code
  // and require verification via /auth/verify-2fa first.
  if (user.twoFactorEnabled) {
    const otp = crypto.randomInt(100000, 999999).toString();
    await TwoFactorOTP.deleteMany({ user: user._id }); // clear any stale codes
    await TwoFactorOTP.create({
      user: user._id,
      otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    sendEmail(user.email, emailTemplates.twoFactorCode(user, otp))
      .catch(err => console.error('2FA email error:', err.message));

    return successResponse(res, { requires2FA: true, userId: user._id }, 'Enter the verification code sent to your email');
  }

  const token = generateToken(user._id);
  const userObj = user.toJSON();

  if (['employee', 'admin', 'superadmin'].includes(user.role)) {
    logActivity(req, 'Logged in', 'auth', {
      details: `${user.name} signed in`,
      targetType: 'User', targetId: user.name,
      actor: user,
    });
  }

  return successResponse(res, { token, user: userObj }, `Welcome back, ${user.name}!`);
});

// @POST /api/auth/verify-2fa
export const verifyTwoFactor = asyncHandler(async (req, res) => {
  const { userId, otp } = req.body;
  if (!userId || !otp) return errorResponse(res, 'User and code are required', 400);

  const record = await TwoFactorOTP.findOne({ user: userId }).sort({ createdAt: -1 });
  if (!record) return errorResponse(res, 'Code has expired. Please log in again.', 400);

  if (record.attempts >= 5) {
    await record.deleteOne();
    return errorResponse(res, 'Too many incorrect attempts. Please log in again.', 429);
  }

  if (record.otp !== otp) {
    record.attempts += 1;
    await record.save();
    return errorResponse(res, 'Incorrect code', 400);
  }

  const user = await User.findById(userId);
  if (!user) return errorResponse(res, 'User not found', 404);
  if (!user.isActive) return errorResponse(res, 'Account has been deactivated. Contact admin.', 403);

  await record.deleteOne();

  const token = generateToken(user._id);
  const userObj = user.toJSON();

  if (['employee', 'admin', 'superadmin'].includes(user.role)) {
    logActivity(req, 'Logged in (2FA)', 'auth', {
      details: `${user.name} signed in with two-factor verification`,
      targetType: 'User', targetId: user.name,
      actor: user,
    });
  }

  return successResponse(res, { token, user: userObj }, `Welcome back, ${user.name}!`);
});

// @PATCH /api/auth/toggle-2fa  (logged-in user — enable/disable their own 2FA)
export const toggleTwoFactor = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.twoFactorEnabled = !user.twoFactorEnabled;
  await user.save();

  return successResponse(res, { twoFactorEnabled: user.twoFactorEnabled },
    `Two-factor authentication ${user.twoFactorEnabled ? 'enabled' : 'disabled'}`);
});

// @GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  return successResponse(res, { user }, 'Profile fetched');
});

// @PUT /api/auth/update-profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, phone, address } = req.body;

  if (email) {
    const existing = await User.findOne({ email: email.toLowerCase().trim(), _id: { $ne: req.user._id } });
    if (existing) return errorResponse(res, 'That email is already in use', 400);
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, ...(email ? { email: email.toLowerCase().trim() } : {}), phone, address },
    { new: true, runValidators: true }
  );
  return successResponse(res, { user }, 'Profile updated');
});

// @PUT /api/auth/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) return errorResponse(res, 'Current password is incorrect', 400);

  user.password = newPassword;
  await user.save();

  return successResponse(res, {}, 'Password changed successfully');
});

// @POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) return errorResponse(res, 'Email is required', 400);

  const user = await User.findOne({ email });
  // Always respond with success to avoid leaking which emails are registered
  if (!user) {
    return successResponse(res, {}, 'If that email is registered, a reset link has been sent');
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${rawToken}`;

  try {
    await sendEmail(user.email, emailTemplates.passwordReset(user, resetUrl));
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save({ validateBeforeSave: false });
    console.error('Password reset email error:', err.message);
    return errorResponse(res, 'Could not send reset email. Please try again later.', 500);
  }

  return successResponse(res, {}, 'If that email is registered, a reset link has been sent');
});

// @POST /api/auth/reset-password/:token
export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  if (!password || password.length < 6) {
    return errorResponse(res, 'Password must be at least 6 characters', 400);
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) return errorResponse(res, 'Reset link is invalid or has expired', 400);

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  const jwtToken = generateToken(user._id);
  return successResponse(res, { token: jwtToken, user: user.toJSON() }, 'Password reset successful');
});

// @POST /api/auth/create-admin  (superadmin only)
export const createAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  // Only superadmin can create admin/superadmin
  if (role === 'superadmin' && req.user.role !== 'superadmin') {
    return errorResponse(res, 'Only superadmin can create another superadmin', 403);
  }
  if (['admin'].includes(role) && !['superadmin'].includes(req.user.role)) {
    return errorResponse(res, 'Only superadmin can create admins', 403);
  }

  const exists = await User.findOne({ email });
  if (exists) return errorResponse(res, 'Email already registered', 400);

  const user = await User.create({ name, email, password, phone, role: role || 'admin' });
  return successResponse(res, { user }, 'Admin account created', 201);
});
