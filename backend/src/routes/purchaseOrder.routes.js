import { Router } from 'express';
import {
  getPurchaseOrders, getPurchaseOrder, createPurchaseOrder,
  updatePurchaseOrderStatus, receiveStock, deletePurchaseOrder,
} from '../controllers/purchaseOrder.controller.js';
import { protect, adminOnly, adminOrEmployee } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/',              protect, adminOrEmployee, getPurchaseOrders);
router.get('/:id',           protect, adminOrEmployee, getPurchaseOrder);
router.post('/',             protect, adminOrEmployee, createPurchaseOrder);
router.patch('/:id/status',  protect, adminOrEmployee, updatePurchaseOrderStatus);
router.post('/:id/receive',  protect, adminOrEmployee, receiveStock);
router.delete('/:id',        protect, adminOnly, deletePurchaseOrder);

export default router;
