import { Router } from 'express';
import { getActivityLogs, getActivitySummary } from '../controllers/activityLog.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';

const router = Router();

// Manager-facing oversight — admin/superadmin only. Employees do not see this
// (they can see their own attendance/billing history through those pages instead).
router.get('/',        protect, adminOnly, getActivityLogs);
router.get('/summary', protect, adminOnly, getActivitySummary);

export default router;
