import { Router } from 'express';
import { createReturnRequest, getMyReturnRequests, getAllReturnRequests, updateReturnStatus } from '../controllers/returnRequest.controller.js';
import { protect, adminOrEmployee } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/',            protect, createReturnRequest);
router.get('/my',           protect, getMyReturnRequests);
router.get('/',              protect, adminOrEmployee, getAllReturnRequests);
router.patch('/:id/status', protect, adminOrEmployee, updateReturnStatus);

export default router;
