import cloudinary from '../config/cloudinary.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';

// @POST /api/upload/image
export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return errorResponse(res, 'No file uploaded', 400);
  }

  // Cloudinary automatically uploads via multer-storage-cloudinary
  const imageUrl = req.file.path;
  const publicId = req.file.filename;

  return successResponse(
    res,
    {
      url: imageUrl,
      publicId: publicId,
      width: req.file.width,
      height: req.file.height,
    },
    'Image uploaded successfully',
    201
  );
});

// @DELETE /api/upload/image/:publicId
export const deleteImage = asyncHandler(async (req, res) => {
  const { publicId } = req.params;

  try {
    await cloudinary.uploader.destroy(publicId);
    return successResponse(res, {}, 'Image deleted successfully');
  } catch (error) {
    return errorResponse(res, 'Failed to delete image', 500);
  }
});

// @POST /api/upload/multiple
export const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return errorResponse(res, 'No files uploaded', 400);
  }

  const images = req.files.map((file) => ({
    url: file.path,
    publicId: file.filename,
  }));

  return successResponse(res, { images }, 'Images uploaded successfully', 201);
});
