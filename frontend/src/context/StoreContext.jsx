import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api.js';
import { orderService, userService, attendanceService, reportService, billingService } from '../services/index.js';
import { wishlistService } from '../services/index.js';
import { products as mockProducts } from '../data/mockData.js';

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  const { user } = useAuth();

  const [products, setProducts]     = useState([]);
  const [orders, setOrders]         = useState([]);
  const [users, setUsers]           = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [wishlist, setWishlist]     = useState([]);
  const [loading, setLoading]       = useState(false);

  // ── PRODUCTS ────────────────────────────────────────────────────────────────
  const fetchProducts = useCallback(async () => {
    try {
      const { data } = await api.get('/products?limit=200');
      setProducts(data.data || data.products || mockProducts);
    } catch {
      setProducts(mockProducts);
    }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // ── ORDERS ───────────────────────────────────────────────────────────────────
  const fetchOrders = useCallback(async () => {
    if (!user) return;
    try {
      if (['admin', 'superadmin', 'employee'].includes(user.role)) {
        const data = await orderService.getAllOrders();
        setOrders(data.data || data.orders || []);
      } else {
        const data = await orderService.getMyOrders();
        setOrders(data.data || data.orders || []);
      }
    } catch {
      setOrders([]);
    }
  }, [user]);

  useEffect(() => { if (user) fetchOrders(); }, [user, fetchOrders]);

  // ── USERS ────────────────────────────────────────────────────────────────────
  const fetchUsers = useCallback(async () => {
    if (!user || !['admin', 'superadmin'].includes(user.role)) return;
    try {
      const data = await userService.getAllUsers();
      setUsers(data.data?.users || data.users || []);
    } catch {
      setUsers([]);
    }
  }, [user]);

  useEffect(() => { if (user) fetchUsers(); }, [user, fetchUsers]);

  // ── ATTENDANCE ───────────────────────────────────────────────────────────────
  const fetchAttendance = useCallback(async () => {
    if (!user) return;
    try {
      if (['admin', 'superadmin'].includes(user.role)) {
        const data = await attendanceService.getAllAttendance();
        setAttendance(data.data?.records || data.records || []);
      } else {
        const data = await attendanceService.getMyAttendance();
        setAttendance(data.data?.records || data.records || []);
      }
    } catch {
      setAttendance([]);
    }
  }, [user]);

  useEffect(() => { if (user) fetchAttendance(); }, [user, fetchAttendance]);

  // ── WISHLIST ─────────────────────────────────────────────────────────────────
  const fetchWishlist = useCallback(async () => {
    if (!user) return;
    try {
      const data = await wishlistService.getWishlist();
      const productIds = (data.wishlist?.products || data.data?.wishlist?.products || []).map(p => p._id || p.id || p);
      setWishlist(productIds);
    } catch {
      setWishlist([]);
    }
  }, [user]);

  useEffect(() => { if (user) fetchWishlist(); }, [user, fetchWishlist]);

  const toggleWishlist = async (productId) => {
    const isIn = wishlist.includes(productId);
    try {
      if (isIn) {
        await wishlistService.removeFromWishlist(productId);
        setWishlist(prev => prev.filter(id => id !== productId));
      } else {
        await wishlistService.addToWishlist(productId);
        setWishlist(prev => [...prev, productId]);
      }
    } catch (err) {
      console.error('Wishlist error:', err);
    }
  };

  // ── PRODUCT CRUD ─────────────────────────────────────────────────────────────
  const addProduct = async (productData) => {
    const { data } = await api.post('/products', productData);
    const product = data.data?.product || data.product;
    setProducts(prev => [product, ...prev]);
    return product;
  };

  const bulkAddProducts = async (productsArray) => {
    const { data } = await api.post('/products/bulk', { products: productsArray });
    const inserted = data.products || data.data?.products || [];
    const count = data.inserted ?? data.data?.inserted ?? inserted.length;
    setProducts(prev => [...inserted, ...prev]);
    return { count, products: inserted };
  };

  const updateProduct = async (id, productData) => {
    const { data } = await api.put(`/products/${id}`, productData);
    const product = data.data?.product || data.product;
    setProducts(prev => prev.map(p => (p._id || p.id) === id ? { ...p, ...product } : p));
    return product;
  };

  const updateProductPrice = async (id, { price, mrp, note }) => {
    const { data } = await api.patch(`/products/${id}/price`, { price, mrp, note });
    const product = data.data?.product || data.product;
    setProducts(prev => prev.map(p => (p._id || p.id) === id ? { ...p, ...product } : p));
    return product;
  };

  const deleteProduct = async (id) => {
    await api.delete(`/products/${id}`);
    setProducts(prev => prev.filter(p => (p._id || p.id) !== id));
  };

  const updateStock = async (id, stock, operation = 'set') => {
    const { data } = await api.patch(`/products/${id}/stock`, { stock, operation });
    const product = data.data?.product || data.product;
    setProducts(prev => prev.map(p => (p._id || p.id) === id ? { ...p, stock: product?.stock ?? stock } : p));
  };

  // ── ORDER CRUD ───────────────────────────────────────────────────────────────
  const placeOrder = async (orderData) => {
    const data = await orderService.placeOrder(orderData);
    const order = data.data?.order || data.order;
    setOrders(prev => [order, ...prev]);
    return order;
  };

  const updateOrderStatus = async (id, status) => {
    await orderService.updateOrderStatus(id, status);
    setOrders(prev => prev.map(o => (o._id || o.id) === id ? { ...o, status } : o));
  };

  // ── USER CRUD ────────────────────────────────────────────────────────────────
  const addUser = async (userData) => {
    const data = await userService.createUser(userData);
    const newUser = data.data?.user || data.user;
    setUsers(prev => [newUser, ...prev]);
    return newUser;
  };

  const updateUser = async (id, userData) => {
    const data = await userService.updateUser(id, userData);
    const updated = data.data?.user || data.user;
    setUsers(prev => prev.map(u => (u._id || u.id) === id ? { ...u, ...updated } : u));
    return updated;
  };

  const deleteUser = async (id) => {
    await userService.deleteUser(id);
    setUsers(prev => prev.filter(u => (u._id || u.id) !== id));
  };

  // ── ATTENDANCE ───────────────────────────────────────────────────────────────
  const markAttendance = async (attendanceData) => {
    const data = await attendanceService.checkIn();
    const record = data.data?.record || data.record;
    setAttendance(prev => [record, ...prev]);
    return record;
  };

  return (
    <StoreContext.Provider value={{
      products, setProducts, fetchProducts,
      orders,   setOrders,   fetchOrders,
      users,    setUsers,    fetchUsers,
      attendance, setAttendance, fetchAttendance,
      wishlist, toggleWishlist, fetchWishlist,
      addProduct, bulkAddProducts, updateProduct, updateProductPrice, deleteProduct, updateStock,
      placeOrder, updateOrderStatus,
      addUser, updateUser, deleteUser,
      markAttendance,
      loading,
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
};
