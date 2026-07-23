import { useState } from 'react';
import { IndianRupee, TrendingDown, TrendingUp, Save } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { useStore } from '../../context/StoreContext';
import toast from 'react-hot-toast';

export default function UpdatePriceModal({ open, onClose, product }) {
  const { updateProductPrice } = useStore();
  const [price, setPrice]   = useState(product?.price || '');
  const [mrp, setMrp]       = useState(product?.mrp || '');
  const [note, setNote]     = useState('');
  const [loading, setLoading] = useState(false);

  if (!product) return null;

  const newDiscount = price && mrp ? Math.round((1 - +price / +mrp) * 100) : 0;
  const priceDiff   = price ? +price - product.price : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (+price <= 0 || +mrp <= 0) { toast.error('Enter valid price and MRP'); return; }
    if (+price > +mrp) { toast.error('Selling price cannot exceed MRP'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    await updateProductPrice(product._id || product.id, { price: +price, mrp: +mrp, note });
    toast.success('Price updated successfully!');
    setLoading(false);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Update Product Price" size="sm">
      <div className="space-y-4">
        {/* Product preview */}
        <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
          <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded-lg bg-slate-200"
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=100&q=80'; }} />
          <div>
            <div className="text-sm font-semibold text-slate-800 line-clamp-1">{product.name}</div>
            <div className="text-xs text-slate-500">{product.brand}</div>
            <div className="text-xs text-slate-600 mt-0.5">
              Current: <strong>₹{product.price?.toLocaleString()}</strong>
              <span className="text-slate-400 ml-2 line-through">₹{product.mrp?.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">New Selling Price (₹) *</label>
              <div className="relative">
                <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="number" className="input-field pl-8" required min="1" value={price}
                  onChange={e => setPrice(e.target.value)} placeholder="0" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">New MRP (₹) *</label>
              <div className="relative">
                <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="number" className="input-field pl-8" required min="1" value={mrp}
                  onChange={e => setMrp(e.target.value)} placeholder="0" />
              </div>
            </div>
          </div>

          {/* Preview */}
          {price && mrp && (
            <div className="grid grid-cols-3 gap-2 p-3 bg-sky-50 rounded-xl border border-sky-100">
              <div className="text-center">
                <div className="text-xs text-slate-500 mb-0.5">New Price</div>
                <div className="font-bold text-sky-700">₹{(+price).toLocaleString()}</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-slate-500 mb-0.5">Discount</div>
                <div className="font-bold text-rose-600">{newDiscount}% off</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-slate-500 mb-0.5">Change</div>
                <div className={`font-bold flex items-center justify-center gap-0.5 ${priceDiff > 0 ? 'text-rose-600' : 'text-teal-600'}`}>
                  {priceDiff > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {priceDiff > 0 ? '+' : ''}₹{Math.abs(priceDiff).toLocaleString()}
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Reason / Note</label>
            <input type="text" className="input-field" placeholder="e.g. Seasonal discount, cost increase..."
              value={note} onChange={e => setNote(e.target.value)} />
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-outline flex-1 py-2 text-sm">Cancel</button>
            <button type="submit" disabled={loading}
              className="btn-primary flex-1 py-2 text-sm flex items-center justify-center gap-2 disabled:opacity-60">
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={15} />}
              Update Price
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
