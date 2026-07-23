import Supplier from '../models/Supplier.model.js';
import Product from '../models/Product.model.js';
import { asyncHandler, successResponse, errorResponse } from '../utils/response.js';
import { logActivity } from '../utils/activityLogger.js';

// @GET /api/suppliers  (admin/employee)
export const getSuppliers = asyncHandler(async (req, res) => {
  const suppliers = await Supplier.find().sort({ name: 1 }).lean();

  // Attach a live product count per supplier (cheap enough at this catalog size)
  const counts = await Product.aggregate([
    { $match: { supplier: { $ne: null }, isActive: true } },
    { $group: { _id: '$supplier', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map(c => [c._id.toString(), c.count]));

  const enriched = suppliers.map(s => ({ ...s, productCount: countMap[s._id.toString()] || 0 }));
  return successResponse(res, { suppliers: enriched });
});

// @GET /api/suppliers/:id  (admin/employee)
export const getSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findById(req.params.id).lean();
  if (!supplier) return errorResponse(res, 'Supplier not found', 404);

  const products = await Product.find({ supplier: req.params.id, isActive: true })
    .select('name brand price stock category image')
    .lean();

  return successResponse(res, { supplier, products });
});

// @POST /api/suppliers  (admin/superadmin)
export const createSupplier = asyncHandler(async (req, res) => {
  const { name, contactPerson, email, phone, address, gstNumber, categories, notes } = req.body;
  if (!name?.trim()) return errorResponse(res, 'Supplier name is required', 400);

  const supplier = await Supplier.create({
    name: name.trim(), contactPerson, email, phone, address, gstNumber,
    categories: categories || [], notes, createdBy: req.user._id,
  });

  logActivity(req, 'Added supplier', 'product', {
    details: `Added supplier "${supplier.name}"`,
    targetType: 'Supplier', targetId: supplier.name,
  });

  return successResponse(res, { supplier }, 'Supplier added', 201);
});

// @PUT /api/suppliers/:id  (admin/superadmin)
export const updateSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!supplier) return errorResponse(res, 'Supplier not found', 404);

  logActivity(req, 'Updated supplier', 'product', {
    details: `Updated supplier "${supplier.name}"`,
    targetType: 'Supplier', targetId: supplier.name,
  });

  return successResponse(res, { supplier }, 'Supplier updated');
});

// @DELETE /api/suppliers/:id  (admin/superadmin)
export const deleteSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findById(req.params.id);
  if (!supplier) return errorResponse(res, 'Supplier not found', 404);

  const linkedProducts = await Product.countDocuments({ supplier: req.params.id, isActive: true });
  if (linkedProducts > 0) {
    return errorResponse(res, `Cannot delete — ${linkedProducts} active product(s) are linked to this supplier`, 400);
  }

  await supplier.deleteOne();

  logActivity(req, 'Removed supplier', 'product', {
    details: `Removed supplier "${supplier.name}"`,
    targetType: 'Supplier', targetId: supplier.name,
  });

  return successResponse(res, {}, 'Supplier removed');
});
