import { useState, useEffect } from 'react';
import { Search, Eye, Truck, FileText, ChevronDown, X, RefreshCw, Trash2, Download } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import DeliveryOTPModal from '../../components/admin/DeliveryOTPModal.jsx';
import { invoiceService, orderService, exportService } from '../../services/index.js';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

const STATUS_OPTS = ['processing', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];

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

export default function AdminOrders() {
  const { orders, updateOrderStatus, fetchOrders } = useStore();
  const { user } = useAuth();
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewOrder, setViewOrder]     = useState(null);
  const [otpOrder, setOtpOrder]       = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (typeof fetchOrders === 'function') fetchOrders();
  }, []);

  const filtered = orders
    .filter(o =>
      (o.orderId || o.id || '').toLowerCase().includes(search.toLowerCase()) &&
      (!statusFilter || o.status === statusFilter)
    )
    .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));

  const handleStatusChange = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      toast.success(`Status updated to ${statusLabels[status] || status}`);
      if (viewOrder?._id === id || viewOrder?.id === id) {
        setViewOrder(prev => ({ ...prev, status }));
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDownloadInvoice = async (order) => {
    const id = order._id || order.id;
    setDownloadingId(id);
    try {
      await invoiceService.downloadInvoice(id);
      toast.success('Invoice downloaded!');
    } catch {
      toast.error('Failed to download invoice');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleOtpDelivered = (updatedOrder) => {
    if (typeof fetchOrders === 'function') fetchOrders();
  };

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    setDeleting(true);
    try {
      await orderService.deleteOrder(orderToDelete._id || orderToDelete.id);
      toast.success('Order deleted permanently');
      setOrderToDelete(null);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete order');
    } finally {
      setDeleting(false);
    }
  };

  const canSendOTP = (order) =>
    order.status === 'shipped' || order.status === 'out_for_delivery';

  const [exporting, setExporting] = useState(false);
  const handleExport = async () => {
    setExporting(true);
    try {
      await exportService.exportOrders(statusFilter ? { status: statusFilter } : {});
      toast.success('Orders exported');
    } catch (err) {
      toast.error('Export failed');
    } finally {
      setExporting(false);
    }
  };

  const statusCount = STATUS_OPTS.reduce(
    (acc, s) => ({ ...acc, [s]: orders.filter(o => o.status === s).length }), {}
  );

  return (
    <div className="space-y-4">
      {/* Status pills */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setStatusFilter('')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${!statusFilter ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-400'}`}>
          All ({orders.length})
        </button>
        {STATUS_OPTS.map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${statusFilter === s ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-400'}`}>
            {statusLabels[s]} ({statusCount[s] || 0})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="card p-4 flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input-field pl-9" placeholder="Search by order ID…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {search && (
          <button onClick={() => setSearch('')} className="btn-outline py-2">
            <X size={16} />
          </button>
        )}
        <button onClick={handleExport} disabled={exporting} className="btn-outline py-2 px-3 flex items-center gap-1.5 text-sm disabled:opacity-60 shrink-0">
          <Download size={14} className={exporting ? 'animate-pulse' : ''} /> Export CSV
        </button>
      </div>

      {/* Orders Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {['Order ID', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date', 'Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400">No orders found</td></tr>
              ) : (
                filtered.map(order => {
                  const id = order._id || order.id;
                  return (
                    <tr key={id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-sky-700 font-bold">
                        {order.orderId || id}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="font-medium text-slate-800">{order.customerName || 'Online Order'}</div>
                        <div className="text-slate-400 text-xs">{order.customerPhone || ''}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {order.items?.length || 0} item(s)
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-slate-800">
                        ₹{order.total?.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {order.paymentMethod}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.status}
                          onChange={e => handleStatusChange(id, e.target.value)}
                          className={`text-xs font-semibold px-2 py-1 rounded-full border-0 cursor-pointer ${statusColors[order.status] || 'bg-slate-100 text-slate-700'}`}
                        >
                          {STATUS_OPTS.map(s => (
                            <option key={s} value={s}>{statusLabels[s]}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(order.createdAt || order.date).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          {/* View */}
                          <button
                            onClick={() => setViewOrder(order)}
                            title="View Order"
                            className="p-1.5 hover:bg-sky-50 text-sky-600 rounded-lg transition-colors"
                          >
                            <Eye size={15} />
                          </button>

                          {/* OTP Delivery */}
                          {canSendOTP(order) && (
                            <button
                              onClick={() => setOtpOrder(order)}
                              title="Confirm Delivery via OTP"
                              className="p-1.5 hover:bg-violet-50 text-violet-600 rounded-lg transition-colors"
                            >
                              <Truck size={15} />
                            </button>
                          )}

                          {/* Invoice Download */}
                          <button
                            onClick={() => handleDownloadInvoice(order)}
                            disabled={downloadingId === id}
                            title="Download Invoice"
                            className="p-1.5 hover:bg-teal-50 text-teal-600 rounded-lg transition-colors disabled:opacity-50"
                          >
                            {downloadingId === id
                              ? <RefreshCw size={15} className="animate-spin" />
                              : <FileText size={15} />
                            }
                          </button>

                          {/* Delete (superadmin only) */}
                          {user?.role === 'superadmin' && (
                            <button
                              onClick={() => setOrderToDelete(order)}
                              title="Delete Order Permanently"
                              className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg transition-colors"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {viewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Order Details</h2>
                <p className="text-sm text-sky-600 font-mono">{viewOrder.orderId || viewOrder.id}</p>
              </div>
              <button onClick={() => setViewOrder(null)} className="p-2 hover:bg-slate-100 rounded-xl">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Status + OTP Section */}
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[viewOrder.status]}`}>
                  {statusLabels[viewOrder.status] || viewOrder.status}
                </span>
                {viewOrder.deliveryOtpVerified && (
                  <span className="px-3 py-1 rounded-full text-sm font-semibold bg-teal-100 text-teal-700">
                    ✓ OTP Verified Delivery
                  </span>
                )}
                {canSendOTP(viewOrder) && (
                  <button
                    onClick={() => { setViewOrder(null); setOtpOrder(viewOrder); }}
                    className="btn-primary text-sm py-1.5 px-4 flex items-center gap-2"
                  >
                    <Truck size={14} /> Confirm Delivery (OTP)
                  </button>
                )}
                <button
                  onClick={() => handleDownloadInvoice(viewOrder)}
                  className="btn-outline text-sm py-1.5 px-4 flex items-center gap-2"
                >
                  <FileText size={14} /> Invoice PDF
                </button>
              </div>

              {/* Customer Info */}
              <div className="bg-slate-50 rounded-xl p-4">
                <h3 className="font-semibold text-slate-700 mb-3">Customer Info</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-slate-500">Name:</span> <span className="font-medium">{viewOrder.customerName || viewOrder.user?.name || '—'}</span></div>
                  <div><span className="text-slate-500">Phone:</span> <span className="font-medium">{viewOrder.customerPhone || '—'}</span></div>
                  <div><span className="text-slate-500">Payment:</span> <span className="font-medium">{viewOrder.paymentMethod}</span></div>
                  <div><span className="text-slate-500">Date:</span> <span className="font-medium">{new Date(viewOrder.createdAt || viewOrder.date).toLocaleDateString('en-IN')}</span></div>
                  {viewOrder.deliveredAt && (
                    <div className="col-span-2"><span className="text-slate-500">Delivered At:</span> <span className="font-medium text-teal-600">{new Date(viewOrder.deliveredAt).toLocaleString('en-IN')}</span></div>
                  )}
                </div>
              </div>

              {/* Address */}
              {viewOrder.address && (
                <div className="bg-slate-50 rounded-xl p-4">
                  <h3 className="font-semibold text-slate-700 mb-2">Delivery Address</h3>
                  <p className="text-sm text-slate-600">
                    {[viewOrder.address.street, viewOrder.address.city, viewOrder.address.state, viewOrder.address.pin].filter(Boolean).join(', ')}
                  </p>
                </div>
              )}

              {/* Items */}
              <div className="bg-slate-50 rounded-xl p-4">
                <h3 className="font-semibold text-slate-700 mb-3">Items ({viewOrder.items?.length})</h3>
                <div className="space-y-2">
                  {viewOrder.items?.map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-sm py-2 border-b border-slate-100 last:border-0">
                      <div>
                        <div className="font-medium text-slate-800">{item.name}</div>
                        <div className="text-slate-400 text-xs">Qty: {item.qty} × ₹{item.price?.toLocaleString()}</div>
                      </div>
                      <div className="font-bold text-slate-800">₹{item.total?.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="bg-slate-50 rounded-xl p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span>₹{viewOrder.subtotal?.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">GST (18%)</span><span>₹{viewOrder.gst?.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Shipping</span><span>{viewOrder.shipping === 0 ? 'FREE' : `₹${viewOrder.shipping}`}</span></div>
                  <div className="flex justify-between font-bold text-base border-t border-slate-200 pt-2 mt-2">
                    <span>Total</span><span className="text-sky-600">₹{viewOrder.total?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Status Update */}
              <div>
                <h3 className="font-semibold text-slate-700 mb-2">Update Status</h3>
                <div className="flex gap-2 flex-wrap">
                  {STATUS_OPTS.filter(s => s !== viewOrder.status).map(s => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(viewOrder._id || viewOrder.id, s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors hover:opacity-80 ${statusColors[s]}`}
                    >
                      → {statusLabels[s]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OTP Delivery Modal */}
      {otpOrder && (
        <DeliveryOTPModal
          order={otpOrder}
          onClose={() => setOtpOrder(null)}
          onDelivered={handleOtpDelivered}
        />
      )}

      {/* Delete Confirm (superadmin only) */}
      {orderToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="font-bold text-lg mb-2">Delete Order Permanently?</h3>
            <p className="text-slate-500 mb-5">
              This will permanently remove order <strong className="font-mono">{orderToDelete.orderId || orderToDelete.id}</strong>. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setOrderToDelete(null)} className="btn-outline flex-1">Cancel</button>
              <button onClick={handleDeleteOrder} disabled={deleting}
                className="flex-1 py-2 bg-rose-500 text-white rounded-xl font-medium hover:bg-rose-600 disabled:opacity-60 flex items-center justify-center gap-2">
                {deleting ? <RefreshCw size={14} className="animate-spin" /> : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
