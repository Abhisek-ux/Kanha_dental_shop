import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  email: {
    type: String,
  },
  otp: {
    type: String,
    required: true,
  },
  purpose: {
    type: String,
    enum: ['delivery_confirmation', 'order_verification', 'account_verification'],
    default: 'delivery_confirmation',
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  attempts: {
    type: Number,
    default: 0,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
}, { timestamps: true });

// Auto-expire documents
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
otpSchema.index({ orderId: 1, purpose: 1 });

const OTP = mongoose.model('OTP', otpSchema);
export default OTP;
