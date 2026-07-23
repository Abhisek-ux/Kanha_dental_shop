import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  question: { type: String, required: true, trim: true },

  answer:     { type: String, default: '' },
  answeredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  answeredAt: { type: Date },
}, { timestamps: true });

questionSchema.index({ product: 1, createdAt: -1 });

export default mongoose.model('Question', questionSchema);
