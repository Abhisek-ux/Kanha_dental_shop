import mongoose from 'mongoose';

const poItemSchema = new mongoose.Schema({
  product:   { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:      { type: String, required: true },
  qty:       { type: Number, required: true, min: 1 },       // quantity ordered
  costPrice: { type: Number, required: true, min: 0 },       // cost per unit from supplier
  qtyReceived: { type: Number, default: 0 },                 // running total received so far
}, { _id: false });

const purchaseOrderSchema = new mongoose.Schema({
  poNumber: { type: String, required: true, unique: true },
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
  items:    { type: [poItemSchema], required: true },

  status: {
    type: String,
    enum: ['draft', 'ordered', 'partially_received', 'received', 'cancelled'],
    default: 'draft',
  },

  totalCost:        { type: Number, required: true, default: 0 },
  expectedDelivery: { type: Date },
  notes:            { type: String, default: '' },

  createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderedAt:  { type: Date },
  receivedAt: { type: Date }, // set when fully received
}, { timestamps: true });

purchaseOrderSchema.index({ status: 1, createdAt: -1 });
purchaseOrderSchema.index({ supplier: 1, createdAt: -1 });

export default mongoose.model('PurchaseOrder', purchaseOrderSchema);
