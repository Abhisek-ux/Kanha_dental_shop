import { Router } from 'express';
import { subscribe, getSubscribers } from '../controllers/newsletter.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/subscribe', subscribe);
router.get('/',           protect, adminOnly, getSubscribers);

export default router;
