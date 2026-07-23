import mongoose from 'mongoose';
import Review from '../models/Review.model.js';
import Product from '../models/Product.model.js';
import Order from '../models/Order.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';

// @POST /api/reviews
export const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, title, comment } = req.body;

  if (!productId || !rating) {
    return errorResponse(res, 'Product ID and rating are required', 400);
  }

  if (rating < 1 || rating > 5) {
    return errorResponse(res, 'Rating must be between 1 and 5', 400);
  }

  // Check if user has purchased this product
  const hasPurchased = await Order.findOne({
    user: req.user._id,
    'items.product': productId,
    status: 'delivered',
  });

  // Check if user already reviewed this product
  const existingReview = await Review.findOne({
    product: productId,
    user: req.user._id,
  });

  if (existingReview) {
    return errorResponse(res, 'You have already reviewed this product', 400);
  }

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    rating,
    title,
    comment,
    isVerified: !!hasPurchased,
  });

  // Update product rating
  await updateProductRating(productId);

  const populated = await Review.findById(review._id).populate('user', 'name avatar');

  return successResponse(res, { review: populated }, 'Review added successfully', 201);
});

// @GET /api/reviews/product/:productId
export const getProductReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, sort = '-createdAt' } = req.query;

  const skip = (Number(page) - 1) * Number(limit);
  const [reviews, total] = await Promise.all([
    Review.find({ product: req.params.productId })
      .populate('user', 'name avatar')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Review.countDocuments({ product: req.params.productId }),
  ]);

  // Calculate rating distribution
  const distribution = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(req.params.productId) } },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
    { $sort: { _id: -1 } },
  ]);

  return successResponse(res, {
    reviews,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
    distribution: distribution.reduce((acc, d) => ({ ...acc, [d._id]: d.count }), {}),
  });
});

// @PUT /api/reviews/:id
export const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return errorResponse(res, 'Review not found', 404);
  }

  if (review.user.toString() !== req.user._id.toString()) {
    return errorResponse(res, 'Not authorized to update this review', 403);
  }

  const { rating, title, comment } = req.body;

  review.rating = rating || review.rating;
  review.title = title || review.title;
  review.comment = comment || review.comment;

  await review.save();
  await updateProductRating(review.product);

  return successResponse(res, { review }, 'Review updated');
});

// @DELETE /api/reviews/:id
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return errorResponse(res, 'Review not found', 404);
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return errorResponse(res, 'Not authorized to delete this review', 403);
  }

  const productId = review.product;
  await Review.findByIdAndDelete(req.params.id);
  await updateProductRating(productId);

  return successResponse(res, {}, 'Review deleted');
});

// Helper: Update product rating
const updateProductRating = async (productId) => {
  const objectId = new mongoose.Types.ObjectId(productId.toString());
  const stats = await Review.aggregate([
    { $match: { product: objectId } },
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      reviews: stats[0].numReviews,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      rating: 0,
      reviews: 0,
    });
  }
};

// @GET /api/reviews/my
export const getMyReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ user: req.user._id })
    .populate('product', 'name image brand')
    .sort('-createdAt')
    .lean();

  return successResponse(res, { reviews });
});
