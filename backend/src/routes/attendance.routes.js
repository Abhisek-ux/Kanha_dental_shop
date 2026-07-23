import { Router } from 'express';
import { checkIn, checkOut, getMyAttendance, getAllAttendance, markAttendance, getUserAttendanceSummary } from '../controllers/attendance.controller.js';
import { protect, adminOnly, adminOrEmployee } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/check-in',           protect, checkIn);
router.post('/check-out',          protect, checkOut);
router.get('/my',                  protect, getMyAttendance);
router.get('/',                    protect, adminOrEmployee, getAllAttendance);
router.post('/mark',               protect, adminOnly, markAttendance);
router.get('/summary/:userId',     protect, adminOrEmployee, getUserAttendanceSummary);

export default router;
