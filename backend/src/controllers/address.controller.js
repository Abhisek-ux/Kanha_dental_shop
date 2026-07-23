import User from '../models/User.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';

// @GET /api/addresses  — list current user's saved addresses
export const getAddresses = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('addresses');
  return successResponse(res, { addresses: user.addresses || [] });
});

// @POST /api/addresses
export const addAddress = asyncHandler(async (req, res) => {
  const { label, name, phone, street, city, state, pin, isDefault } = req.body;
  if (!street || !city || !state || !pin) {
    return errorResponse(res, 'Street, city, state, and PIN are required', 400);
  }

  const user = await User.findById(req.user._id);
  const isFirst = user.addresses.length === 0;

  if (isDefault || isFirst) {
    user.addresses.forEach(a => { a.isDefault = false; });
  }

  user.addresses.push({
    label: label || 'Home', name: name || user.name, phone: phone || user.phone,
    street, city, state, pin,
    isDefault: isDefault || isFirst,
  });
  await user.save();

  return successResponse(res, { addresses: user.addresses }, 'Address saved', 201);
});

// @PUT /api/addresses/:id
export const updateAddress = asyncHandler(async (req, res) => {
  const { label, name, phone, street, city, state, pin, isDefault } = req.body;
  const user = await User.findById(req.user._id);
  const addr = user.addresses.id(req.params.id);
  if (!addr) return errorResponse(res, 'Address not found', 404);

  if (label !== undefined) addr.label = label;
  if (name !== undefined) addr.name = name;
  if (phone !== undefined) addr.phone = phone;
  if (street !== undefined) addr.street = street;
  if (city !== undefined) addr.city = city;
  if (state !== undefined) addr.state = state;
  if (pin !== undefined) addr.pin = pin;

  if (isDefault) {
    user.addresses.forEach(a => { a.isDefault = a._id.toString() === addr._id.toString(); });
  }

  await user.save();
  return successResponse(res, { addresses: user.addresses }, 'Address updated');
});

// @DELETE /api/addresses/:id
export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const addr = user.addresses.id(req.params.id);
  if (!addr) return errorResponse(res, 'Address not found', 404);

  const wasDefault = addr.isDefault;
  addr.deleteOne();

  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  return successResponse(res, { addresses: user.addresses }, 'Address removed');
});

// @PATCH /api/addresses/:id/default
export const setDefaultAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const addr = user.addresses.id(req.params.id);
  if (!addr) return errorResponse(res, 'Address not found', 404);

  user.addresses.forEach(a => { a.isDefault = a._id.toString() === addr._id.toString(); });
  await user.save();

  return successResponse(res, { addresses: user.addresses }, 'Default address updated');
});
