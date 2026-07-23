import Razorpay from 'razorpay';
import crypto from 'crypto';
import mongoose from 'mongoose';
import Order from '../models/Order.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';

// Initialize Razorpay with fallback values for development
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_default',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_secret_default',
});

// @POST /api/payment/create-order
export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { amount, orderId } = req.body;

  const options = {
    amount: amount * 100, // Amount in paise
    currency: 'INR',
    receipt: orderId,
    payment_capture: 1, // Auto capture
  };

  const razorpayOrder = await razorpay.orders.create(options);

  return successResponse(res, {
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
  }, 'Razorpay order created', 201);
});

// @POST /api/payment/verify
export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

  // Verify signature
  const sign = razorpay_order_id + '|' + razorpay_payment_id;
  const expectedSign = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(sign.toString())
    .digest('hex');

  if (razorpay_signature === expectedSign) {
    // Payment verified successfully.
    // Note: at this point in the checkout flow the local Order document may not exist
    // yet (it's created after payment succeeds), so `orderId` here is often a client-side
    // reference rather than a real Mongo _id. Only attempt the lookup if it's valid —
    // never let a malformed/placeholder id crash a successful payment verification.
    if (orderId && mongoose.Types.ObjectId.isValid(orderId)) {
      const order = await Order.findById(orderId);
      if (order) {
        order.paymentStatus = 'paid';
        order.paymentDetails = {
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
        };
        await order.save();
      }
    }

    return successResponse(res, {
      verified: true,
      orderId,
      paymentId: razorpay_payment_id,
    }, 'Payment verified successfully');
  } else {
    return errorResponse(res, 'Invalid payment signature', 400);
  }
});

// @POST /api/payment/webhook
export const razorpayWebhook = asyncHandler(async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const shasum = crypto.createHmac('sha256', secret);
  shasum.update(JSON.stringify(req.body));
  const digest = shasum.digest('hex');

  if (digest === req.headers['x-razorpay-signature']) {
    const event = req.body.event;
    const payload = req.body.payload.payment.entity;

    if (event === 'payment.captured') {
      // Handle successful payment
      console.log('Payment captured:', payload.id);
    } else if (event === 'payment.failed') {
      // Handle failed payment
      console.log('Payment failed:', payload.id);
    }

    return res.json({ status: 'ok' });
  } else {
    return res.status(400).json({ status: 'Invalid signature' });
  }
});
