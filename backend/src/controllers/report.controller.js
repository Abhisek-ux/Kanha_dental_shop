import Order from '../models/Order.model.js';
import Product from '../models/Product.model.js';
import User from '../models/User.model.js';
import { asyncHandler, successResponse } from '../utils/response.js';

// Helper: date range
const dateRange = (type, customFrom, customTo) => {
  const now = new Date();
  let from, to;
  if (type === 'daily') {
    from = new Date(now); from.setHours(0,0,0,0);
    to   = new Date(now); to.setHours(23,59,59,999);
  } else if (type === 'weekly') {
    const day = now.getDay();
    from = new Date(now); from.setDate(now.getDate() - day); from.setHours(0,0,0,0);
    to   = new Date(from); to.setDate(from.getDate() + 6); to.setHours(23,59,59,999);
  } else if (type === 'monthly') {
    from = new Date(now.getFullYear(), now.getMonth(), 1);
    to   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  } else if (type === 'yearly') {
    from = new Date(now.getFullYear(), 0, 1);
    to   = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
  } else {
    from = customFrom ? new Date(customFrom) : new Date(0);
    to   = customTo   ? new Date(customTo)   : new Date();
  }
  return { from, to };
};

// @GET /api/reports/summary?period=daily|weekly|monthly|yearly
export const getSummary = asyncHandler(async (req, res) => {
  const { period = 'monthly', from: customFrom, to: customTo } = req.query;
  const { from, to } = dateRange(period, customFrom, customTo);

  const [orders, prevOrders, products, users] = await Promise.all([
    Order.find({ createdAt: { $gte: from, $lte: to }, status: { $ne: 'cancelled' } }),
    Order.find({ createdAt: { $gte: new Date(from - (to - from)), $lt: from }, status: { $ne: 'cancelled' } }),
    Product.find({ isActive: true }),
    User.countDocuments({ role: 'user' }),
  ]);

  const revenue     = orders.reduce((s, o) => s + o.total, 0);
  const prevRevenue = prevOrders.reduce((s, o) => s + o.total, 0);
  const profit      = Math.round(revenue * 0.30);
  const revenueGrowth = prevRevenue > 0 ? ((revenue - prevRevenue) / prevRevenue * 100).toFixed(1) : 0;

  const lowStock = products.filter(p => p.stock <= 10).length;
  const outOfStock = products.filter(p => p.stock === 0).length;

  return successResponse(res, {
    summary: {
      revenue, profit, orders: orders.length,
      revenueGrowth: Number(revenueGrowth),
      avgOrderValue: orders.length ? Math.round(revenue / orders.length) : 0,
      totalCustomers: users,
      totalProducts: products.length,
      lowStock, outOfStock,
      period, from, to,
    }
  });
});

// @GET /api/reports/chart?period=daily|weekly|monthly|yearly
export const getChartData = asyncHandler(async (req, res) => {
  const { period = 'monthly' } = req.query;

  let groupBy, dateFormat, numPoints;
  if (period === 'daily') {
    groupBy = { $hour: '$createdAt' };
    dateFormat = '%H:00';
    numPoints = 24;
  } else if (period === 'weekly') {
    groupBy = { $dayOfWeek: '$createdAt' };
    dateFormat = '%a';
    numPoints = 7;
  } else if (period === 'monthly') {
    groupBy = { $dayOfMonth: '$createdAt' };
    dateFormat = '%d %b';
    numPoints = 31;
  } else {
    groupBy = { $month: '$createdAt' };
    dateFormat = '%b';
    numPoints = 12;
  }

  const { from, to } = dateRange(period);

  const data = await Order.aggregate([
    { $match: { createdAt: { $gte: from, $lte: to }, status: { $ne: 'cancelled' } } },
    { $group: {
      _id: groupBy,
      revenue: { $sum: '$total' },
      orders:  { $sum: 1 },
      profit:  { $sum: { $multiply: ['$total', 0.30] } },
    }},
    { $sort: { '_id': 1 } },
  ]);

  return successResponse(res, { chartData: data, period });
});

// @GET /api/reports/top-products?limit=10
export const getTopProducts = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const topProducts = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $group: {
      _id: '$items.product',
      name:    { $first: '$items.name' },
      brand:   { $first: '$items.brand' },
      revenue: { $sum: '$items.total' },
      units:   { $sum: '$items.qty' },
      orders:  { $sum: 1 },
    }},
    { $sort: { revenue: -1 } },
    { $limit: Number(limit) },
  ]);

  return successResponse(res, { topProducts });
});

// @GET /api/reports/category-revenue
export const getCategoryRevenue = asyncHandler(async (req, res) => {
  const data = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'prod' } },
    { $unwind: '$prod' },
    { $group: {
      _id: '$prod.category',
      revenue: { $sum: '$items.total' },
      units:   { $sum: '$items.qty' },
    }},
    { $sort: { revenue: -1 } },
  ]);

  const total = data.reduce((s, d) => s + d.revenue, 0);
  const result = data.map(d => ({ ...d, name: d._id, value: total > 0 ? Math.round((d.revenue / total) * 100) : 0 }));

  return successResponse(res, { categoryRevenue: result });
});

// @GET /api/reports/sales-table?period=monthly
export const getSalesTable = asyncHandler(async (req, res) => {
  const { period = 'monthly' } = req.query;
  const now = new Date();

  // Last 12 months or last 7 days or last 52 weeks
  let from;
  if (period === 'monthly') from = new Date(now.getFullYear() - 1, now.getMonth(), 1);
  else if (period === 'weekly') from = new Date(now - 52 * 7 * 24 * 60 * 60 * 1000);
  else from = new Date(now - 90 * 24 * 60 * 60 * 1000);

  const orders = await Order.find({ createdAt: { $gte: from }, status: { $ne: 'cancelled' } });

  return successResponse(res, { orders: orders.length, period });
});
