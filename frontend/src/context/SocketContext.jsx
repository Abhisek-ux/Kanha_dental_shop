import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (!user) {
      // Disconnect socket if user logs out
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setConnected(false);
      }
      return;
    }

    // Connect to Socket.io server
    const token = localStorage.getItem('kanha_token');
    if (!token) return;

    const newSocket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000', {
      auth: { token },
    });

    newSocket.on('connect', () => {
      console.log('✅ Socket connected');
      setConnected(true);

      // Join admin room if admin/superadmin
      if (['admin', 'superadmin'].includes(user.role)) {
        newSocket.emit('join-admin', user.role);
      }
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
      setConnected(false);
    });

    // Listen for order placed notification
    newSocket.on('order:placed', (data) => {
      const notification = {
        id: Date.now(),
        type: 'success',
        title: 'Order Placed',
        message: `Your order ${data.orderId} has been placed successfully!`,
        timestamp: new Date(),
      };
      setNotifications(prev => [notification, ...prev]);
      toast.success(notification.message);
    });

    // Listen for order status updates
    newSocket.on('order:status-updated', (data) => {
      const notification = {
        id: Date.now(),
        type: 'info',
        title: 'Order Update',
        message: `Order ${data.orderId} is now ${data.newStatus}`,
        timestamp: new Date(),
      };
      setNotifications(prev => [notification, ...prev]);
      toast(`Order ${data.newStatus}`, { icon: '📦' });
    });

    // Admin notifications - new order
    newSocket.on('order:new', (data) => {
      if (['admin', 'superadmin'].includes(user.role)) {
        const notification = {
          id: Date.now(),
          type: 'warning',
          title: 'New Order',
          message: `New order from ${data.customerName} - ₹${data.total}`,
          timestamp: new Date(),
        };
        setNotifications(prev => [notification, ...prev]);
        toast.success(`New order: ${data.orderId}`);
      }
    });

    // Low stock alert
    newSocket.on('stock:low', (data) => {
      if (['admin', 'superadmin'].includes(user.role)) {
        const notification = {
          id: Date.now(),
          type: 'warning',
          title: 'Low Stock Alert',
          message: `${data.productName} is low on stock (${data.currentStock} left)`,
          timestamp: new Date(),
        };
        setNotifications(prev => [notification, ...prev]);
        toast.error(notification.message);
      }
    });

    // Order out for delivery (customer-facing)
    newSocket.on('order:out-for-delivery', (data) => {
      const notification = {
        id: Date.now(),
        type: 'info',
        title: 'Out for Delivery',
        message: data.message || `Order ${data.orderId} is out for delivery!`,
        timestamp: new Date(),
      };
      setNotifications(prev => [notification, ...prev]);
      toast(notification.message, { icon: '🚚' });
    });

    // Order delivered (customer-facing)
    newSocket.on('order:delivered', (data) => {
      const notification = {
        id: Date.now(),
        type: 'success',
        title: 'Order Delivered',
        message: data.message || `Order ${data.orderId} has been delivered!`,
        timestamp: new Date(),
      };
      setNotifications(prev => [notification, ...prev]);
      toast.success(notification.message);
    });

    // Order cancelled (admin-facing)
    newSocket.on('order:cancelled', (data) => {
      if (['admin', 'superadmin'].includes(user.role)) {
        const notification = {
          id: Date.now(),
          type: 'warning',
          title: 'Order Cancelled',
          message: `Order ${data.orderId} was cancelled${data.cancelledBy ? ` by ${data.cancelledBy}` : ''}`,
          timestamp: new Date(),
        };
        setNotifications(prev => [notification, ...prev]);
        toast(notification.message, { icon: '❌' });
      }
    });

    // Delivery OTP confirmed (admin-facing)
    newSocket.on('order:delivery-confirmed', (data) => {
      if (['admin', 'superadmin'].includes(user.role)) {
        const notification = {
          id: Date.now(),
          type: 'success',
          title: 'Delivery Confirmed',
          message: `Order ${data.orderId} delivery confirmed via OTP`,
          timestamp: new Date(),
        };
        setNotifications(prev => [notification, ...prev]);
        toast.success(notification.message);
      }
    });

    // Return request submitted (admin-facing)
    newSocket.on('return:requested', (data) => {
      if (['admin', 'superadmin'].includes(user.role)) {
        const notification = {
          id: Date.now(),
          type: 'info',
          title: 'Return Requested',
          message: `${data.customerName} requested a return for order ${data.orderId}`,
          timestamp: new Date(),
        };
        setNotifications(prev => [notification, ...prev]);
        toast(notification.message, { icon: '↩️' });
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  const clearNotifications = () => setNotifications([]);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        notifications,
        clearNotifications,
        removeNotification,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};
