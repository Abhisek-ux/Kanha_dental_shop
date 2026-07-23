import mongoose from 'mongoose';

const twoFactorOtpSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  otp:  { type: String, required: true },
  attempts:   { type: Number, default: 0 },
  expiresAt:  { type: Date, required: true },
}, { timestamps: true });

// Auto-expire documents once expiresAt passes
twoFactorOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
twoFactorOtpSchema.index({ user: 1 });

export default mongoose.model('TwoFactorOTP', twoFactorOtpSchema);
