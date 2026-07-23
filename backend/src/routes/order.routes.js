import { Router } from 'express';
import { placeOrder, getAllOrders, getMyOrders, getOrder, updateOrderStatus, cancelOrder, deleteOrder, downloadInvoice, exportOrdersCSV } from '../controllers/order.controller.js';
import { protect, adminOnly, adminOrEmployee, superAdminOnly, optionalAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/',                optionalAuth, placeOrder);
router.get('/my',               protect, getMyOrders);
router.get('/export',           protect, adminOrEmployee, exportOrdersCSV);
router.get('/',                 protect, adminOrEmployee, getAllOrders);
router.get('/:id',              optionalAuth, getOrder);
router.get('/:id/invoice',      optionalAuth, downloadInvoice);
router.patch('/:id/status',     protect, adminOrEmployee, updateOrderStatus);
router.patch('/:id/cancel',     protect, cancelOrder);
router.delete('/:id',           protect, superAdminOnly, deleteOrder);

export default router;
