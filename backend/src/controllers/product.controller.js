import mongoose from 'mongoose';
import Product from '../models/Product.model.js';
import Order from '../models/Order.model.js';
import { asyncHandler, successResponse, errorResponse, paginatedResponse } from '../utils/response.js';
import { notifyAdmins } from '../config/socket.js';
import { sendEmail, emailTemplates } from '../utils/email.js';
import User from '../models/User.model.js';
import { logActivity } from '../utils/activityLogger.js';
import { toCSV, sendCSV } from '../utils/csvExport.js';

// @GET /api/products
export const getProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, category, brand, search, minPrice, maxPrice, sort, tag, featured } = req.query;

  const filter = { isActive: true };
  if (category) filter.category = category;
  if (brand) filter.brand = new RegExp(brand, 'i');
  if (tag) filter.tags = tag;
  if (featured === 'true') filter.isFeatured = true;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (search) filter.$text = { $search: search };

  const sortOptions = {
    'price-asc':  { price: 1 },
    'price-desc': { price: -1 },
    'rating':     { rating: -1 },
    'discount':   { discount: -1 },
    'newest':     { createdAt: -1 },
    'featured':   { isFeatured: -1, createdAt: -1 },
  };
  const sortBy = sortOptions[sort] || { isFeatured: -1, createdAt: -1 };

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortBy).skip(skip).limit(Number(limit)).lean(),
    Product.countDocuments(filter),
  ]);

  return paginatedResponse(res, products, total, page, limit, 'Products fetched');
});

// @GET /api/products/search-suggestions  (public — lightweight typeahead results)
export const getSearchSuggestions = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2) return successResponse(res, { suggestions: [] });

  const query = q.trim();
  // Try relevance-scored full-text search first; fall back to a regex match
  // (text search requires whole-word-ish tokens and can miss partial/typo'd input).
  let suggestions = await Product.find(
    { isActive: true, $text: { $search: query } },
    { score: { $meta: 'textScore' } }
  )
    .select('name brand price image category')
    .sort({ score: { $meta: 'textScore' } })
    .limit(6)
    .lean();

  if (suggestions.length === 0) {
    const regex = new RegExp(query, 'i');
    suggestions = await Product.find({
      isActive: true,
      $or: [{ name: regex }, { brand: regex }, { category: regex }],
    })
      .select('name brand price image category')
      .limit(6)
      .lean();
  }

  return successResponse(res, { suggestions });
});

// @GET /api/products/all (admin — includes inactive)
export const getAllProducts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, search, category } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (search) filter.$or = [
    { name: new RegExp(search, 'i') },
    { brand: new RegExp(search, 'i') },
  ];
  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).populate('createdBy', 'name').lean(),
    Product.countDocuments(filter),
  ]);
  return paginatedResponse(res, products, total, page, limit);
});

// @GET /api/products/:id
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('createdBy', 'name');
  if (!product) return errorResponse(res, 'Product not found', 404);
  return successResponse(res, { product });
});

// @POST /api/products  (admin/superadmin)
export const createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body, createdBy: req.user._id, updatedBy: req.user._id };
  // Record initial price in history
  data.priceHistory = [{ price: data.price, mrp: data.mrp, changedBy: req.user._id, note: 'Initial price' }];
  const product = await Product.create(data);
  logActivity(req, 'Created product', 'product', {
    details: `${product.name} — ₹${product.price}, stock: ${product.stock}`,
    targetType: 'Product', targetId: product.name,
  });
  return successResponse(res, { product }, 'Product created successfully', 201);
});

// @POST /api/products/bulk  (admin/superadmin — add many at once)
export const bulkCreateProducts = asyncHandler(async (req, res) => {
  const { products } = req.body;
  if (!Array.isArray(products) || products.length === 0) {
    return errorResponse(res, 'products array is required', 400);
  }
  if (products.length > 500) return errorResponse(res, 'Max 500 products per bulk upload', 400);

  const enriched = products.map(p => ({
    ...p,
    createdBy: req.user._id,
    updatedBy: req.user._id,
    priceHistory: [{ price: p.price, mrp: p.mrp, changedBy: req.user._id, note: 'Bulk upload' }],
  }));

  const inserted = await Product.insertMany(enriched, { ordered: false });
  logActivity(req, 'Bulk-uploaded products', 'product', {
    details: `Added ${inserted.length} products via bulk upload`,
    metadata: { count: inserted.length },
  });
  return successResponse(res, { inserted: inserted.length, products: inserted }, `${inserted.length} products added`, 201);
});

// @PUT /api/products/:id  (admin/superadmin)
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return errorResponse(res, 'Product not found', 404);

  const updates = { ...req.body, updatedBy: req.user._id };

  // If price or MRP changed, log in priceHistory
  if ((updates.price && updates.price !== product.price) || (updates.mrp && updates.mrp !== product.mrp)) {
    const historyEntry = {
      price:     updates.price || product.price,
      mrp:       updates.mrp   || product.mrp,
      changedBy: req.user._id,
      note:      updates.priceNote || 'Price updated',
    };
    updates.$push = { priceHistory: historyEntry };
    delete updates.priceNote;
  }

  const updated = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  logActivity(req, 'Updated product', 'product', {
    details: `${updated.name} details updated`,
    targetType: 'Product', targetId: updated.name,
  });
  return successResponse(res, { product: updated }, 'Product updated');
});

// @PATCH /api/products/:id/price  (admin/superadmin — dedicated price update)
export const updatePrice = asyncHandler(async (req, res) => {
  const { price, mrp, note } = req.body;
  if (!price && !mrp) return errorResponse(res, 'price or mrp is required', 400);

  const product = await Product.findById(req.params.id);
  if (!product) return errorResponse(res, 'Product not found', 404);

  const newPrice = price ? Number(price) : product.price;
  const newMrp   = mrp   ? Number(mrp)   : product.mrp;
  const newDiscount = newMrp > 0 ? Math.round((1 - newPrice / newMrp) * 100) : 0;

  const historyEntry = { price: newPrice, mrp: newMrp, changedBy: req.user._id, note: note || 'Price updated by admin' };

  const updated = await Product.findByIdAndUpdate(req.params.id, {
    price: newPrice, mrp: newMrp, discount: newDiscount,
    updatedBy: req.user._id,
    $push: { priceHistory: historyEntry },
  }, { new: true });

  logActivity(req, 'Changed product price', 'product', {
    details: `${updated.name}: ₹${product.price} → ₹${newPrice}${note ? ` (${note})` : ''}`,
    targetType: 'Product', targetId: updated.name,
    metadata: { oldPrice: product.price, newPrice },
  });

  return successResponse(res, { product: updated, priceHistory: updated.priceHistory }, 'Price updated successfully');
});

// @PATCH /api/products/:id/stock  (admin/employee)
export const updateStock = asyncHandler(async (req, res) => {
  const { stock, operation } = req.body; // operation: 'set' | 'add' | 'subtract'
  const product = await Product.findById(req.params.id);
  if (!product) return errorResponse(res, 'Product not found', 404);

  let newStock = product.stock;
  if (operation === 'add') newStock += Number(stock);
  else if (operation === 'subtract') newStock = Math.max(0, newStock - Number(stock));
  else newStock = Number(stock);

  const updated = await Product.findByIdAndUpdate(req.params.id, { stock: newStock, updatedBy: req.user._id }, { new: true });

  // Low stock notification
  if (newStock <= 10) {
    try {
      notifyAdmins('stock:low', {
        productId: product._id,
        productName: product.name,
        currentStock: newStock,
      });

      // Email admins about low stock
      if (newStock <= 5) {
        const admins = await User.find({ role: { $in: ['admin', 'superadmin'] }, isActive: true }).select('email');
        admins.forEach(admin => {
          sendEmail(admin.email, emailTemplates.lowStockAlert(product, newStock))
            .catch(err => console.error('Low stock email error:', err.message));
        });
      }
    } catch (err) {
      console.error('Low stock notification error:', err.message);
    }
  }

  logActivity(req, `${operation === 'add' ? 'Added' : operation === 'subtract' ? 'Removed' : 'Set'} stock`, 'inventory', {
    details: `${product.name}: ${product.stock} → ${newStock} units`,
    targetType: 'Product', targetId: product.name,
    metadata: { operation, oldStock: product.stock, newStock },
  });

  return successResponse(res, { product: updated }, 'Stock updated');
});

// @DELETE /api/products/:id  (admin/superadmin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return errorResponse(res, 'Product not found', 404);
  // Soft delete
  await Product.findByIdAndUpdate(req.params.id, { isActive: false });
  logActivity(req, 'Deleted product', 'product', {
    details: `${product.name} removed from catalog`,
    targetType: 'Product', targetId: product.name,
  });
  return successResponse(res, {}, 'Product deleted');
});

// @GET /api/products/:id/price-history  (admin)
export const getPriceHistory = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .select('name priceHistory')
    .populate('priceHistory.changedBy', 'name role');
  if (!product) return errorResponse(res, 'Product not found', 404);
  return successResponse(res, { name: product.name, priceHistory: product.priceHistory });
});

// @GET /api/products/categories/stats  (admin)
export const getCategoryStats = asyncHandler(async (req, res) => {
  const stats = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 }, totalStock: { $sum: '$stock' }, avgPrice: { $avg: '$price' } } },
    { $sort: { count: -1 } },
  ]);
  return successResponse(res, { stats });
});

// @GET /api/products/admin/export  (admin/employee — inventory CSV download)
export const exportProductsCSV = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true }).sort({ name: 1 }).lean();

  const csv = toCSV(products, [
    { key: 'name', label: 'Product Name' },
    { key: 'brand', label: 'Brand' },
    { key: 'category', label: 'Category' },
    { key: 'price', label: 'Price' },
    { key: 'mrp', label: 'MRP' },
    { key: 'stock', label: 'Stock' },
    { key: 'rating', label: 'Rating' },
    { key: 'reviews', label: 'Reviews' },
    { key: (p) => p.stock === 0 ? 'Out of Stock' : p.stock <= 10 ? 'Low Stock' : 'In Stock', label: 'Stock Status' },
    { key: (p) => new Date(p.createdAt).toLocaleDateString('en-IN'), label: 'Added On' },
  ]);

  logActivity(req, 'Exported inventory CSV', 'inventory', {
    details: `Exported ${products.length} products to CSV`,
    metadata: { count: products.length },
  });

  sendCSV(res, `inventory-export-${Date.now()}.csv`, csv);
});

// @PUT /api/products/:id/bulk-pricing  (admin — set quantity-based pricing tiers)
export const updateBulkPricing = asyncHandler(async (req, res) => {
  const { tiers } = req.body;
  if (!Array.isArray(tiers)) return errorResponse(res, 'tiers must be an array', 400);

  const product = await Product.findById(req.params.id);
  if (!product) return errorResponse(res, 'Product not found', 404);

  // Validate tiers
  for (const tier of tiers) {
    if (!tier.minQty || tier.minQty < 1) return errorResponse(res, 'Each tier must have minQty >= 1', 400);
    if (!tier.price || tier.price < 0) return errorResponse(res, 'Each tier must have a valid price', 400);
    if (tier.maxQty && tier.maxQty < tier.minQty) return errorResponse(res, 'maxQty must be >= minQty', 400);
  }

  // Sort tiers by minQty
  const sorted = tiers.sort((a, b) => a.minQty - b.minQty);

  // Calculate discount % for each tier relative to base price
  const enriched = sorted.map(t => ({
    ...t,
    discount: product.price > 0 ? Math.round((1 - t.price / product.price) * 100) : 0,
  }));

  product.bulkPricing = enriched;
  product.updatedBy = req.user._id;
  await product.save();

  return successResponse(res, { product, bulkPricing: enriched }, 'Bulk pricing updated');
});

// @GET /api/products/:id/calculate-price?qty=10  (public — calculate price for given quantity)
export const calculatePrice = asyncHandler(async (req, res) => {
  const { qty } = req.query;
  if (!qty || qty < 1) return errorResponse(res, 'qty query param required (min 1)', 400);

  const product = await Product.findById(req.params.id);
  if (!product) return errorResponse(res, 'Product not found', 404);

  const result = product.calculateBulkPrice(Number(qty));
  return successResponse(res, {
    productName: product.name,
    quantity: Number(qty),
    basePrice: product.price,
    ...result,
    savings: result.tier ? (product.price - result.unitPrice) * Number(qty) : 0,
  });
});

// @GET /api/products/:id/frequently-bought-together  (public)
export const getFrequentlyBoughtTogether = asyncHandler(async (req, res) => {
  const productId = new mongoose.Types.ObjectId(req.params.id);
  const limit = Number(req.query.limit) || 4;

  // Find orders that contain this product, then count which OTHER products
  // appear alongside it most often across those orders.
  const results = await Order.aggregate([
    { $match: { 'items.product': productId, status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $match: { 'items.product': { $ne: productId } } },
    { $group: { _id: '$items.product', coOccurrence: { $sum: 1 } } },
    { $sort: { coOccurrence: -1 } },
    { $limit: limit },
  ]);

  const productIds = results.map(r => r._id);
  const products = await Product.find({ _id: { $in: productIds }, isActive: true }).lean();

  // Preserve co-occurrence ranking order
  const ordered = productIds
    .map(id => products.find(p => p._id.toString() === id.toString()))
    .filter(Boolean);

  return successResponse(res, { products: ordered });
});
