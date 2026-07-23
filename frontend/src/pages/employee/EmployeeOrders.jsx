import { useState, useEffect } from 'react';
import { Package, Truck, Eye, X, ChevronDown } from 'lucide-react';
import { orderService } from '../../services/index.js';
import DeliveryOTPModal from '../../components/admin/DeliveryOTPModal.jsx';
import toast from 'react-hot-toast';

const statusColors = {
  processing:       'bg-amber-100 text-amber-700',
  confirmed:        'bg-sky-100 text-sky-700',
  shipped:          'bg-blue-100 text-blue-700',
  out_for_delivery: 'bg-violet-100 text-violet-700',
  delivered:        'bg-teal-100 text-teal-700',
  cancelled:        'bg-rose-100 text-rose-700',
};

const statusLabels = {
  processing: 'Processing', confirmed: 'Confirmed', shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled',
};

export default function EmployeeOrders() {
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [viewOrder, setViewOrder] = useState(null);
  const [otpOrder, setOtpOrder]   = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const data = await orderService.getAllOrders();
      setOrders(data.data || data.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await orderService.updateOrderStatus(id, status);
      setOrders(prev => prev.map(o => (o._id || o.id) === id ? { ...o, status } : o));
      toast.success(`Status: ${statusLabels[status]}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const filtered = orders.filter(o => !statusFilter || o.status === statusFilter);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Orders</h2>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="input-field py-2 text-sm w-48"
        >
          <option value="">All Status</option>
          {Object.entries(statusLabels).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>

      {/* Orders */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="card p-12 text-center text-slate-400">
            <Package size={48} className="mx-auto mb-4 opacity-50" />
            <p>No orders found</p>
          </div>
        ) : filtered.map(order => {
          const id = order._id || order.id;
          const canOTP = order.status === 'shipped' || order.status === 'out_for_delivery';

          return (
            <div key={id} className="card p-4">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-mono text-sm font-bold text-sky-700">{order.orderId || id}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColors[order.status]}`}>
                      {statusLabels[order.status]}
                    </span>
                    {order.deliveryOtpVerified && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-100 text-teal-700">✓ OTP Verified</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">
                    {order.customerName || 'Online Order'} · {order.items?.length} items · ₹{order.total?.toLocaleString()}
                  </div>
                </div>

                <div className="flex gap-2">
                  {/* Status dropdown */}
                  <select
                    value={order.status}
                    onChange={e => handleStatusChange(id, e.target.value)}
                    className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white"
                  >
                    {Object.entries(statusLabels).map(([v, l]) => (
                      <option key={v} value={v}>{l}</option>
                    ))}
                  </select>

                  {/* OTP Delivery Button */}
                  {canOTP && (
                    <button
                      onClick={() => setOtpOrder(order)}
                      title="Confirm Delivery via OTP"
                      className="p-2 bg-violet-100 text-violet-700 hover:bg-violet-200 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium"
                    >
                      <Truck size={14} /> OTP Delivery
                    </button>
                  )}

                  {/* View */}
                  <button
                    onClick={() => setViewOrder(order)}
                    className="p-2 hover:bg-slate-100 text-slate-600 rounded-lg transition-colors"
                  >
                    <Eye size={15} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* View Modal */}
      {viewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 sticky top-0 bg-white">
              <h3 className="font-bold text-slate-800">Order {viewOrder.orderId}</h3>
              <button onClick={() => setViewOrder(null)} className="p-2 hover:bg-slate-100 rounded-xl">
                <X size={18} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-slate-500">Customer:</span> <span className="font-medium">{viewOrder.customerName || '—'}</span></div>
                <div><span className="text-slate-500">Phone:</span> <span className="font-medium">{viewOrder.customerPhone || '—'}</span></div>
                <div><span className="text-slate-500">Payment:</span> <span className="font-medium">{viewOrder.paymentMethod}</span></div>
                <div><span className="text-slate-500">Total:</span> <span className="font-bold text-sky-600">₹{viewOrder.total?.toLocaleString()}</span></div>
              </div>
              <div className="space-y-2">
                {viewOrder.items?.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm py-2 border-b border-slate-50">
                    <span className="text-slate-700">{item.name} × {item.qty}</span>
                    <span className="font-medium">₹{item.total?.toLocaleString()}</span>
                  </div>
                ))}
              </div>
              {(viewOrder.status === 'shipped' || viewOrder.status === 'out_for_delivery') && (
                <button
                  onClick={() => { setViewOrder(null); setOtpOrder(viewOrder); }}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <Truck size={16} /> Confirm Delivery via OTP
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* OTP Modal */}
      {otpOrder && (
        <DeliveryOTPModal
          order={otpOrder}
          onClose={() => setOtpOrder(null)}
          onDelivered={() => {
            fetchOrders();
            setOtpOrder(null);
          }}
        />
      )}
    </div>
  );
}
