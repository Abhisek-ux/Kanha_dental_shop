import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Save, Tag, RefreshCw, Mail, Search, ToggleLeft, ToggleRight } from 'lucide-react';
import { couponService, newsletterService } from '../../services/index.js';
import toast from 'react-hot-toast';

const emptyForm = {
  code: '', description: '', discountType: 'percentage', discountValue: '',
  maxDiscount: '', minOrderValue: '', usageLimit: '', expiresAt: '',
};

export default function AdminCoupons() {
  const [tab, setTab] = useState('coupons'); // 'coupons' | 'newsletter'
  const [coupons, setCoupons] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [couponData, subData] = await Promise.all([
        couponService.getAllCoupons(),
        newsletterService.getSubscribers(),
      ]);
      setCoupons(couponData.coupons || couponData.data?.coupons || []);
      setSubscribers(subData.subscribers || subData.data?.subscribers || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load coupons/subscribers');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        discountValue: Number(form.discountValue),
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : 0,
        minOrderValue: form.minOrderValue ? Number(form.minOrderValue) : 0,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : 0,
        expiresAt: form.expiresAt || undefined,
      };
      if (editId) {
        const data = await couponService.updateCoupon(editId, payload);
        const updated = data.coupon || data.data?.coupon;
        setCoupons(prev => prev.map(c => c._id === editId ? updated : c));
        toast.success('Coupon updated');
      } else {
        const data = await couponService.createCoupon(payload);
        const created = data.coupon || data.data?.coupon;
        setCoupons(prev => [created, ...prev]);
        toast.success('Coupon created');
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (c) => {
    setForm({
      code: c.code, description: c.description || '', discountType: c.discountType,
      discountValue: c.discountValue, maxDiscount: c.maxDiscount || '', minOrderValue: c.minOrderValue || '',
      usageLimit: c.usageLimit || '', expiresAt: c.expiresAt ? c.expiresAt.split('T')[0] : '',
    });
    setEditId(c._id);
    setShowForm(true);
  };

  const handleToggleActive = async (c) => {
    try {
      const data = await couponService.updateCoupon(c._id, { isActive: !c.isActive });
      const updated = data.coupon || data.data?.coupon;
      setCoupons(prev => prev.map(x => x._id === c._id ? updated : x));
      toast.success(updated.isActive ? 'Coupon activated' : 'Coupon deactivated');
    } catch (err) {
      toast.error('Failed to update coupon');
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await couponService.deleteCoupon(toDelete._id);
      setCoupons(prev => prev.filter(c => c._id !== toDelete._id));
      toast.success('Coupon deleted');
      setToDelete(null);
    } catch (err) {
      toast.error('Failed to delete coupon');
    }
  };

  const isExpired = (c) => c.expiresAt && new Date(c.expiresAt) < new Date();

  const filteredSubscribers = subscribers.filter(s => s.email.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="flex items-center justify-center h-64"><RefreshCw size={28} className="animate-spin text-sky-500" /></div>;

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
          {[['coupons', `Coupons (${coupons.length})`], ['newsletter', `Newsletter (${subscribers.length})`]].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === id ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500'}`}>
              {label}
            </button>
          ))}
        </div>
        {tab === 'coupons' ? (
          <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); }}
            className="btn-primary flex items-center gap-2 text-sm py-2">
            <Plus size={16} /> New Coupon
          </button>
        ) : (
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input-field pl-8 py-2 text-sm w-56" placeholder="Search subscribers..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        )}
      </div>

      {/* Coupons Tab */}
      {tab === 'coupons' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
                {['Code', 'Discount', 'Min Order', 'Usage', 'Expires', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left py-3 px-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {coupons.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-400">No coupons yet</td></tr>
              ) : coupons.map(c => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Tag size={14} className="text-sky-500" />
                      <span className="font-mono font-semibold text-slate-800">{c.code}</span>
                    </div>
                    {c.description && <div className="text-xs text-slate-400 mt-0.5">{c.description}</div>}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-700">
                    {c.discountType === 'flat' ? `₹${c.discountValue} off` : `${c.discountValue}% off${c.maxDiscount ? ` (max ₹${c.maxDiscount})` : ''}`}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{c.minOrderValue ? `₹${c.minOrderValue}` : '—'}</td>
                  <td className="py-3 px-4 text-slate-600">{c.usedCount || 0}{c.usageLimit ? ` / ${c.usageLimit}` : ' / ∞'}</td>
                  <td className="py-3 px-4 text-slate-500">
                    {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('en-IN') : 'Never'}
                  </td>
                  <td className="py-3 px-4">
                    <button onClick={() => handleToggleActive(c)} className="flex items-center gap-1.5">
                      {c.isActive && !isExpired(c) ? (
                        <span className="flex items-center gap-1 text-teal-600 text-xs font-semibold"><ToggleRight size={18} /> Active</span>
                      ) : (
                        <span className="flex items-center gap-1 text-slate-400 text-xs font-semibold"><ToggleLeft size={18} /> {isExpired(c) ? 'Expired' : 'Inactive'}</span>
                      )}
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(c)} className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg"><Edit2 size={14} /></button>
                      <button onClick={() => setToDelete(c)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Newsletter Tab */}
      {tab === 'newsletter' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
                <th className="text-left py-3 px-4">Email</th>
                <th className="text-left py-3 px-4">Subscribed On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredSubscribers.length === 0 ? (
                <tr><td colSpan={2} className="text-center py-12 text-slate-400">No subscribers found</td></tr>
              ) : filteredSubscribers.map(s => (
                <tr key={s._id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Mail size={14} className="text-slate-400" />
                      <span className="text-slate-700">{s.email}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-500">{new Date(s.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Coupon Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 sticky top-0 bg-white">
              <h3 className="font-bold text-slate-800">{editId ? 'Edit' : 'New'} Coupon</h3>
              <button onClick={() => { setShowForm(false); setEditId(null); }} className="p-2 hover:bg-slate-100 rounded-xl"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Coupon Code *</label>
                <input className="input-field text-sm uppercase" required value={form.code}
                  onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="e.g. SAVE20" />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Description</label>
                <input className="input-field text-sm" value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Shown to customers" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Discount Type</label>
                  <select className="input-field text-sm" value={form.discountType}
                    onChange={e => setForm({ ...form, discountType: e.target.value })}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Discount Value *</label>
                  <input type="number" className="input-field text-sm" required min="0" value={form.discountValue}
                    onChange={e => setForm({ ...form, discountValue: e.target.value })} />
                </div>
              </div>
              {form.discountType === 'percentage' && (
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Max Discount Cap (₹, optional)</label>
                  <input type="number" className="input-field text-sm" min="0" value={form.maxDiscount}
                    onChange={e => setForm({ ...form, maxDiscount: e.target.value })} />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Min Order Value (₹)</label>
                  <input type="number" className="input-field text-sm" min="0" value={form.minOrderValue}
                    onChange={e => setForm({ ...form, minOrderValue: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Usage Limit (0 = unlimited)</label>
                  <input type="number" className="input-field text-sm" min="0" value={form.usageLimit}
                    onChange={e => setForm({ ...form, usageLimit: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Expires On (optional)</label>
                <input type="date" className="input-field text-sm" value={form.expiresAt}
                  onChange={e => setForm({ ...form, expiresAt: e.target.value })} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); setEditId(null); }} className="btn-outline flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
                  {saving ? 'Saving...' : editId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="font-bold text-lg mb-2">Delete Coupon?</h3>
            <p className="text-slate-500 mb-5">Delete <strong className="font-mono">{toDelete.code}</strong>? This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setToDelete(null)} className="btn-outline flex-1">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-2 bg-rose-500 text-white rounded-xl font-medium hover:bg-rose-600">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
