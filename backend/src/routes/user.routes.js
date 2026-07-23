import { Router } from 'express';
import { getAllUsers, getEmployees, getUser, createUser, updateUser, updateUserRole, toggleActive, deleteUser } from '../controllers/user.controller.js';
import { protect, adminOnly, adminOrEmployee, superAdminOnly } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/',                   protect, adminOnly, getAllUsers);
router.get('/employees',          protect, adminOrEmployee, getEmployees);
router.get('/:id',                protect, adminOnly, getUser);
router.post('/',                  protect, adminOnly, createUser);
router.put('/:id',                protect, adminOnly, updateUser);
router.patch('/:id/role',         protect, superAdminOnly, updateUserRole);
router.patch('/:id/toggle-active',protect, adminOnly, toggleActive);
router.delete('/:id',             protect, superAdminOnly, deleteUser);

export default router;
