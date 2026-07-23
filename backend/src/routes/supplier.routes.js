import { Router } from 'express';
import { getSuppliers, getSupplier, createSupplier, updateSupplier, deleteSupplier } from '../controllers/supplier.controller.js';
import { protect, adminOnly, adminOrEmployee } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/',       protect, adminOrEmployee, getSuppliers);
router.get('/:id',    protect, adminOrEmployee, getSupplier);
router.post('/',      protect, adminOnly, createSupplier);
router.put('/:id',    protect, adminOnly, updateSupplier);
router.delete('/:id', protect, adminOnly, deleteSupplier);

export default router;
