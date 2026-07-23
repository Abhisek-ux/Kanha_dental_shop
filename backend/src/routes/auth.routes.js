import { Router } from 'express';
import { register, login, getMe, updateProfile, changePassword, createAdmin, forgotPassword, resetPassword, verifyTwoFactor, toggleTwoFactor } from '../controllers/auth.controller.js';
import { protect, adminOnly, superAdminOnly } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/register',         register);
router.post('/login',            login);
router.post('/verify-2fa',       verifyTwoFactor);
router.patch('/toggle-2fa',      protect, toggleTwoFactor);
router.post('/forgot-password',  forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/me',                protect, getMe);
router.put('/update-profile',    protect, updateProfile);
router.put('/change-password',   protect, changePassword);
router.post('/create-admin',     protect, superAdminOnly, createAdmin);

export default router;
