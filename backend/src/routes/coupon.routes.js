import { Router } from 'express';
import { validateCoupon, getAllCoupons, createCoupon, updateCoupon, deleteCoupon } from '../controllers/coupon.controller.js';
import { protect, adminOnly, optionalAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/validate',  optionalAuth, validateCoupon);
router.get('/',           protect, adminOnly, getAllCoupons);
router.post('/',          protect, adminOnly, createCoupon);
router.put('/:id',        protect, adminOnly, updateCoupon);
router.delete('/:id',     protect, adminOnly, deleteCoupon);

export default router;
