import { useState } from 'react';
import { CreditCard, Smartphone, Banknote } from 'lucide-react';
import api from '../services/api.js';
import toast from 'react-hot-toast';

export default function RazorpayPayment({ amount, orderId, onSuccess, onError }) {
  const [loading, setLoading] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('razorpay');

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleRazorpayPayment = async () => {
    setLoading(true);

    // Load Razorpay script
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      toast.error('Failed to load payment gateway');
      setLoading(false);
      return;
    }

    try {
      // Create Razorpay order
      const { data } = await api.post('/payment/create-order', {
        amount,
        orderId,
      });

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: 'INR',
        name: 'Kanha Dental Shop',
        description: `Order ${orderId}`,
        order_id: data.razorpayOrderId,
        handler: async (response) => {
          try {
            // Verify payment
            await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId,
            });
            toast.success('Payment successful!');
            onSuccess && onSuccess(response);
          } catch (error) {
            toast.error('Payment verification failed');
            onError && onError(error);
          }
        },
        prefill: {
          name: '',
          email: '',
          contact: '',
        },
        theme: {
          color: '#0ea5e9',
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            toast.error('Payment cancelled');
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
      setLoading(false);
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Failed to initiate payment');
      setLoading(false);
      onError && onError(error);
    }
  };

  const handleCOD = () => {
    onSuccess && onSuccess({ method: 'COD' });
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-slate-800 mb-4">Select Payment Method</h3>

      {/* Payment Options */}
      <div className="space-y-3">
        {/* Razorpay (Cards/UPI/Wallets) */}
        <label
          className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
            selectedMethod === 'razorpay'
              ? 'border-sky-500 bg-sky-50'
              : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <input
            type="radio"
            name="payment"
            value="razorpay"
            checked={selectedMethod === 'razorpay'}
            onChange={() => setSelectedMethod('razorpay')}
            className="w-4 h-4 text-sky-600"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <CreditCard size={20} className="text-sky-600" />
              <span className="font-semibold text-slate-800">
                Cards / UPI / Wallets
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Pay securely via Credit/Debit Cards, UPI, Net Banking, or Wallets
            </p>
          </div>
          <div className="flex gap-1">
            <img src="https://cdn.razorpay.com/static/assets/logo/payment.svg" alt="Cards" className="h-6" />
          </div>
        </label>

        {/* Cash on Delivery */}
        <label
          className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
            selectedMethod === 'cod'
              ? 'border-teal-500 bg-teal-50'
              : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <input
            type="radio"
            name="payment"
            value="cod"
            checked={selectedMethod === 'cod'}
            onChange={() => setSelectedMethod('cod')}
            className="w-4 h-4 text-teal-600"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Banknote size={20} className="text-teal-600" />
              <span className="font-semibold text-slate-800">Cash on Delivery</span>
            </div>
            <p className="text-xs text-slate-500">Pay when you receive the order</p>
          </div>
        </label>
      </div>

      {/* Amount Summary */}
      <div className="p-4 bg-slate-50 rounded-xl">
        <div className="flex items-center justify-between mb-2">
          <span className="text-slate-600">Order ID:</span>
          <span className="font-mono text-sm text-slate-800">{orderId}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-800">Total Amount:</span>
          <span className="text-2xl font-bold text-sky-600">₹{amount.toLocaleString()}</span>
        </div>
      </div>

      {/* Payment Button */}
      <button
        onClick={selectedMethod === 'razorpay' ? handleRazorpayPayment : handleCOD}
        disabled={loading}
        className="btn-primary w-full py-3 text-lg disabled:opacity-60 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Processing...
          </>
        ) : selectedMethod === 'razorpay' ? (
          <>
            <CreditCard size={20} />
            Pay ₹{amount.toLocaleString()}
          </>
        ) : (
          <>
            <Banknote size={20} />
            Place Order (COD)
          </>
        )}
      </button>

      {selectedMethod === 'razorpay' && (
        <p className="text-xs text-center text-slate-500">
          🔒 Secure payment powered by Razorpay
        </p>
      )}
    </div>
  );
}
