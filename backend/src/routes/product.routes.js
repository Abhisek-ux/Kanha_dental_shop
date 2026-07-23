import { Router } from 'express';
import {
  getProducts, getAllProducts, getProduct,
  createProduct, bulkCreateProducts,
  updateProduct, updatePrice, updateStock,
  deleteProduct, getPriceHistory, getCategoryStats,
  updateBulkPricing, calculatePrice, exportProductsCSV,
  getFrequentlyBoughtTogether, getSearchSuggestions,
} from '../controllers/product.controller.js';
import { protect, adminOnly, adminOrEmployee } from '../middleware/auth.middleware.js';

const router = Router();

// Public routes
router.get('/',                  getProducts);
router.get('/search-suggestions', getSearchSuggestions);
router.get('/:id',               getProduct);
router.get('/:id/calculate-price', calculatePrice);
router.get('/:id/frequently-bought-together', getFrequentlyBoughtTogether);

// Admin/Employee
router.get('/admin/all',         protect, adminOrEmployee, getAllProducts);
router.get('/admin/category-stats', protect, adminOrEmployee, getCategoryStats);
router.get('/admin/export',      protect, adminOrEmployee, exportProductsCSV);

// Admin only
router.post('/',                 protect, adminOnly, createProduct);
router.post('/bulk',             protect, adminOnly, bulkCreateProducts);
router.put('/:id',               protect, adminOnly, updateProduct);
router.put('/:id/bulk-pricing',  protect, adminOnly, updateBulkPricing);
router.patch('/:id/price',       protect, adminOnly, updatePrice);
router.patch('/:id/stock',       protect, adminOrEmployee, updateStock);
router.delete('/:id',            protect, adminOnly, deleteProduct);
router.get('/:id/price-history', protect, adminOnly, getPriceHistory);

export default router;
