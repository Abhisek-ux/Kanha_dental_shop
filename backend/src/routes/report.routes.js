import { Router } from 'express';
import { getSummary, getChartData, getTopProducts, getCategoryRevenue, getSalesTable } from '../controllers/report.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/summary',          protect, adminOnly, getSummary);
router.get('/chart',            protect, adminOnly, getChartData);
router.get('/top-products',     protect, adminOnly, getTopProducts);
router.get('/category-revenue', protect, adminOnly, getCategoryRevenue);
router.get('/sales-table',      protect, adminOnly, getSalesTable);

export default router;
