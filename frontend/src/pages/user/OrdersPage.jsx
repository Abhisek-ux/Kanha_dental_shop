import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronDown, ChevronUp, FileText, RefreshCw, Truck, XCircle, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { orderService, invoiceService, returnService } from '../../services/index.js';
import RequestReturnModal from '../../components/RequestReturnModal.jsx';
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
  processing:       'Processing',
  confirmed:        'Confirmed',
  shipped:          'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered:        'Delivered',
  cancelled:        'Cancelled',
};

const statusSteps = ['processing', 'confirmed', 'shipped', 'out_for_delivery', 'delivered'];

const RETURN_STATUS_META = {
  pending:  { label: 'Return Requested', badge: 'bg-amber-100 text-amber-700' },
  approved: { label: 'Return Approved', badge: 'bg-sky-100 text-sky-700' },
  rejected: { label: 'Return Rejected', badge: 'bg-rose-100 text-rose-700' },
  refunded: { label: 'Refunded', badge: 'bg-teal-100 text-teal-700' },
};

const RETURN_WINDOW_DAYS = 7;

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [expandedId, setExpandedId]   = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [returnModalOrder, setReturnModalOrder] = useState(null);
  const [myReturns, setMyReturns] = useState({}); // orderId -> return request

  useEffect(() => {
    fetchOrders();
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
    try {
      const data = await returnService.getMyReturns();
      const list = data.returns || data.data?.returns || [];
      const map = {};
      list.forEach(r => { map[r.order?._id || r.order] = r; });
      setMyReturns(map);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const data = await orderService.getMyOrders();
      setOrders(data.data?.orders || data.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async (orderId) => {
    setDownloadingId(orderId);
    try {
      await invoiceService.downloadInvoice(orderId);
      toast.success('Invoice downloaded!');
    } catch {
      toast.error('Failed to download invoice');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Cancel this order? This cannot be undone.')) return;
    setCancellingId(orderId);
    try {
      await orderService.cancelOrder(orderId);
      toast.success('Order cancelled');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (orders.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <Package size={64} className="mx-auto text-slate-300 mb-4" />
      <h2 className="text-2xl font-bold text-slate-800 mb-2">No orders yet</h2>
      <p className="text-slate-500 mb-6">Your orders will appear here once you place them</p>
      <Link to="/products" className="btn-primary inline-flex">Start Shopping</Link>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">My Orders ({orders.length})</h1>

      <div className="space-y-4">
        {orders.map(order => {
          const id = order._id || order.id;
          const isExpanded = expandedId === id;
          const currentStep = statusSteps.indexOf(order.status);

          return (
            <div key={id} className="card overflow-hidden">
              {/* Order Header */}
              <div
                className="p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-50 transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : id)}
              >
                <div className="w-10 h-10 bg-sky-50 rounded-xl flex items-center justify-center shrink-0">
                  <Package size={20} className="text-sky-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-bold text-sky-700">
                      {order.orderId || id}
                    </span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColors[order.status] || 'bg-slate-100 text-slate-600'}`}>
                      {statusLabels[order.status] || order.status}
                    </span>
                    {order.deliveryOtpVerified && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-100 text-teal-700">
                        ✓ OTP Verified
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {new Date(order.createdAt || order.date).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })} · {order.items?.length} item(s)
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-bold text-slate-800">₹{order.total?.toLocaleString()}</div>
                  <div className="text-xs text-slate-500">{order.paymentMethod}</div>
                </div>

                <div className="text-slate-400 shrink-0">
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
              </div>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="border-t border-slate-100 p-5 space-y-5">

                  {/* Progress Tracker */}
                  {order.status !== 'cancelled' && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Order Progress</h4>
                      <div className="flex items-start gap-0">
                        {statusSteps.map((step, idx) => {
                          const done = currentStep >= idx;
                          const active = currentStep === idx;
                          const historyEntry = order.statusHistory?.find(h => h.status === step);
                          return (
                            <div key={step} className="flex items-start flex-1 last:flex-none">
                              <div className="flex flex-col items-center">
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                  done ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-400'
                                } ${active ? 'ring-4 ring-sky-100' : ''}`}>
                                  {done ? '✓' : idx + 1}
                                </div>
                                <span className={`text-xs mt-1 whitespace-nowrap ${done ? 'text-sky-600 font-medium' : 'text-slate-400'}`}>
                                  {statusLabels[step]}
                                </span>
                                {historyEntry && (
                                  <span className="text-[10px] text-slate-400 mt-0.5 whitespace-nowrap">
                                    {new Date(historyEntry.changedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                    {' · '}
                                    {new Date(historyEntry.changedAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
                                  </span>
                                )}
                              </div>
                              {idx < statusSteps.length - 1 && (
                                <div className={`flex-1 h-1 mx-1 mt-3 rounded-full ${currentStep > idx ? 'bg-sky-500' : 'bg-slate-200'}`} />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {order.status === 'cancelled' && (
                    <div className="bg-rose-50 border border-rose-200 rounded-xl p-4">
                      <p className="font-semibold text-rose-700 text-sm">Order Cancelled</p>
                      {order.statusHistory?.length > 0 && (
                        <p className="text-rose-600 text-xs mt-1">
                          Cancelled on {new Date(order.statusHistory[order.statusHistory.length - 1].changedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          {' at '}
                          {new Date(order.statusHistory[order.statusHistory.length - 1].changedAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
                        </p>
                      )}
                    </div>
                  )}

                  {/* OTP Delivery Notice */}
                  {order.status === 'out_for_delivery' && (
                    <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 flex items-start gap-3">
                      <Truck size={20} className="text-violet-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-violet-800 text-sm">Your order is out for delivery!</p>
                        <p className="text-violet-600 text-xs mt-1">
                          Check your email for the delivery OTP. Share it with the delivery partner to confirm receipt.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Items */}
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Items</h4>
                    <div className="space-y-2">
                      {order.items?.map((item, i) => (
                        <div key={i} className="flex justify-between items-center text-sm py-2 border-b border-slate-50 last:border-0">
                          <div>
                            <div className="font-medium text-slate-800">{item.name}</div>
                            <div className="text-slate-400 text-xs">{item.brand} · Qty: {item.qty}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-slate-800">₹{item.total?.toLocaleString()}</div>
                            <div className="text-xs text-slate-400">₹{item.price?.toLocaleString()} each</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Price Summary */}
                  <div className="bg-slate-50 rounded-xl p-4 text-sm space-y-2">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span><span>₹{order.subtotal?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>GST (18%)</span><span>₹{order.gst?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Shipping</span><span>{order.shipping === 0 ? 'FREE' : `₹${order.shipping}`}</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-800 border-t border-slate-200 pt-2">
                      <span>Total</span><span className="text-sky-600">₹{order.total?.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Delivery Address */}
                  {order.address && (
                    <div className="text-sm">
                      <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">Delivery Address</h4>
                      <p className="text-slate-700">
                        {[order.address.name, order.address.street, order.address.city, order.address.state, order.address.pin].filter(Boolean).join(', ')}
                      </p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => handleDownloadInvoice(id)}
                      disabled={downloadingId === id}
                      className="btn-outline flex items-center gap-2 text-sm py-2 disabled:opacity-60"
                    >
                      {downloadingId === id
                        ? <RefreshCw size={14} className="animate-spin" />
                        : <FileText size={14} />
                      }
                      Download Invoice
                    </button>

                    {order.status === 'delivered' && (
                      <Link to={`/products`} className="btn-primary text-sm py-2 px-4">
                        Buy Again
                      </Link>
                    )}

                    {order.status === 'delivered' && (() => {
                      const existingReturn = myReturns[id];
                      if (existingReturn) {
                        const meta = RETURN_STATUS_META[existingReturn.status] || RETURN_STATUS_META.pending;
                        return (
                          <span className={`text-xs font-semibold px-3 py-2 rounded-xl ${meta.badge}`}>
                            {meta.label}
                          </span>
                        );
                      }
                      const deliveredAt = order.deliveredAt || order.statusHistory?.find(h => h.status === 'delivered')?.changedAt || order.updatedAt;
                      const daysSince = (Date.now() - new Date(deliveredAt).getTime()) / (1000 * 60 * 60 * 24);
                      if (daysSince > RETURN_WINDOW_DAYS) return null;
                      return (
                        <button
                          onClick={() => setReturnModalOrder(order)}
                          className="flex items-center gap-2 text-sm py-2 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                          <RotateCcw size={14} /> Request Return
                        </button>
                      );
                    })()}

                    {['processing', 'confirmed'].includes(order.status) && (
                      <button
                        onClick={() => handleCancelOrder(id)}
                        disabled={cancellingId === id}
                        className="flex items-center gap-2 text-sm py-2 px-4 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-60"
                      >
                        {cancellingId === id
                          ? <RefreshCw size={14} className="animate-spin" />
                          : <XCircle size={14} />
                        }
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {returnModalOrder && (
        <RequestReturnModal
          order={returnModalOrder}
          onClose={() => setReturnModalOrder(null)}
          onSubmitted={fetchReturns}
        />
      )}
    </div>
  );
}
