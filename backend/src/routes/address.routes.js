import { Router } from 'express';
import { getAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress } from '../controllers/address.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/',              protect, getAddresses);
router.post('/',             protect, addAddress);
router.put('/:id',           protect, updateAddress);
router.delete('/:id',        protect, deleteAddress);
router.patch('/:id/default', protect, setDefaultAddress);

export default router;
