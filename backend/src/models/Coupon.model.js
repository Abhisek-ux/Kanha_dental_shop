import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  description:  { type: String, default: '' },
  discountType: { type: String, enum: ['percentage', 'flat'], default: 'percentage' },
  discountValue: { type: Number, required: true, min: 0 },
  maxDiscount:  { type: Number, default: 0 }, // cap for percentage discounts, 0 = no cap
  minOrderValue: { type: Number, default: 0 },
  usageLimit:   { type: Number, default: 0 }, // 0 = unlimited
  usedCount:    { type: Number, default: 0 },
  expiresAt:    { type: Date },
  isActive:     { type: Boolean, default: true },
  createdBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

couponSchema.methods.isValidFor = function (orderValue) {
  if (!this.isActive) return { valid: false, reason: 'This coupon is no longer active' };
  if (this.expiresAt && this.expiresAt < new Date()) return { valid: false, reason: 'This coupon has expired' };
  if (this.usageLimit > 0 && this.usedCount >= this.usageLimit) return { valid: false, reason: 'This coupon has reached its usage limit' };
  if (orderValue < this.minOrderValue) return { valid: false, reason: `Minimum order value of ₹${this.minOrderValue} required` };
  return { valid: true };
};

couponSchema.methods.calculateDiscount = function (orderValue) {
  let discount = this.discountType === 'percentage'
    ? (orderValue * this.discountValue) / 100
    : this.discountValue;
  if (this.discountType === 'percentage' && this.maxDiscount > 0) {
    discount = Math.min(discount, this.maxDiscount);
  }
  return Math.min(Math.round(discount), orderValue);
};

export default mongoose.model('Coupon', couponSchema);
