import api from './api.js';

export const authService = {
  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.token) {
      localStorage.setItem('kanha_token', data.token);
      localStorage.setItem('kanha_user', JSON.stringify(data.user));
    }
    return data;
  },

  register: async (userData) => {
    const { data } = await api.post('/auth/register', userData);
    if (data.token) {
      localStorage.setItem('kanha_token', data.token);
      localStorage.setItem('kanha_user', JSON.stringify(data.user));
    }
    return data;
  },

  logout: () => {
    localStorage.removeItem('kanha_token');
    localStorage.removeItem('kanha_user');
    localStorage.removeItem('kanha_cart');
  },

  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  },

  updateProfile: async (updates) => {
    const { data } = await api.put('/auth/update-profile', updates);
    return data;
  },

  changePassword: async ({ currentPassword, newPassword }) => {
    const { data } = await api.put('/auth/change-password', { currentPassword, newPassword });
    return data;
  },

  createAdmin: async (adminData) => {
    const { data } = await api.post('/auth/create-admin', adminData);
    return data;
  },

  forgotPassword: async (email) => {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },

  resetPassword: async (token, password) => {
    const { data } = await api.post(`/auth/reset-password/${token}`, { password });
    if (data.token) {
      localStorage.setItem('kanha_token', data.token);
      localStorage.setItem('kanha_user', JSON.stringify(data.user));
    }
    return data;
  },

  verifyTwoFactor: async (userId, otp) => {
    const { data } = await api.post('/auth/verify-2fa', { userId, otp });
    if (data.token) {
      localStorage.setItem('kanha_token', data.token);
      localStorage.setItem('kanha_user', JSON.stringify(data.user));
    }
    return data;
  },

  toggleTwoFactor: async () => {
    const { data } = await api.patch('/auth/toggle-2fa');
    return data;
  },
};
