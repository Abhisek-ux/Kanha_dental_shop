import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  userRole: { type: String, required: true },

  action:   { type: String, required: true }, // short verb phrase e.g. "Created bill"
  category: {
    type: String,
    required: true,
    enum: ['billing', 'order', 'product', 'inventory', 'attendance', 'user', 'coupon', 'auth', 'settings'],
  },

  details:  { type: String, default: '' }, // human-readable description
  targetType: { type: String, default: '' }, // e.g. 'Order', 'Product', 'User'
  targetId:   { type: String, default: '' }, // human-readable ref (orderId, product name, etc.)

  metadata: { type: mongoose.Schema.Types.Mixed, default: {} }, // any extra structured data

  ip: { type: String, default: '' },
}, { timestamps: true });

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ user: 1, createdAt: -1 });
activityLogSchema.index({ category: 1, createdAt: -1 });

export default mongoose.model('ActivityLog', activityLogSchema);
