import Wishlist from '../models/Wishlist.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';

// @GET /api/wishlist
export const getWishlist = asyncHandler(async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id })
    .populate('products', 'name brand price mrp discount stock image rating reviews');

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  return successResponse(res, { wishlist });
});

// @POST /api/wishlist/:productId
export const addToWishlist = asyncHandler(async (req, res) => {
  const productId = req.params.productId;

  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [productId] });
  } else {
    if (wishlist.products.includes(productId)) {
      return errorResponse(res, 'Product already in wishlist', 400);
    }
    wishlist.products.push(productId);
    await wishlist.save();
  }

  await wishlist.populate('products', 'name brand price mrp discount stock image rating reviews');

  return successResponse(res, { wishlist }, 'Added to wishlist');
});

// @DELETE /api/wishlist/:productId
export const removeFromWishlist = asyncHandler(async (req, res) => {
  const productId = req.params.productId;

  const wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    return errorResponse(res, 'Wishlist not found', 404);
  }

  wishlist.products = wishlist.products.filter(p => p.toString() !== productId);
  await wishlist.save();

  await wishlist.populate('products', 'name brand price mrp discount stock image rating reviews');

  return successResponse(res, { wishlist }, 'Removed from wishlist');
});

// @DELETE /api/wishlist
export const clearWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    return errorResponse(res, 'Wishlist not found', 404);
  }

  wishlist.products = [];
  await wishlist.save();

  return successResponse(res, { wishlist }, 'Wishlist cleared');
});
