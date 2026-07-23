import OTP from '../models/OTP.model.js';
import Order from '../models/Order.model.js';
import User from '../models/User.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';
import { sendEmail, emailTemplates } from '../utils/email.js';
import { notifyUser, notifyAdmins } from '../config/socket.js';
import { logActivity } from '../utils/activityLogger.js';

// Generate random 6-digit OTP
const generateOTP = () => String(Math.floor(100000 + Math.random() * 900000));

// ── @POST /api/otp/send-delivery ─────────────────────────────────────────────
// Called by admin/employee when marking order as "out for delivery"
export const sendDeliveryOTP = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId).populate('user', 'name email phone');
  if (!order) return errorResponse(res, 'Order not found', 404);

  if (order.status === 'delivered') {
    return errorResponse(res, 'Order is already delivered', 400);
  }

  if (!['shipped', 'out_for_delivery'].includes(order.status)) {
    return errorResponse(res, 'Order must be shipped before sending delivery OTP', 400);
  }

  // Delete any existing OTP for this order
  await OTP.deleteMany({ orderId, purpose: 'delivery_confirmation' });

  const otpCode = generateOTP();
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

  const phone = order.user?.phone || order.customerPhone;
  const email = order.user?.email;

  if (!phone && !email) {
    return errorResponse(res, 'No contact info found for this order', 400);
  }

  // Save OTP
  await OTP.create({
    orderId,
    phone: phone || 'N/A',
    email: email || '',
    otp: otpCode,
    purpose: 'delivery_confirmation',
    expiresAt,
  });

  // Update order status to out_for_delivery
  order.status = 'out_for_delivery';
  order.deliveryOtpSent = true;
  order.deliveryOtpSentAt = new Date();
  order.statusHistory = order.statusHistory || [];
  order.statusHistory.push({ status: 'out_for_delivery', changedAt: new Date(), changedBy: req.user?._id });
  await order.save();

  // Send OTP via email
  if (email) {
    await sendEmail(email, {
      subject: `🚚 Delivery OTP for Order ${order.orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #0ea5e9, #14b8a6); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">🚚 Your Order is on the Way!</h1>
          </div>
          
          <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 16px 16px; border: 1px solid #e2e8f0;">
            <p style="color: #64748b; font-size: 16px;">Dear <strong>${order.user?.name || order.customerName || 'Customer'}</strong>,</p>
            <p style="color: #64748b;">Your order <strong>${order.orderId}</strong> is out for delivery!</p>
            
            <div style="background: white; border: 2px dashed #0ea5e9; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
              <p style="color: #64748b; margin: 0 0 8px; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Delivery Confirmation OTP</p>
              <div style="font-size: 48px; font-weight: bold; color: #0ea5e9; letter-spacing: 12px; font-family: monospace;">
                ${otpCode}
              </div>
              <p style="color: #94a3b8; font-size: 12px; margin: 8px 0 0;">Valid for 30 minutes</p>
            </div>
            
            <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px 16px; border-radius: 8px; margin-bottom: 20px;">
              <p style="color: #92400e; margin: 0; font-size: 14px;">
                ⚠️ Share this OTP <strong>only</strong> with our delivery partner to confirm receipt of your order.
                Do NOT share with anyone else.
              </p>
            </div>
            
            <div style="background: #f0f9ff; padding: 16px; border-radius: 8px;">
              <h3 style="color: #0369a1; margin: 0 0 8px;">Order Details</h3>
              <p style="color: #64748b; margin: 4px 0;"><strong>Order ID:</strong> ${order.orderId}</p>
              <p style="color: #64748b; margin: 4px 0;"><strong>Total Amount:</strong> ₹${order.total?.toLocaleString()}</p>
              <p style="color: #64748b; margin: 4px 0;"><strong>Items:</strong> ${order.items?.length} item(s)</p>
            </div>
            
            <p style="color: #94a3b8; font-size: 12px; margin-top: 20px;">
              This is an automated message from Kanha Dental Shop. Please do not reply to this email.
            </p>
          </div>
        </div>
      `,
    });
  }

  // Real-time notification to customer
  if (order.user?._id) {
    try {
      notifyUser(order.user._id.toString(), 'order:out-for-delivery', {
        orderId: order.orderId,
        message: 'Your order is out for delivery! Check your email for the delivery OTP.',
      });
    } catch (err) {
      console.error('Socket error:', err.message);
    }
  }

  return successResponse(res, {
    message: 'OTP sent successfully',
    sentTo: {
      email: email ? email.replace(/(.{2}).*(@.*)/, '$1***$2') : null,
      phone: phone ? phone.replace(/(\d{2})\d{6}(\d{2})/, '$1******$2') : null,
    },
    expiresAt,
    // Only return OTP in development
    ...(process.env.NODE_ENV === 'development' && { otp: otpCode }),
  }, 'Delivery OTP sent successfully');
});

// ── @POST /api/otp/verify-delivery ───────────────────────────────────────────
// Called by delivery partner / employee after customer provides OTP
export const verifyDeliveryOTP = asyncHandler(async (req, res) => {
  const { orderId, otp } = req.body;

  if (!orderId || !otp) {
    return errorResponse(res, 'Order ID and OTP are required', 400);
  }

  const otpRecord = await OTP.findOne({
    orderId,
    purpose: 'delivery_confirmation',
    isVerified: false,
  });

  if (!otpRecord) {
    return errorResponse(res, 'No pending OTP found for this order', 404);
  }

  // Check expiry
  if (new Date() > otpRecord.expiresAt) {
    await OTP.deleteOne({ _id: otpRecord._id });
    return errorResponse(res, 'OTP has expired. Please request a new one.', 400);
  }

  // Check max attempts (5)
  if (otpRecord.attempts >= 5) {
    await OTP.deleteOne({ _id: otpRecord._id });
    return errorResponse(res, 'Too many failed attempts. Please request a new OTP.', 400);
  }

  // Verify OTP
  if (otpRecord.otp !== String(otp).trim()) {
    otpRecord.attempts += 1;
    await otpRecord.save();
    return errorResponse(
      res,
      `Invalid OTP. ${5 - otpRecord.attempts} attempts remaining.`,
      400
    );
  }

  // Mark OTP as verified
  otpRecord.isVerified = true;
  await otpRecord.save();

  // Mark order as delivered
  const order = await Order.findById(orderId).populate('user', 'name email');
  if (!order) return errorResponse(res, 'Order not found', 404);

  order.status = 'delivered';
  order.deliveredAt = new Date();
  order.deliveryOtpVerified = true;
  order.statusHistory = order.statusHistory || [];
  order.statusHistory.push({ status: 'delivered', changedAt: new Date(), changedBy: req.user?._id });
  await order.save();

  // Send delivery confirmation email
  if (order.user?.email) {
    await sendEmail(order.user.email, {
      subject: `✅ Order Delivered - ${order.orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #059669, #14b8a6); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">✅ Order Delivered!</h1>
          </div>
          
          <div style="background: #f8fafc; padding: 30px; border-radius: 0 0 16px 16px; border: 1px solid #e2e8f0;">
            <p style="color: #64748b; font-size: 16px;">Dear <strong>${order.user.name}</strong>,</p>
            <p style="color: #64748b;">Your order has been successfully delivered!</p>
            
            <div style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 12px; padding: 20px; margin: 20px 0;">
              <h3 style="color: #166534; margin: 0 0 12px;">Delivery Confirmed ✓</h3>
              <p style="color: #64748b; margin: 4px 0;"><strong>Order ID:</strong> ${order.orderId}</p>
              <p style="color: #64748b; margin: 4px 0;"><strong>Delivered At:</strong> ${new Date().toLocaleString('en-IN')}</p>
              <p style="color: #64748b; margin: 4px 0;"><strong>Total Paid:</strong> ₹${order.total?.toLocaleString()}</p>
            </div>
            
            <p style="color: #64748b;">
              We hope you're happy with your purchase! Please share your experience by leaving a review on our website.
            </p>
            
            <div style="text-align: center; margin-top: 24px;">
              <a href="${process.env.FRONTEND_URL}/orders" 
                 style="background: #0ea5e9; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                View Order Details
              </a>
            </div>
            
            <p style="color: #94a3b8; font-size: 12px; margin-top: 20px;">
              Thank you for shopping with Kanha Dental Shop!
            </p>
          </div>
        </div>
      `,
    });
  }

  // Real-time notification
  if (order.user?._id) {
    try {
      notifyUser(order.user._id.toString(), 'order:delivered', {
        orderId: order.orderId,
        message: 'Your order has been delivered! Thank you for shopping with us.',
      });
      notifyAdmins('order:delivery-confirmed', {
        orderId: order.orderId,
        deliveredAt: new Date(),
      });
    } catch (err) {
      console.error('Socket error:', err.message);
    }
  }

  logActivity(req, 'Confirmed delivery via OTP', 'order', {
    details: `Order ${order.orderId} marked delivered`,
    targetType: 'Order', targetId: order.orderId,
  });

  return successResponse(res, {
    order: {
      _id: order._id,
      orderId: order.orderId,
      status: order.status,
      deliveredAt: order.deliveredAt,
    },
  }, 'Order delivery confirmed successfully! 🎉');
});

// ── @POST /api/otp/resend-delivery ───────────────────────────────────────────
export const resendDeliveryOTP = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId).populate('user', 'name email phone');
  if (!order) return errorResponse(res, 'Order not found', 404);

  if (order.status === 'delivered') {
    return errorResponse(res, 'Order is already delivered', 400);
  }

  // Check last sent time (rate limit: 2 mins)
  const lastOTP = await OTP.findOne({ orderId, purpose: 'delivery_confirmation' })
    .sort({ createdAt: -1 });

  if (lastOTP) {
    const timeSinceLastOTP = Date.now() - new Date(lastOTP.createdAt).getTime();
    if (timeSinceLastOTP < 2 * 60 * 1000) {
      const waitSeconds = Math.ceil((2 * 60 * 1000 - timeSinceLastOTP) / 1000);
      return errorResponse(res, `Please wait ${waitSeconds} seconds before requesting a new OTP`, 429);
    }
  }

  // Delete old OTPs
  await OTP.deleteMany({ orderId, purpose: 'delivery_confirmation' });

  // Generate new OTP by calling sendDeliveryOTP logic inline
  const otpCode = generateOTP();
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  const phone = order.user?.phone || order.customerPhone;
  const email = order.user?.email;

  await OTP.create({
    orderId,
    phone: phone || 'N/A',
    email: email || '',
    otp: otpCode,
    purpose: 'delivery_confirmation',
    expiresAt,
  });

  if (email) {
    await sendEmail(email, {
      subject: `🔄 New Delivery OTP for Order ${order.orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #0ea5e9;">New Delivery OTP</h2>
          <p>Your new delivery OTP for order <strong>${order.orderId}</strong>:</p>
          <div style="font-size: 48px; font-weight: bold; color: #0ea5e9; letter-spacing: 12px; text-align: center; padding: 20px; background: #f0f9ff; border-radius: 12px; font-family: monospace;">
            ${otpCode}
          </div>
          <p style="color: #94a3b8; font-size: 12px; text-align: center;">Valid for 30 minutes</p>
        </div>
      `,
    });
  }

  return successResponse(res, {
    sentTo: {
      email: email ? email.replace(/(.{2}).*(@.*)/, '$1***$2') : null,
    },
    expiresAt,
    ...(process.env.NODE_ENV === 'development' && { otp: otpCode }),
  }, 'New OTP sent successfully');
});

// ── @GET /api/otp/status/:orderId ────────────────────────────────────────────
export const getOTPStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.params;

  const otpRecord = await OTP.findOne({
    orderId,
    purpose: 'delivery_confirmation',
  }).sort({ createdAt: -1 });

  if (!otpRecord) {
    return successResponse(res, { hasPendingOTP: false }, 'No OTP found');
  }

  return successResponse(res, {
    hasPendingOTP: !otpRecord.isVerified,
    isVerified: otpRecord.isVerified,
    expiresAt: otpRecord.expiresAt,
    isExpired: new Date() > otpRecord.expiresAt,
    attemptsRemaining: Math.max(0, 5 - otpRecord.attempts),
    sentTo: {
      email: otpRecord.email
        ? otpRecord.email.replace(/(.{2}).*(@.*)/, '$1***$2')
        : null,
    },
  }, 'OTP status fetched');
});
