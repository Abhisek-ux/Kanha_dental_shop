import mongoose from 'mongoose';

const priceHistorySchema = new mongoose.Schema({
  price:     { type: Number, required: true },
  mrp:       { type: Number, required: true },
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  changedAt: { type: Date, default: Date.now },
  note:      { type: String, default: '' },
}, { _id: false });

const specsSchema = new mongoose.Schema({}, { strict: false, _id: false });

// Bulk pricing schema - quantity-based discounts
const bulkPricingSchema = new mongoose.Schema({
  minQty:  { type: Number, required: true, min: 1 },
  maxQty:  { type: Number, default: null }, // null = unlimited
  price:   { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0 }, // % discount from base price
}, { _id: false });

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  brand:       { type: String, required: true, trim: true },
  supplier:    { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  category: {
    type: String,
    required: true,
    enum: ['handpieces','instruments','materials','ortho','endodontics','sterilization','xray','disposables','cosmetic','surgery'],
  },
  description: { type: String, default: '' },
  price:       { type: Number, required: true, min: 0 }, // Base price for qty 1
  mrp:         { type: Number, required: true, min: 0 },
  discount:    { type: Number, default: 0, min: 0, max: 100 },
  stock:       { type: Number, default: 0, min: 0 },
  images:      [{ type: String }],
  image:       { type: String, default: '' },       // primary image
  specs:       { type: specsSchema, default: {} },
  tags:        [{ type: String }],
  rating:      { type: Number, default: 0, min: 0, max: 5 },
  reviews:     { type: Number, default: 0 },
  isActive:    { type: Boolean, default: true },
  isFeatured:  { type: Boolean, default: false },
  priceHistory:[priceHistorySchema],
  bulkPricing: [bulkPricingSchema], // Quantity-based pricing tiers
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  updatedBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

// Auto-calculate discount before save
productSchema.pre('save', function (next) {
  if (this.mrp > 0 && this.price > 0) {
    this.discount = Math.round((1 - this.price / this.mrp) * 100);
  }
  next();
});

// Helper: calculate price based on quantity (bulk pricing)
productSchema.methods.calculateBulkPrice = function(qty) {
  if (!this.bulkPricing || this.bulkPricing.length === 0) {
    return { unitPrice: this.price, totalPrice: this.price * qty, tier: null };
  }
  
  // Sort by minQty ascending
  const sorted = [...this.bulkPricing].sort((a, b) => a.minQty - b.minQty);
  
  // Find matching tier
  let matchedTier = null;
  for (const tier of sorted) {
    if (qty >= tier.minQty && (!tier.maxQty || qty <= tier.maxQty)) {
      matchedTier = tier;
    }
  }
  
  const unitPrice = matchedTier ? matchedTier.price : this.price;
  return {
    unitPrice,
    totalPrice: unitPrice * qty,
    tier: matchedTier ? { minQty: matchedTier.minQty, maxQty: matchedTier.maxQty, discount: matchedTier.discount } : null,
  };
};

// Full-text search index
productSchema.index({ name: 'text', brand: 'text', description: 'text' });
productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ price: 1 });

export default mongoose.model('Product', productSchema);
