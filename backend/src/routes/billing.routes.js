import { Router } from 'express';
import { createBill, getTodayBills, getBill } from '../controllers/billing.controller.js';
import { protect, adminOrEmployee } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/',         protect, adminOrEmployee, createBill);
router.get('/today',     protect, adminOrEmployee, getTodayBills);
router.get('/:id',       protect, adminOrEmployee, getBill);

export default router;
