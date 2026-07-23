import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/auth.service.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('kanha_user');
    const token  = localStorage.getItem('kanha_token');
    if (stored && token) {
      setUser(JSON.parse(stored));
      // Silently verify token is still valid
      authService.getMe()
        .then(res => { setUser(res.user); localStorage.setItem('kanha_user', JSON.stringify(res.user)); })
        .catch(() => { authService.logout(); setUser(null); });
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await authService.login(email, password);
      if (res.requires2FA) {
        return { success: false, requires2FA: true, userId: res.userId };
      }
      setUser(res.user);
      return { success: true, user: res.user };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Login failed' };
    }
  };

  const verifyTwoFactor = async (userId, otp) => {
    try {
      const res = await authService.verifyTwoFactor(userId, otp);
      setUser(res.user);
      return { success: true, user: res.user };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Verification failed' };
    }
  };

  const register = async (userData) => {
    try {
      const res = await authService.register(userData);
      setUser(res.user);
      return { success: true, user: res.user };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Registration failed' };
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateUser = (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem('kanha_user', JSON.stringify(updated));
  };

  const isAdmin      = () => ['admin', 'superadmin'].includes(user?.role);
  const isSuperAdmin = () => user?.role === 'superadmin';
  const isEmployee   = () => ['admin', 'superadmin', 'employee'].includes(user?.role);
  const isLoggedIn   = () => !!user;

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, loading, updateUser, verifyTwoFactor, isAdmin, isSuperAdmin, isEmployee, isLoggedIn }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
