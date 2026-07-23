import api from './api.js';

// ── ORDER SERVICE ──────────────────────────────────────────────────────────────
export const orderService = {
  placeOrder: async (orderData) => {
    const { data } = await api.post('/orders', orderData);
    return data;
  },
  getMyOrders: async () => {
    const { data } = await api.get('/orders/my');
    return data;
  },
  getAllOrders: async (params = {}) => {
    const { data } = await api.get('/orders', { params });
    return data;
  },
  getOrder: async (id) => {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  },
  updateOrderStatus: async (id, status) => {
    const { data } = await api.patch(`/orders/${id}/status`, { status });
    return data;
  },
  cancelOrder: async (id) => {
    const { data } = await api.patch(`/orders/${id}/cancel`);
    return data;
  },
  deleteOrder: async (id) => {
    const { data } = await api.delete(`/orders/${id}`);
    return data;
  },
};

// ── COUPON SERVICE ─────────────────────────────────────────────────────────────
export const couponService = {
  validate: async (code, orderValue) => {
    const { data } = await api.post('/coupons/validate', { code, orderValue });
    return data;
  },
  getAllCoupons: async () => {
    const { data } = await api.get('/coupons');
    return data;
  },
  createCoupon: async (couponData) => {
    const { data } = await api.post('/coupons', couponData);
    return data;
  },
  updateCoupon: async (id, updates) => {
    const { data } = await api.put(`/coupons/${id}`, updates);
    return data;
  },
  deleteCoupon: async (id) => {
    const { data } = await api.delete(`/coupons/${id}`);
    return data;
  },
};

// ── NEWSLETTER SERVICE ─────────────────────────────────────────────────────────
export const newsletterService = {
  subscribe: async (email) => {
    const { data } = await api.post('/newsletter/subscribe', { email });
    return data;
  },
  getSubscribers: async () => {
    const { data } = await api.get('/newsletter');
    return data;
  },
};

// ── ATTENDANCE SERVICE ─────────────────────────────────────────────────────────
export const attendanceService = {
  checkIn: async () => {
    const { data } = await api.post('/attendance/check-in');
    return data;
  },
  checkOut: async () => {
    const { data } = await api.post('/attendance/check-out');
    return data;
  },
  getMyAttendance: async (params = {}) => {
    const { data } = await api.get('/attendance/my', { params });
    return data;
  },
  getAllAttendance: async (params = {}) => {
    const { data } = await api.get('/attendance', { params });
    return data;
  },
  markAttendance: async (attendanceData) => {
    const { data } = await api.post('/attendance/mark', attendanceData);
    return data;
  },
  getUserSummary: async (userId, params = {}) => {
    const { data } = await api.get(`/attendance/summary/${userId}`, { params });
    return data;
  },
};

// ── REPORT SERVICE ─────────────────────────────────────────────────────────────
export const reportService = {
  getSummary: async (period = 'monthly') => {
    const { data } = await api.get('/reports/summary', { params: { period } });
    return data;
  },
  getChartData: async (period = 'monthly') => {
    const { data } = await api.get('/reports/chart', { params: { period } });
    return data;
  },
  getTopProducts: async (limit = 10) => {
    const { data } = await api.get('/reports/top-products', { params: { limit } });
    return data;
  },
  getCategoryRevenue: async () => {
    const { data } = await api.get('/reports/category-revenue');
    return data;
  },
};

// ── USER SERVICE ───────────────────────────────────────────────────────────────
export const userService = {
  getAllUsers: async (params = {}) => {
    const { data } = await api.get('/users', { params });
    return data;
  },
  getEmployees: async () => {
    const { data } = await api.get('/users/employees');
    return data;
  },
  getUser: async (id) => {
    const { data } = await api.get(`/users/${id}`);
    return data;
  },
  createUser: async (userData) => {
    const { data } = await api.post('/users', userData);
    return data;
  },
  updateUser: async (id, updates) => {
    const { data } = await api.put(`/users/${id}`, updates);
    return data;
  },
  updateRole: async (id, role) => {
    const { data } = await api.patch(`/users/${id}/role`, { role });
    return data;
  },
  updateUserRole: async (id, role) => {
    const { data } = await api.patch(`/users/${id}/role`, { role });
    return data;
  },
  toggleActive: async (id) => {
    const { data } = await api.patch(`/users/${id}/toggle-active`);
    return data;
  },
  deleteUser: async (id) => {
    const { data } = await api.delete(`/users/${id}`);
    return data;
  },
};

// ── BILLING SERVICE ────────────────────────────────────────────────────────────
export const billingService = {
  createBill: async (billData) => {
    const { data } = await api.post('/billing', billData);
    return data;
  },
  getTodayBills: async () => {
    const { data } = await api.get('/billing/today');
    return data;
  },
  getBill: async (id) => {
    const { data } = await api.get(`/billing/${id}`);
    return data;
  },
};

// ── REVIEW SERVICE ─────────────────────────────────────────────────────────────
export const reviewService = {
  createReview: async (reviewData) => {
    const { data } = await api.post('/reviews', reviewData);
    return data;
  },
  getProductReviews: async (productId, params = {}) => {
    const { data } = await api.get(`/reviews/product/${productId}`, { params });
    return data;
  },
  getMyReviews: async () => {
    const { data } = await api.get('/reviews/my');
    return data;
  },
  updateReview: async (id, reviewData) => {
    const { data } = await api.put(`/reviews/${id}`, reviewData);
    return data;
  },
  deleteReview: async (id) => {
    const { data } = await api.delete(`/reviews/${id}`);
    return data;
  },
};

// ── WISHLIST SERVICE ──────────────────────────────────────────────────────────
export const wishlistService = {
  getWishlist: async () => {
    const { data } = await api.get('/wishlist');
    return data;
  },
  addToWishlist: async (productId) => {
    const { data } = await api.post(`/wishlist/${productId}`);
    return data;
  },
  removeFromWishlist: async (productId) => {
    const { data } = await api.delete(`/wishlist/${productId}`);
    return data;
  },
  clearWishlist: async () => {
    const { data } = await api.delete('/wishlist');
    return data;
  },
};

// ── UPLOAD SERVICE ─────────────────────────────────────────────────────────────
export const uploadService = {
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  deleteImage: async (publicId) => {
    const { data } = await api.delete(`/upload/image/${publicId}`);
    return data;
  },
};

// ── PAYMENT SERVICE ────────────────────────────────────────────────────────────
export const paymentService = {
  createOrder: async (amount, orderId) => {
    const { data } = await api.post('/payment/create-order', { amount, orderId });
    return data;
  },
  verifyPayment: async (paymentData) => {
    const { data } = await api.post('/payment/verify', paymentData);
    return data;
  },
};

// ── INVOICE SERVICE ────────────────────────────────────────────────────────────
export const invoiceService = {
  downloadInvoice: async (orderId) => {
    const response = await api.get(`/orders/${orderId}/invoice`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoice-${orderId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

// ── ACTIVITY LOG SERVICE ────────────────────────────────────────────────────────
export const activityLogService = {
  getLogs: async (params = {}) => {
    const { data } = await api.get('/activity-logs', { params });
    return data;
  },
  getSummary: async () => {
    const { data } = await api.get('/activity-logs/summary');
    return data;
  },
};

// ── ADDRESS SERVICE ─────────────────────────────────────────────────────────────
export const addressService = {
  getAddresses: async () => {
    const { data } = await api.get('/addresses');
    return data;
  },
  addAddress: async (addressData) => {
    const { data } = await api.post('/addresses', addressData);
    return data;
  },
  updateAddress: async (id, updates) => {
    const { data } = await api.put(`/addresses/${id}`, updates);
    return data;
  },
  deleteAddress: async (id) => {
    const { data } = await api.delete(`/addresses/${id}`);
    return data;
  },
  setDefault: async (id) => {
    const { data } = await api.patch(`/addresses/${id}/default`);
    return data;
  },
};

// ── CSV EXPORT HELPER ────────────────────────────────────────────────────────────
const downloadBlob = (blobData, filename) => {
  const url = window.URL.createObjectURL(new Blob([blobData]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const exportService = {
  exportOrders: async (filters = {}) => {
    const response = await api.get('/orders/export', { params: filters, responseType: 'blob' });
    downloadBlob(response.data, `orders-export-${Date.now()}.csv`);
  },
  exportInventory: async () => {
    const response = await api.get('/products/admin/export', { responseType: 'blob' });
    downloadBlob(response.data, `inventory-export-${Date.now()}.csv`);
  },
};

// ── RETURN/REFUND SERVICE ────────────────────────────────────────────────────────
export const returnService = {
  createReturnRequest: async (payload) => {
    const { data } = await api.post('/returns', payload);
    return data;
  },
  getMyReturns: async () => {
    const { data } = await api.get('/returns/my');
    return data;
  },
  getAllReturns: async (status) => {
    const { data } = await api.get('/returns', { params: status ? { status } : {} });
    return data;
  },
  updateReturnStatus: async (id, payload) => {
    const { data } = await api.patch(`/returns/${id}/status`, payload);
    return data;
  },
};

// ── SUPPLIER SERVICE ─────────────────────────────────────────────────────────────
export const supplierService = {
  getSuppliers: async () => {
    const { data } = await api.get('/suppliers');
    return data;
  },
  getSupplier: async (id) => {
    const { data } = await api.get(`/suppliers/${id}`);
    return data;
  },
  createSupplier: async (payload) => {
    const { data } = await api.post('/suppliers', payload);
    return data;
  },
  updateSupplier: async (id, payload) => {
    const { data } = await api.put(`/suppliers/${id}`, payload);
    return data;
  },
  deleteSupplier: async (id) => {
    const { data } = await api.delete(`/suppliers/${id}`);
    return data;
  },
};

// ── PURCHASE ORDER SERVICE ────────────────────────────────────────────────────────
export const purchaseOrderService = {
  getAll: async (status) => {
    const { data } = await api.get('/purchase-orders', { params: status ? { status } : {} });
    return data;
  },
  getOne: async (id) => {
    const { data } = await api.get(`/purchase-orders/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/purchase-orders', payload);
    return data;
  },
  updateStatus: async (id, status) => {
    const { data } = await api.patch(`/purchase-orders/${id}/status`, { status });
    return data;
  },
  receiveStock: async (id, receipts) => {
    const { data } = await api.post(`/purchase-orders/${id}/receive`, { receipts });
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/purchase-orders/${id}`);
    return data;
  },
};
