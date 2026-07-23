import { createContext, useContext, useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import api from '../services/api.js';

const CartContext = createContext(null);

const getProductIdentifier = (product) => {
  return product?._id || product?.id || product?.productId || product?.slug || `${product?.name || 'item'}-${product?.price || ''}`;
};

const normalizeCartItem = (product, qty = 1) => {
  const productId = getProductIdentifier(product);
  return {
    ...product,
    _id: product?._id || productId,
    id: productId,
    qty,
  };
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState(() => {
    try {
      const storedCart = JSON.parse(localStorage.getItem('kanha_cart')) || [];
      return Array.isArray(storedCart) ? storedCart.map(item => normalizeCartItem(item, item.qty || 1)) : [];
    } catch { return []; }
  });
  const [coupon, setCoupon] = useState(null); // { code, discount }
  const syncTimeout = useRef(null);
  const hasRestoredForUser = useRef(null);

  useEffect(() => {
    localStorage.setItem('kanha_cart', JSON.stringify(cart));
  }, [cart]);

  // On login: if the local cart is empty, restore whatever was saved server-side
  // (e.g. from a previous session or another device). Runs once per login.
  useEffect(() => {
    if (!user || hasRestoredForUser.current === user._id) return;
    hasRestoredForUser.current = user._id;
    if (cart.length > 0) return; // local cart takes priority if it already has items

    api.get('/cart').then(({ data }) => {
      const serverCart = data.cart || data.data?.cart;
      const items = serverCart?.items || [];
      if (items.length > 0) {
        setCart(items.map(i => normalizeCartItem(i.product, i.qty)));
      }
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Debounced sync of cart contents to the server for logged-in users —
  // this is what makes abandoned-cart reminder emails possible, since carts
  // are otherwise only ever stored in localStorage.
  useEffect(() => {
    if (!user) return;
    if (syncTimeout.current) clearTimeout(syncTimeout.current);
    syncTimeout.current = setTimeout(() => {
      api.put('/cart', { items: cart.map(i => ({ product: i._id || i.id, qty: i.qty })) }).catch(() => {});
    }, 1500);
    return () => clearTimeout(syncTimeout.current);
  }, [cart, user]);

  const addToCart = (product, qty = 1) => {
    const productId = getProductIdentifier(product);

    setCart(prev => {
      const existingItem = prev.find(i => getProductIdentifier(i) === productId);
      if (existingItem) {
        toast.success('Quantity updated!');
        return prev.map(i => getProductIdentifier(i) === productId ? { ...i, qty: i.qty + qty, id: productId, _id: i._id || productId } : i);
      }

      toast.success(`${product.name} added to cart!`);
      return [...prev, normalizeCartItem(product, qty)];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => getProductIdentifier(i) !== id));
    toast.success('Removed from cart');
  };

  const updateQty = (id, qty) => {
    if (qty < 1) return removeFromCart(id);
    setCart(prev => prev.map(i => getProductIdentifier(i) === id ? { ...i, qty, id: getProductIdentifier(i), _id: i._id || getProductIdentifier(i) } : i));
  };

  const clearCart = () => {
    setCart([]);
    setCoupon(null);
    if (user) api.delete('/cart').catch(() => {});
  };

  // Helper: calculate price based on bulk pricing tiers
  const calculateItemPrice = (item) => {
    if (!item.bulkPricing || item.bulkPricing.length === 0) {
      return item.price * item.qty;
    }
    const sorted = [...item.bulkPricing].sort((a, b) => a.minQty - b.minQty);
    let matchedTier = null;
    for (const tier of sorted) {
      if (item.qty >= tier.minQty && (!tier.maxQty || item.qty <= tier.maxQty)) {
        matchedTier = tier;
      }
    }
    const unitPrice = matchedTier ? matchedTier.price : item.price;
    return unitPrice * item.qty;
  };

  const total = cart.reduce((sum, i) => sum + calculateItemPrice(i), 0);
  const count = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQty, clearCart, total, count, coupon, setCoupon }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};
