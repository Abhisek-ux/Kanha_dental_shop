import { Router } from 'express';
import { uploadImage, deleteImage, uploadMultipleImages } from '../controllers/upload.controller.js';
import { upload } from '../config/cloudinary.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';

const router = Router();

// Single image upload
router.post('/image', protect, adminOnly, upload.single('image'), uploadImage);

// Multiple images upload
router.post('/multiple', protect, adminOnly, upload.array('images', 5), uploadMultipleImages);

// Delete image
router.delete('/image/:publicId', protect, adminOnly, deleteImage);

export default router;
