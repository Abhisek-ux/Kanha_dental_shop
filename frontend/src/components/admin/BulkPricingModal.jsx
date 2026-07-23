import { useState, useEffect } from 'react';
import { Plus, Trash2, Save, TrendingDown, Package, AlertCircle } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { productService } from '../../services/product.service.js';
import toast from 'react-hot-toast';

export default function BulkPricingModal({ open, onClose, product }) {
  const [tiers, setTiers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (product?.bulkPricing && product.bulkPricing.length > 0) {
      setTiers([...product.bulkPricing]);
    } else {
      setTiers([]);
    }
  }, [product]);

  const addTier = () => {
    setTiers(prev => [...prev, { minQty: '', maxQty: '', price: '', discount: 0 }]);
  };

  const removeTier = (index) => {
    setTiers(prev => prev.filter((_, i) => i !== index));
  };

  const updateTier = (index, field, value) => {
    setTiers(prev => prev.map((t, i) => {
      if (i !== index) return t;
      const updated = { ...t, [field]: value };
      // Auto-calculate discount when price changes
      if (field === 'price' && product?.price) {
        const discount = value ? Math.round((1 - +value / product.price) * 100) : 0;
        updated.discount = discount;
      }
      return updated;
    }));
  };

  const handleSave = async () => {
    // Validate
    const valid = tiers.filter(t => t.minQty && t.price);
    if (valid.length === 0) {
      toast.error('Add at least one pricing tier');
      return;
    }

    // Check for overlaps
    for (let i = 0; i < valid.length; i++) {
      for (let j = i + 1; j < valid.length; j++) {
        const a = valid[i], b = valid[j];
        const aMin = +a.minQty, aMax = a.maxQty ? +a.maxQty : Infinity;
        const bMin = +b.minQty, bMax = b.maxQty ? +b.maxQty : Infinity;
        if ((aMin <= bMax && aMax >= bMin) || (bMin <= aMax && bMax >= aMin)) {
          toast.error(`Tier ${i + 1} and ${j + 1} overlap. Fix quantity ranges.`);
          return;
        }
      }
    }

    setLoading(true);
    try {
      const prepared = valid.map(t => ({
        minQty: +t.minQty,
        maxQty: t.maxQty ? +t.maxQty : null,
        price: +t.price,
      }));
      await productService.updateBulkPricing(product._id || product.id, prepared);
      toast.success('Bulk pricing updated successfully!');
      onClose();
      window.location.reload(); // Refresh to show updated data
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update bulk pricing');
    }
    setLoading(false);
  };

  if (!product) return null;

  return (
    <Modal open={open} onClose={onClose} title="Quantity-Based Pricing" size="lg">
      <div className="space-y-5">
        {/* Product info */}
        <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
          <img src={product.image} alt={product.name} className="w-14 h-14 object-cover rounded-xl bg-slate-200"
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=100&q=80'; }} />
          <div className="flex-1">
            <div className="font-semibold text-slate-800">{product.name}</div>
            <div className="text-sm text-slate-500">{product.brand}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400 mb-0.5">Base Price</div>
            <div className="text-xl font-bold text-slate-800">₹{product.price?.toLocaleString()}</div>
          </div>
        </div>

        {/* Info banner */}
        <div className="flex items-start gap-2 p-3 bg-sky-50 border border-sky-200 rounded-xl">
          <AlertCircle size={16} className="text-sky-600 shrink-0 mt-0.5" />
          <div className="text-xs text-sky-700">
            Set different prices based on quantity purchased. <strong>Higher quantity = Lower unit price.</strong> Customers automatically get the best price for their order quantity.
          </div>
        </div>

        {/* Pricing tiers */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-slate-700">Pricing Tiers</h4>
            <button onClick={addTier} className="text-xs text-sky-600 hover:text-sky-700 font-medium flex items-center gap-1">
              <Plus size={14} />Add Tier
            </button>
          </div>

          {tiers.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl">
              <Package size={32} className="mx-auto text-slate-300 mb-2" />
              <div className="text-sm text-slate-500 mb-3">No bulk pricing set</div>
              <button onClick={addTier} className="btn-primary py-2 text-sm flex items-center gap-2 mx-auto">
                <Plus size={14} />Add First Tier
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {tiers.map((tier, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="w-8 h-8 bg-sky-100 rounded-lg flex items-center justify-center text-sky-700 font-bold text-sm shrink-0">
                    {i + 1}
                  </div>
                  <div className="grid grid-cols-4 gap-3 flex-1">
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Min Qty *</label>
                      <input type="number" className="input-field py-1.5 text-sm" placeholder="e.g. 10" min="1" required
                        value={tier.minQty} onChange={e => updateTier(i, 'minQty', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Max Qty</label>
                      <input type="number" className="input-field py-1.5 text-sm" placeholder="∞" min="1"
                        value={tier.maxQty} onChange={e => updateTier(i, 'maxQty', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Unit Price (₹) *</label>
                      <input type="number" className="input-field py-1.5 text-sm" placeholder="0" min="1" required
                        value={tier.price} onChange={e => updateTier(i, 'price', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-500 mb-1">Discount</label>
                      <div className={`input-field py-1.5 text-sm text-center font-semibold ${
                        tier.discount > 0 ? 'text-teal-600 bg-teal-50' : 'text-slate-400'
                      }`}>
                        {tier.discount > 0 ? <span className="flex items-center justify-center gap-1"><TrendingDown size={12} />{tier.discount}%</span> : '—'}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => removeTier(i)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors shrink-0">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Preview */}
        {tiers.length > 0 && (
          <div className="p-4 bg-violet-50 border border-violet-200 rounded-xl">
            <div className="text-xs font-semibold text-violet-800 mb-2">Preview</div>
            <div className="space-y-1.5">
              {tiers.filter(t => t.minQty && t.price).sort((a, b) => +a.minQty - +b.minQty).map((t, i) => (
                <div key={i} className="text-xs text-violet-700">
                  • Buy <strong>{t.minQty}{t.maxQty ? `-${t.maxQty}` : '+'}</strong> units → <strong>₹{(+t.price).toLocaleString()}</strong> each
                  {t.discount > 0 && <span className="text-teal-600 ml-1">({t.discount}% off)</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-outline flex-1 py-2">Cancel</button>
          <button onClick={handleSave} disabled={loading || tiers.length === 0}
            className="btn-primary flex-1 py-2 flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={15} />}
            Save Bulk Pricing
          </button>
        </div>
      </div>
    </Modal>
  );
}
