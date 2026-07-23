import mongoose from 'mongoose';

const returnItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name:    { type: String, required: true },
  qty:     { type: Number, required: true, min: 1 },
  reason:  { type: String, default: '' },
}, { _id: false });

const returnRequestSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  user:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  items:  { type: [returnItemSchema], required: true },
  reason: { type: String, required: true }, // overall reason for the return
  notes:  { type: String, default: '' },    // customer's additional notes

  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'refunded'],
    default: 'pending',
  },

  adminNote:     { type: String, default: '' },
  refundAmount:  { type: Number, default: 0 },
  processedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processedAt:   { type: Date },
}, { timestamps: true });

returnRequestSchema.index({ order: 1 });
returnRequestSchema.index({ user: 1, createdAt: -1 });
returnRequestSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('ReturnRequest', returnRequestSchema);
