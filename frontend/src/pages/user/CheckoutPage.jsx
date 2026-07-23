import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Wallet, MapPin, ChevronRight, Check, Plus } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { addressService } from '../../services/index.js';
import RazorpayPayment from '../../components/RazorpayPayment.jsx';
import toast from 'react-hot-toast';

export default function CheckoutPage() {
  const { cart, total, clearCart, coupon } = useCart();
  const { user } = useAuth();
  const { placeOrder } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState(null);
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [saveNewAddress, setSaveNewAddress] = useState(true);
  const [address, setAddress] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || 'Odisha',
    pin: user?.address?.pin || '',
  });
  const [guestEmail, setGuestEmail] = useState('');

  useEffect(() => {
    if (!user) { setUseNewAddress(true); return; } // guests always use the manual entry form
    const loadAddresses = async () => {
      try {
        const data = await addressService.getAddresses();
        const list = data.addresses || data.data?.addresses || [];
        setSavedAddresses(list);
        const def = list.find(a => a.isDefault) || list[0];
        if (def) {
          setSelectedAddrId(def._id);
          setAddress({ name: def.name, phone: def.phone, street: def.street, city: def.city, state: def.state, pin: def.pin });
        } else {
          setUseNewAddress(true);
        }
      } catch (err) {
        setUseNewAddress(true);
      }
    };
    loadAddresses();
  }, [user]);

  const selectSavedAddress = (addr) => {
    setSelectedAddrId(addr._id);
    setUseNewAddress(false);
    setAddress({ name: addr.name, phone: addr.phone, street: addr.street, city: addr.city, state: addr.state, pin: addr.pin });
  };

  const shipping = total >= 2000 ? 0 : 150;
  const discount = coupon?.discount || 0;
  const gst = Math.round((total - discount) * 0.18);
  const grandTotal = total - discount + shipping + gst;

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    if (!address.name || !address.phone || !address.street || !address.city || !address.pin) {
      toast.error('Please fill all address fields');
      return;
    }
    if (!user && !guestEmail.trim()) {
      toast.error('Please enter your email so we can send your order confirmation');
      return;
    }
    if (user && useNewAddress && saveNewAddress) {
      addressService.addAddress({ label: 'Home', ...address }).catch(() => {});
    }
    setStep(2);
  };

  const handlePlaceOrder = async (paymentDetails) => {
    setLoading(true);
    try {
      const orderData = {
        items: cart.map(i => ({ 
          product: i._id || i.id, 
          qty: i.qty 
        })),
        address,
        customerName: address.name,
        customerPhone: address.phone,
        guestEmail: !user ? guestEmail.trim() : undefined,
        paymentMethod: paymentDetails?.method || 'Razorpay',
        paymentDetails,
        couponCode: coupon?.code,
      };

      const order = await placeOrder(orderData);
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/order-confirm/${order._id || order.id}`);
    } catch (error) {
      toast.error('Failed to place order');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Wallet size={48} className="mx-auto text-slate-300 mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Cart Empty</h2>
          <p className="text-slate-500 mb-6">Add items to your cart to checkout</p>
          <Link to="/products" className="btn-primary inline-block">Back to Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Checkout</h1>
          <div className="flex items-center gap-4">
            <span className={`px-3 py-1 rounded-full font-medium ${step === 1 ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-600'}`}>1. Address</span>
            <span className="text-slate-300">→</span>
            <span className={`px-3 py-1 rounded-full font-medium ${step === 2 ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-600'}`}>2. Payment</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {step === 1 ? (
              <div className="card p-8">
                <div className="flex items-center gap-3 mb-6">
                  <MapPin size={24} className="text-sky-600" />
                  <h2 className="text-2xl font-bold text-slate-800">Delivery Address</h2>
                </div>

                {savedAddresses.length > 0 && !useNewAddress && (
                  <div className="space-y-3 mb-6">
                    <div className="grid sm:grid-cols-2 gap-3">
                      {savedAddresses.map(addr => (
                        <button
                          type="button"
                          key={addr._id}
                          onClick={() => selectSavedAddress(addr)}
                          className={`text-left p-4 rounded-xl border-2 transition-all ${
                            selectedAddrId === addr._id ? 'border-sky-500 bg-sky-50' : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-slate-800 text-sm">{addr.label}</span>
                            {selectedAddrId === addr._id && <Check size={16} className="text-sky-600" />}
                          </div>
                          <p className="text-xs text-slate-500">{addr.name} · {addr.phone}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{addr.street}, {addr.city}, {addr.state} - {addr.pin}</p>
                        </button>
                      ))}
                    </div>
                    <button type="button" onClick={() => setUseNewAddress(true)} className="text-sm text-sky-600 hover:text-sky-700 font-medium flex items-center gap-1">
                      <Plus size={14} /> Use a different address
                    </button>
                    <button type="button" onClick={() => setStep(2)} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
                      Continue to Payment <ChevronRight size={16} />
                    </button>
                  </div>
                )}

                {(useNewAddress || savedAddresses.length === 0) && (
                <form onSubmit={handleAddressSubmit} className="space-y-4">
                  {savedAddresses.length > 0 && (
                    <button type="button" onClick={() => setUseNewAddress(false)} className="text-sm text-slate-500 hover:text-slate-700 mb-1">
                      ← Back to saved addresses
                    </button>
                  )}
                  {!user && (
                    <div className="bg-sky-50 border border-sky-100 rounded-xl p-3 text-sm text-sky-700">
                      Checking out as a guest. <Link to="/login" className="font-medium underline">Sign in</Link> to save this address and track your order later.
                    </div>
                  )}
                  {!user && (
                    <div>
                      <label className="block text-sm text-slate-600 mb-1">Email Address *</label>
                      <input
                        type="email"
                        className="input-field"
                        placeholder="For your order confirmation"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        required
                      />
                    </div>
                  )}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-slate-600 mb-1">Full Name *</label>
                      <input
                        type="text"
                        className="input-field"
                        value={address.name}
                        onChange={(e) => setAddress({ ...address, name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-600 mb-1">Phone Number *</label>
                      <input
                        type="tel"
                        className="input-field"
                        value={address.phone}
                        onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-slate-600 mb-1">Street Address *</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="123 Dental Market"
                      value={address.street}
                      onChange={(e) => setAddress({ ...address, street: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm text-slate-600 mb-1">City *</label>
                      <input
                        type="text"
                        className="input-field"
                        value={address.city}
                        onChange={(e) => setAddress({ ...address, city: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-600 mb-1">State *</label>
                      <input
                        type="text"
                        className="input-field"
                        value={address.state}
                        onChange={(e) => setAddress({ ...address, state: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-slate-600 mb-1">PIN Code *</label>
                      <input
                        type="text"
                        className="input-field"
                        value={address.pin}
                        onChange={(e) => setAddress({ ...address, pin: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  {user && (
                    <label className="flex items-center gap-2 text-sm text-slate-600">
                      <input type="checkbox" checked={saveNewAddress} onChange={e => setSaveNewAddress(e.target.checked)} className="rounded" />
                      Save this address for next time
                    </label>
                  )}

                  <button type="submit" className="btn-primary w-full py-3 mt-2 flex items-center justify-center gap-2">
                    Continue to Payment <ChevronRight size={18} />
                  </button>
                </form>
                )}
              </div>
            ) : (
              <div className="card p-8">
                <div className="flex items-center gap-3 mb-6">
                  <CreditCard size={24} className="text-sky-600" />
                  <h2 className="text-2xl font-bold text-slate-800">Payment Method</h2>
                </div>

                <RazorpayPayment
                  amount={grandTotal}
                  orderId={`ORD-${Date.now()}`}
                  onSuccess={handlePlaceOrder}
                  onError={() => {
                    toast.error('Payment failed');
                    setStep(1);
                  }}
                />

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-outline w-full py-2 mt-4"
                >
                  Back to Address
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-4">
              <h3 className="font-semibold text-slate-800 mb-4">Order Summary</h3>

              <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                {cart.map((item) => (
                  <div key={item._id || item.id} className="flex justify-between text-sm">
                    <span className="text-slate-600">{item.name.substring(0, 20)}...</span>
                    <span className="text-slate-800 font-medium">₹{(item.price * item.qty).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 py-4 border-t border-slate-100">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="text-slate-800">₹{total.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-teal-600 font-medium">
                    <span>Coupon Discount ({coupon.code})</span>
                    <span>−₹{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Shipping</span>
                  <span className={shipping === 0 ? 'text-teal-600 font-medium' : 'text-slate-800'}>
                    {shipping === 0 ? 'FREE' : `₹${shipping}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">GST (18%)</span>
                  <span className="text-slate-800">₹{gst.toLocaleString()}</span>
                </div>

                <div className="flex justify-between font-bold text-lg py-2 border-t border-slate-100">
                  <span>Total</span>
                  <span className="text-sky-600">₹{grandTotal.toLocaleString()}</span>
                </div>
              </div>

              {shipping === 0 && (
                <div className="mt-3 p-2 bg-teal-50 border border-teal-200 rounded-lg text-xs text-teal-700 text-center">
                  ✓ Free shipping eligible!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
