import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const addressSchema = new mongoose.Schema({
  street: { type: String, default: '' },
  city:   { type: String, default: '' },
  state:  { type: String, default: '' },
  pin:    { type: String, default: '' },
}, { _id: false });

const savedAddressSchema = new mongoose.Schema({
  label:     { type: String, default: 'Home', trim: true }, // "Home", "Clinic", etc.
  name:      { type: String, default: '' },
  phone:     { type: String, default: '' },
  street:    { type: String, default: '' },
  city:      { type: String, default: '' },
  state:     { type: String, default: '' },
  pin:       { type: String, default: '' },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  email:       { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:    { type: String, required: true, minlength: 6, select: false },
  phone:       { type: String, default: '' },
  avatar:      { type: String, default: '' },
  role: {
    type: String,
    enum: ['superadmin', 'admin', 'employee', 'user'],
    default: 'user',
  },
  // Employee-specific fields
  department:  { type: String, default: '' },
  salary:      { type: Number, default: 0 },
  joiningDate: { type: String, default: '' },
  isActive:    { type: Boolean, default: true },
  // User address
  address: { type: addressSchema, default: () => ({}) }, // legacy single address (kept for backward compatibility)
  addresses: { type: [savedAddressSchema], default: [] }, // multiple saved/labeled addresses
  // Password reset
  resetPasswordToken:   { type: String, select: false },
  resetPasswordExpires: { type: Date, select: false },
  // Two-factor authentication (email OTP) — available to staff roles
  twoFactorEnabled: { type: Boolean, default: false },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Auto-set avatar from first letter
userSchema.pre('save', function (next) {
  if (!this.avatar && this.name) this.avatar = this.name[0].toUpperCase();
  next();
});

// Remove password from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('User', userSchema);
