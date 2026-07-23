import { Router } from 'express';
import {
  sendDeliveryOTP,
  verifyDeliveryOTP,
  resendDeliveryOTP,
  getOTPStatus,
} from '../controllers/otp.controller.js';
import { protect, adminOrEmployee } from '../middleware/auth.middleware.js';

const router = Router();

// Send OTP when order goes out for delivery (admin/employee)
router.post('/send-delivery',   protect, adminOrEmployee, sendDeliveryOTP);

// Verify OTP provided by customer (admin/employee at delivery)
router.post('/verify-delivery', protect, adminOrEmployee, verifyDeliveryOTP);

// Resend OTP if customer didn't receive
router.post('/resend-delivery', protect, adminOrEmployee, resendDeliveryOTP);

// Get OTP status for an order
router.get('/status/:orderId',  protect, getOTPStatus);

export default router;
