import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product:   { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:      { type: String, required: true },
  brand:     { type: String, default: '' },
  image:     { type: String, default: '' },
  price:     { type: Number, required: true },
  mrp:       { type: Number, default: 0 },
  qty:       { type: Number, required: true, min: 1 },
  total:     { type: Number, required: true },
}, { _id: false });

const addressSchema = new mongoose.Schema({
  name:    { type: String, default: '' },
  phone:   { type: String, default: '' },
  street:  { type: String, default: '' },
  city:    { type: String, default: '' },
  state:   { type: String, default: '' },
  pin:     { type: String, default: '' },
  full:    { type: String, default: '' },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
    default: () => `ORD-${Date.now().toString().slice(-8)}`,
  },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  // Walk-in customer (no account)
  customerName:  { type: String, default: '' },
  customerPhone: { type: String, default: '' },
  guestEmail:    { type: String, default: '' }, // for orders placed without an account
  isWalkIn:      { type: Boolean, default: false },

  items:     [orderItemSchema],
  address:   { type: addressSchema, default: () => ({}) },

  subtotal:      { type: Number, required: true, min: 0 },
  gst:           { type: Number, default: 0 },
  shipping:      { type: Number, default: 0 },
  discount:      { type: Number, default: 0 },
  total:         { type: Number, required: true, min: 0 },

  paymentMethod: {
    type: String,
    enum: ['Cash', 'UPI', 'Card', 'COD', 'NetBanking', 'Razorpay'],
    default: 'Cash',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },
  status: {
    type: String,
    enum: ['processing', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'processing',
  },
  statusHistory: [{
    status:    { type: String },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  }],
  billedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes:     { type: String, default: '' },
  invoiceNo: { type: String, default: '' },
  deliveryOtpSent:     { type: Boolean, default: false },
  deliveryOtpSentAt:   { type: Date },
  deliveryOtpVerified: { type: Boolean, default: false },
  deliveredAt:         { type: Date },
  paymentDetails:      { type: Object },
}, { timestamps: true });

// Auto-generate invoice number
orderSchema.pre('save', function (next) {
  if (!this.invoiceNo) {
    this.invoiceNo = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
  }
  next();
});

orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('Order', orderSchema);
