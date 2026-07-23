import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle, Package, ArrowRight, Home, FileText, RefreshCw } from 'lucide-react';
import { orderService, invoiceService } from '../../services/index.js';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function OrderConfirmPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const [order, setOrder]           = useState(null);
  const [loading, setLoading]       = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await orderService.getOrder(orderId);
        setOrder(data.data?.order || data.order || null);
      } catch {
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };
    if (orderId) fetchOrder();
  }, [orderId]);

  const handleDownloadInvoice = async () => {
    setDownloading(true);
    try {
      await invoiceService.downloadInvoice(orderId);
      toast.success('Invoice downloaded!');
    } catch {
      toast.error('Failed to download invoice');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="card p-10">
        {/* Success Icon */}
        <div className="w-24 h-24 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce-once">
          <CheckCircle size={48} className="text-teal-600" />
        </div>

        <h1 className="text-3xl font-bold text-slate-800 mb-2">Order Placed! 🎉</h1>
        <p className="text-slate-500 mb-8">
          Thank you for shopping with Kanha Dental! We'll send updates to your registered email.
        </p>

        {/* Order Details Box */}
        <div className="bg-sky-50 border border-sky-100 rounded-2xl p-5 mb-6 text-left space-y-3">
          <div className="text-xs text-sky-600 font-semibold uppercase tracking-wide mb-1">Order Summary</div>

          <div className="flex justify-between">
            <span className="text-slate-500 text-sm">Order ID</span>
            <span className="font-mono font-bold text-slate-800 text-sm">
              {order?.orderId || orderId}
            </span>
          </div>

          {order && (
            <>
              <div className="flex justify-between">
                <span className="text-slate-500 text-sm">Total Amount</span>
                <span className="font-bold text-sky-600">₹{order.total?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 text-sm">Payment</span>
                <span className="text-slate-700 font-medium">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 text-sm">Items</span>
                <span className="text-slate-700">{order.items?.length} item(s)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 text-sm">Status</span>
                <span className="text-amber-600 font-medium capitalize">{order.status}</span>
              </div>
            </>
          )}
        </div>

        {/* Delivery OTP Notice */}
        <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 mb-6 text-left">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🚚</span>
            <div>
              <h4 className="font-semibold text-violet-800 text-sm mb-1">Delivery OTP Confirmation</h4>
              <p className="text-violet-600 text-xs">
                When your order is out for delivery, you'll receive a <strong>6-digit OTP</strong> on your registered email.
                Share this OTP with the delivery partner to confirm receipt of your order.
              </p>
            </div>
          </div>
        </div>

        {/* What's Next */}
        <div className="bg-slate-50 rounded-xl p-4 mb-8 text-left">
          <h4 className="font-semibold text-slate-700 text-sm mb-3">What happens next?</h4>
          <div className="space-y-2">
            {[
              { icon: '✅', text: 'Order confirmed and being processed' },
              { icon: '📦', text: 'Order will be packed and shipped within 24 hours' },
              { icon: '🚚', text: 'You\'ll receive a delivery OTP via email when out for delivery' },
              { icon: '🎉', text: 'Share OTP with delivery partner to confirm delivery' },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-2 text-sm">
                <span>{item.icon}</span>
                <span className="text-slate-600">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handleDownloadInvoice}
            disabled={downloading}
            className="btn-outline flex items-center justify-center gap-2 py-2.5"
          >
            {downloading
              ? <RefreshCw size={16} className="animate-spin" />
              : <FileText size={16} />
            }
            Download Invoice
          </button>

          {user ? (
            <Link to="/orders" className="btn-primary flex items-center justify-center gap-2 py-2.5">
              <Package size={16} />
              Track Order
              <ArrowRight size={16} />
            </Link>
          ) : (
            <Link to="/register" className="btn-primary flex items-center justify-center gap-2 py-2.5">
              <Package size={16} />
              Create Account to Track Orders
              <ArrowRight size={16} />
            </Link>
          )}

          <Link to="/" className="btn-outline flex items-center justify-center gap-2 py-2.5">
            <Home size={16} />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
