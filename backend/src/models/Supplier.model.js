import mongoose from 'mongoose';

const supplierSchema = new mongoose.Schema({
  name:           { type: String, required: true, trim: true },
  contactPerson:  { type: String, default: '' },
  email:          { type: String, default: '', lowercase: true, trim: true },
  phone:          { type: String, default: '' },
  address:        { type: String, default: '' },
  gstNumber:      { type: String, default: '' },
  categories:     { type: [String], default: [] }, // product categories this supplier deals in
  notes:          { type: String, default: '' },
  isActive:       { type: Boolean, default: true },
  createdBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

supplierSchema.index({ name: 1 });

export default mongoose.model('Supplier', supplierSchema);
