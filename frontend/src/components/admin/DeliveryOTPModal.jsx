import { useState } from 'react';
import { Truck, Shield, RefreshCw, CheckCircle, X, Mail } from 'lucide-react';
import api from '../../services/api.js';
import toast from 'react-hot-toast';

export default function DeliveryOTPModal({ order, onClose, onDelivered }) {
  const [step, setStep] = useState('send'); // 'send' | 'verify' | 'done'
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [otpInfo, setOtpInfo] = useState(null);
  const [resendTimer, setResendTimer] = useState(0);

  const handleSendOTP = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/otp/send-delivery', { orderId: order._id });
      setOtpInfo(data.data);
      setStep('verify');
      toast.success('OTP sent to customer!');
      startResendTimer();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      toast.error('Please enter complete 6-digit OTP');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/otp/verify-delivery', {
        orderId: order._id,
        otp: otpString,
      });
      setStep('done');
      toast.success('Delivery confirmed! 🎉');
      setTimeout(() => {
        onDelivered && onDelivered(data.order || data.data?.order);
        onClose();
      }, 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
      setOtp(['', '', '', '', '', '']);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (resendTimer > 0) return;
    setLoading(true);
    try {
      const { data } = await api.post('/otp/resend-delivery', { orderId: order._id });
      setOtpInfo(data.data);
      toast.success('New OTP sent!');
      setOtp(['', '', '', '', '', '']);
      startResendTimer();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const startResendTimer = () => {
    setResendTimer(120); // 2 minutes
    const interval = setInterval(() => {
      setResendTimer(prev => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const handleOtpInput = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = [...otp];
    pasted.split('').forEach((char, i) => { newOtp[i] = char; });
    setOtp(newOtp);
    document.getElementById(`otp-${Math.min(pasted.length, 5)}`)?.focus();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-sky-500 to-teal-500 p-6 text-white">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Truck size={22} />
              </div>
              <div>
                <h2 className="font-bold text-lg">Delivery Confirmation</h2>
                <p className="text-sky-100 text-sm">OTP Verification</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Order Info */}
          <div className="bg-white/10 rounded-xl p-3 text-sm">
            <div className="flex justify-between mb-1">
              <span className="text-sky-100">Order ID</span>
              <span className="font-mono font-bold">{order.orderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sky-100">Customer</span>
              <span className="font-medium">{order.customerName || order.user?.name}</span>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Step: SEND */}
          {step === 'send' && (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-sky-50 rounded-full flex items-center justify-center mx-auto">
                <Mail size={32} className="text-sky-500" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Send Delivery OTP</h3>
                <p className="text-slate-500 text-sm">
                  A 6-digit OTP will be sent to the customer's registered email.
                  Ask the customer to provide this OTP to confirm delivery.
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-left">
                <p className="text-amber-700 text-sm font-medium mb-1">📋 Before sending:</p>
                <ul className="text-amber-600 text-xs space-y-1">
                  <li>• Confirm you have the correct order</li>
                  <li>• Verify all items are present</li>
                  <li>• Check order ID matches package label</li>
                </ul>
              </div>

              <button
                onClick={handleSendOTP}
                disabled={loading}
                className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Mail size={18} />
                )}
                {loading ? 'Sending OTP...' : 'Send OTP to Customer'}
              </button>
            </div>
          )}

          {/* Step: VERIFY */}
          {step === 'verify' && (
            <div className="space-y-5">
              <div className="text-center">
                <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Shield size={32} className="text-teal-500" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-1">Enter Customer OTP</h3>
                <p className="text-slate-500 text-sm">
                  Ask the customer for the 6-digit OTP they received via email
                </p>
              </div>

              {otpInfo?.sentTo?.email && (
                <div className="bg-sky-50 border border-sky-200 rounded-xl p-3 text-center">
                  <p className="text-sky-600 text-sm">
                    OTP sent to: <strong>{otpInfo.sentTo.email}</strong>
                  </p>
                  {process.env.NODE_ENV === 'development' && otpInfo.otp && (
                    <p className="text-xs text-slate-400 mt-1">Dev OTP: {otpInfo.otp}</p>
                  )}
                </div>
              )}

              {/* 6-digit OTP Input */}
              <div className="flex gap-2 justify-center" onPaste={handleOtpPaste}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpInput(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    className="w-12 h-14 text-center text-2xl font-bold border-2 border-slate-200 rounded-xl focus:border-sky-500 focus:outline-none transition-colors"
                  />
                ))}
              </div>

              <button
                onClick={handleVerifyOTP}
                disabled={loading || otp.join('').length !== 6}
                className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <CheckCircle size={18} />
                )}
                {loading ? 'Verifying...' : 'Confirm Delivery'}
              </button>

              {/* Resend */}
              <div className="text-center">
                <button
                  onClick={handleResendOTP}
                  disabled={resendTimer > 0 || loading}
                  className="text-sm text-sky-600 hover:text-sky-700 disabled:text-slate-400 flex items-center gap-1 mx-auto"
                >
                  <RefreshCw size={14} />
                  {resendTimer > 0
                    ? `Resend in ${resendTimer}s`
                    : 'Resend OTP'}
                </button>
              </div>
            </div>
          )}

          {/* Step: DONE */}
          {step === 'done' && (
            <div className="text-center py-4 space-y-4">
              <div className="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle size={40} className="text-teal-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Delivered! 🎉</h3>
                <p className="text-slate-500">
                  Order <strong>{order.orderId}</strong> has been marked as delivered.
                  Customer has been notified.
                </p>
              </div>
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-3">
                <p className="text-teal-700 text-sm">✅ Delivery confirmed at {new Date().toLocaleTimeString('en-IN')}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
