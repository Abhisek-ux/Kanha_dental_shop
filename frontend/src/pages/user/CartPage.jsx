import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, X, RefreshCw } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { couponService } from '../../services/index.js';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { cart, removeFromCart, updateQty, total, clearCart, coupon, setCoupon } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setApplying(true);
    try {
      const res = await couponService.validate(couponInput.trim(), total);
      setCoupon({ code: res.coupon.code, discount: res.discount });
      toast.success(`Coupon applied! You saved ₹${res.discount.toLocaleString()}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setApplying(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCoupon(null);
    setCouponInput('');
  };

  if (cart.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="text-7xl mb-6">🛒</div>
      <h2 className="font-display text-3xl font-bold text-slate-800 mb-3">Your cart is empty</h2>
      <p className="text-slate-500 mb-8">Add dental supplies to get started</p>
      <Link to="/products" className="btn-primary inline-flex items-center gap-2">
        <ShoppingBag size={18} /> Browse Products
      </Link>
    </div>
  );

  const subtotal = total;
  const shipping = subtotal >= 2000 ? 0 : 150;
  const discount = coupon?.discount || 0;
  const gst = Math.round((subtotal - discount) * 0.18);
  const grandTotal = subtotal - discount + shipping + gst;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-800">Shopping Cart ({cart.length} items)</h1>
        <button onClick={clearCart} className="text-sm text-rose-500 hover:text-rose-600 font-medium">Clear All</button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {cart.map(item => {
            const itemId = item._id || item.id;

            // Calculate bulk pricing
            let unitPrice = item.price;
            let savings = 0;
            let bulkDiscount = null;
            
            if (item.bulkPricing && item.bulkPricing.length > 0) {
              const sorted = [...item.bulkPricing].sort((a, b) => a.minQty - b.minQty);
              for (const tier of sorted) {
                if (item.qty >= tier.minQty && (!tier.maxQty || item.qty <= tier.maxQty)) {
                  unitPrice = tier.price;
                  bulkDiscount = tier.discount;
                  savings = (item.price - tier.price) * item.qty;
                }
              }
            }
            
            const lineTotal = unitPrice * item.qty;
            
            return (
            <div key={itemId} className="card p-4 flex gap-4">
              <Link to={`/products/${itemId}`} className="shrink-0">
                <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-xl bg-slate-100"
                  onError={e => { e.target.src = 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=200&q=80'; }} />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-sky-600 mb-0.5">{item.brand}</div>
                <Link to={`/products/${itemId}`} className="text-sm font-medium text-slate-800 hover:text-sky-600 line-clamp-2">{item.name}</Link>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                    <button onClick={() => updateQty(itemId, item.qty - 1)} className="px-2.5 py-1.5 hover:bg-slate-100 text-slate-600"><Minus size={13} /></button>
                    <span className="px-3 py-1.5 text-sm font-medium">{item.qty}</span>
                    <button onClick={() => updateQty(itemId, item.qty + 1)} className="px-2.5 py-1.5 hover:bg-slate-100 text-slate-600"><Plus size={13} /></button>
                  </div>
                  <span className="text-sm font-bold text-slate-800">₹{lineTotal.toLocaleString()}</span>
                  <span className="text-xs text-slate-400">@ ₹{unitPrice.toLocaleString()}</span>
                  {bulkDiscount > 0 && (
                    <span className="badge bg-teal-100 text-teal-700 text-xs">Bulk: {bulkDiscount}% off</span>
                  )}
                </div>
                {savings > 0 && (
                  <div className="text-xs text-teal-600 mt-1 font-medium">✓ Saved ₹{savings.toLocaleString()} with bulk pricing</div>
                )}
              </div>
              <button onClick={() => removeFromCart(itemId)} className="text-slate-400 hover:text-rose-500 transition-colors shrink-0">
                <Trash2 size={18} />
              </button>
            </div>
            );
          })}

          {/* Coupon */}
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <Tag size={16} className="text-sky-600" />
              <span className="text-sm font-medium text-slate-700">Apply Coupon</span>
            </div>
            {coupon ? (
              <div className="flex items-center justify-between bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                <span className="text-sm text-teal-700 font-medium">
                  "{coupon.code}" applied — you saved ₹{coupon.discount.toLocaleString()}
                </span>
                <button onClick={handleRemoveCoupon} className="text-teal-600 hover:text-teal-800">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  className="input-field flex-1 py-2"
                  value={couponInput}
                  onChange={e => setCouponInput(e.target.value.toUpperCase())}
                  onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                />
                <button onClick={handleApplyCoupon} disabled={applying} className="btn-outline py-2 px-4 flex items-center gap-2 disabled:opacity-60">
                  {applying ? <RefreshCw size={14} className="animate-spin" /> : 'Apply'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="font-semibold text-slate-800 mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm mb-4">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({cart.reduce((s, i) => s + i.qty, 0)} items)</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-teal-600 font-medium">
                  <span>Coupon Discount</span>
                  <span>−₹{discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-teal-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST (18%)</span>
                <span>₹{gst.toLocaleString()}</span>
              </div>
              {shipping > 0 && (
                <div className="bg-sky-50 text-sky-700 text-xs p-2 rounded-lg">
                  Add ₹{(2000 - subtotal).toLocaleString()} more for free shipping!
                </div>
              )}
              <div className="border-t border-slate-100 pt-3 flex justify-between font-bold text-slate-800 text-lg">
                <span>Total</span>
                <span>₹{grandTotal.toLocaleString()}</span>
              </div>
            </div>
            <Link to="/checkout" className="btn-primary w-full flex items-center justify-center gap-2">
              Proceed to Checkout <ArrowRight size={18} />
            </Link>
            <Link to="/products" className="block text-center text-sm text-sky-600 hover:text-sky-700 mt-3">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
