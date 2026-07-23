import { Router } from 'express';
import { getCart, saveCart, clearCart } from '../controllers/cart.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/',    protect, getCart);
router.put('/',    protect, saveCart);
router.delete('/', protect, clearCart);

export default router;
