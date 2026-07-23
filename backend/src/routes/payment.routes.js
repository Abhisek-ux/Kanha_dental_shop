import { Router } from 'express';
import { createRazorpayOrder, verifyPayment, razorpayWebhook } from '../controllers/payment.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/create-order', protect, createRazorpayOrder);
router.post('/verify', protect, verifyPayment);
router.post('/webhook', razorpayWebhook); // No auth - Razorpay webhook

export default router;
