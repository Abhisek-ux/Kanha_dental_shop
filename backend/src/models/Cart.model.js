import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  qty:     { type: Number, required: true, min: 1 },
}, { _id: false });

const cartSchema = new mongoose.Schema({
  user:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: { type: [cartItemSchema], default: [] },

  // Abandoned-cart reminder tracking
  reminderSentAt: { type: Date },
}, { timestamps: true });

cartSchema.index({ updatedAt: 1 });

export default mongoose.model('Cart', cartSchema);
