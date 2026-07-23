import Cart from '../models/Cart.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';

// @GET /api/cart  (logged-in user — restore cart, e.g. on a new device)
export const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  return successResponse(res, { cart: cart || { items: [] } });
});

// @PUT /api/cart  (logged-in user — sync current cart contents)
export const saveCart = asyncHandler(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) return errorResponse(res, 'items must be an array', 400);

  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    {
      items: items.map(i => ({ product: i.product || i._id || i.id, qty: i.qty })),
      // A fresh update means the customer is actively shopping again —
      // clear any prior reminder flag so a future abandonment can re-trigger one.
      reminderSentAt: null,
    },
    { new: true, upsert: true }
  );

  return successResponse(res, { cart });
});

// @DELETE /api/cart  (logged-in user — called after a successful order)
export const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], reminderSentAt: null });
  return successResponse(res, {}, 'Cart cleared');
});
