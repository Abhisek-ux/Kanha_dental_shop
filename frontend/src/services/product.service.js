import api from './api.js';

export const productService = {
  // Public
  getProducts: async (params = {}) => {
    const { data } = await api.get('/products', { params });
    return data;
  },

  getProduct: async (id) => {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },

  // Admin
  getAllProducts: async (params = {}) => {
    const { data } = await api.get('/products/admin/all', { params });
    return data;
  },

  createProduct: async (productData) => {
    const { data } = await api.post('/products', productData);
    return data;
  },

  bulkCreateProducts: async (products) => {
    const { data } = await api.post('/products/bulk', { products });
    return data;
  },

  updateProduct: async (id, updates) => {
    const { data } = await api.put(`/products/${id}`, updates);
    return data;
  },

  updatePrice: async (id, priceData) => {
    const { data } = await api.patch(`/products/${id}/price`, priceData);
    return data;
  },

  updateStock: async (id, stock, operation = 'set') => {
    const { data } = await api.patch(`/products/${id}/stock`, { stock, operation });
    return data;
  },

  deleteProduct: async (id) => {
    const { data } = await api.delete(`/products/${id}`);
    return data;
  },

  getPriceHistory: async (id) => {
    const { data } = await api.get(`/products/${id}/price-history`);
    return data;
  },

  getCategoryStats: async () => {
    const { data } = await api.get('/products/admin/category-stats');
    return data;
  },

  updateBulkPricing: async (id, tiers) => {
    const { data } = await api.put(`/products/${id}/bulk-pricing`, { tiers });
    return data;
  },

  calculatePrice: async (id, qty) => {
    const { data } = await api.get(`/products/${id}/calculate-price`, { params: { qty } });
    return data;
  },

  getFrequentlyBoughtTogether: async (id, limit = 4) => {
    const { data } = await api.get(`/products/${id}/frequently-bought-together`, { params: { limit } });
    return data;
  },

  getSearchSuggestions: async (q) => {
    const { data } = await api.get('/products/search-suggestions', { params: { q } });
    return data;
  },
};
