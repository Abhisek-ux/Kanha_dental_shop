import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ClipboardList, Plus, X, Save, Check, Truck, Trash2, PackageCheck } from 'lucide-react';
import { purchaseOrderService, supplierService } from '../../services/index.js';
import { useStore } from '../../context/StoreContext';
import toast from 'react-hot-toast';

const STATUS_META = {
  draft:               { label: 'Draft',              badge: 'bg-slate-100 text-slate-600' },
  ordered:             { label: 'Ordered',             badge: 'bg-sky-100 text-sky-700' },
  partially_received:  { label: 'Partially Received',  badge: 'bg-amber-100 text-amber-700' },
  received:            { label: 'Received',            badge: 'bg-teal-100 text-teal-700' },
  cancelled:           { label: 'Cancelled',            badge: 'bg-rose-100 text-rose-700' },
};

export default function AdminPurchaseOrders() {
  const { products } = useStore();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [receivingPO, setReceivingPO] = useState(null);

  const emptyForm = { supplier: '', items: [], expectedDelivery: '', notes: '' };
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSuppliers();
    // If arriving from a "Reorder" quick action on the Inventory page
    if (location.state?.reorderProduct) {
      const p = location.state.reorderProduct;
      setForm({
        supplier: p.supplier?._id || p.supplier || '',
        items: [{ product: p._id || p.id, name: p.name, qty: Math.max(20, (p.stock || 0) * 3), costPrice: Math.round(p.price * 0.6) }],
        expectedDelivery: '', notes: '',
      });
      setShowForm(true);
      window.history.replaceState({}, document.title); // clear state so refresh doesn't reopen
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { fetchOrders(); }, [tab]);

  const fetchSuppliers = async () => {
    try {
      const data = await supplierService.getSuppliers();
      setSuppliers(data.suppliers || data.data?.suppliers || []);
    } catch (err) { console.error(err); }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await purchaseOrderService.getAll(tab);
      setOrders(data.purchaseOrders || data.data?.purchaseOrders || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const addItem = () => setForm(prev => ({ ...prev, items: [...prev.items, { product: '', name: '', qty: 10, costPrice: 0 }] }));
  const updateItem = (idx, field, value) => {
    setForm(prev => {
      const items = [...prev.items];
      items[idx] = { ...items[idx], [field]: value };
      if (field === 'product') {
        const p = products.find(pr => (pr._id || pr.id) === value);
        if (p) items[idx].name = p.name;
      }
      return { ...prev, items };
    });
  };
  const removeItem = (idx) => setForm(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }));

  const openNew = () => { setForm(emptyForm); setShowForm(true); };
  const closeForm = () => { setForm(emptyForm); setShowForm(false); };

  const handleSubmit = async (e, asOrdered) => {
    e.preventDefault();
    if (!form.supplier || form.items.length === 0) {
      toast.error('Select a supplier and add at least one item');
      return;
    }
    setSaving(true);
    try {
      await purchaseOrderService.create({ ...form, status: asOrdered ? 'ordered' : 'draft' });
      toast.success(asOrdered ? 'Purchase order placed' : 'Draft saved');
      closeForm();
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save purchase order');
    } finally {
      setSaving(false);
    }
  };

  const handleAction = async (po, action) => {
    try {
      if (action === 'cancel') await purchaseOrderService.updateStatus(po._id, 'cancelled');
      else if (action === 'confirm') await purchaseOrderService.updateStatus(po._id, 'ordered');
      else if (action === 'delete') { if (!window.confirm('Delete this draft?')) return; await purchaseOrderService.remove(po._id); }
      toast.success('Updated');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const totalCost = form.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.costPrice) || 0), 0);

  return (
    <div className="space-y-4">
      <div className="page-header">
        <div>
          <h1 className="page-title">Purchase Orders</h1>
          <p className="text-sm text-slate-500 mt-0.5">Restock from your suppliers</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Purchase Order
        </button>
      </div>

      <div className="flex gap-2 border-b border-slate-200 overflow-x-auto">
        {['', 'draft', 'ordered', 'partially_received', 'received', 'cancelled'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              tab === t ? 'border-sky-600 text-sky-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}>
            {t === '' ? 'All' : STATUS_META[t].label}
          </button>
        ))}
      </div>

      {showForm && (
        <form onSubmit={(e) => handleSubmit(e, false)} className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">New Purchase Order</h3>
            <button type="button" onClick={closeForm} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-600 mb-1">Supplier *</label>
              <select className="input-field" value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} required>
                <option value="">Select a supplier</option>
                {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Expected Delivery</label>
              <input type="date" className="input-field" value={form.expectedDelivery} onChange={e => setForm({ ...form, expectedDelivery: e.target.value })} />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm text-slate-600">Items</label>
              <button type="button" onClick={addItem} className="text-xs text-sky-600 hover:text-sky-700 font-medium flex items-center gap-1">
                <Plus size={12} /> Add Item
              </button>
            </div>
            <div className="space-y-2">
              {form.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select className="input-field text-sm flex-1" value={item.product} onChange={e => updateItem(idx, 'product', e.target.value)} required>
                    <option value="">Select product</option>
                    {products.map(p => <option key={p._id || p.id} value={p._id || p.id}>{p.name} (stock: {p.stock})</option>)}
                  </select>
                  <input type="number" min="1" className="input-field text-sm w-24" placeholder="Qty"
                    value={item.qty} onChange={e => updateItem(idx, 'qty', Number(e.target.value))} required />
                  <input type="number" min="0" className="input-field text-sm w-28" placeholder="Cost ₹/unit"
                    value={item.costPrice} onChange={e => updateItem(idx, 'costPrice', Number(e.target.value))} required />
                  <button type="button" onClick={() => removeItem(idx)} className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg shrink-0">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {form.items.length === 0 && <p className="text-sm text-slate-400 py-2">No items added yet.</p>}
            </div>
          </div>

          {form.items.length > 0 && (
            <p className="text-sm font-semibold text-slate-700">Estimated Total: ₹{totalCost.toLocaleString()}</p>
          )}

          <div>
            <label className="block text-sm text-slate-600 mb-1">Notes</label>
            <textarea className="input-field" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={closeForm} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-outline flex-1 disabled:opacity-60">
              Save as Draft
            </button>
            <button type="button" onClick={(e) => handleSubmit(e, true)} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
              <Truck size={16} /> Place Order
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading...</div>
      ) : orders.length === 0 ? (
        <div className="card p-12 text-center text-slate-400">
          <ClipboardList size={28} className="mx-auto mb-2 opacity-50" />
          No purchase orders {tab ? `in "${STATUS_META[tab]?.label}"` : 'yet'}.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(po => (
            <div key={po._id} className="card p-5">
              <div className="flex items-start justify-between mb-3 flex-wrap gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-slate-800">{po.poNumber}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_META[po.status]?.badge}`}>
                      {STATUS_META[po.status]?.label}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-0.5">{po.supplier?.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Created by {po.createdBy?.name} · {new Date(po.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <span className="text-sm font-semibold text-slate-700">₹{po.totalCost?.toLocaleString()}</span>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 mb-3 space-y-1">
                {po.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-slate-700">{item.name} × {item.qty}</span>
                    <span className="text-slate-500">
                      {item.qtyReceived > 0 && `${item.qtyReceived}/${item.qty} received · `}₹{item.costPrice}/unit
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 flex-wrap">
                {po.status === 'draft' && (
                  <>
                    <button onClick={() => handleAction(po, 'confirm')} className="btn-primary text-sm py-2 px-4 flex items-center gap-1.5">
                      <Truck size={14} /> Place Order
                    </button>
                    <button onClick={() => handleAction(po, 'delete')} className="flex items-center gap-1.5 text-sm py-2 px-4 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50">
                      <Trash2 size={14} /> Delete
                    </button>
                  </>
                )}
                {['ordered', 'partially_received'].includes(po.status) && (
                  <>
                    <button onClick={() => setReceivingPO(po)} className="btn-primary text-sm py-2 px-4 flex items-center gap-1.5">
                      <PackageCheck size={14} /> Receive Stock
                    </button>
                    <button onClick={() => handleAction(po, 'cancel')} className="flex items-center gap-1.5 text-sm py-2 px-4 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50">
                      <X size={14} /> Cancel
                    </button>
                  </>
                )}
                {po.status === 'received' && (
                  <span className="text-sm text-teal-700 font-medium flex items-center gap-1.5">
                    <Check size={14} /> Fully received {po.receivedAt && `on ${new Date(po.receivedAt).toLocaleDateString('en-IN')}`}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {receivingPO && (
        <ReceiveStockModal po={receivingPO} onClose={() => setReceivingPO(null)} onReceived={fetchOrders} />
      )}
    </div>
  );
}

function ReceiveStockModal({ po, onClose, onReceived }) {
  const [receiveQty, setReceiveQty] = useState(
    Object.fromEntries(po.items.map(i => [i.product, Math.max(0, i.qty - i.qtyReceived)]))
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const receipts = po.items
      .map(i => ({ product: i.product, qty: Number(receiveQty[i.product]) || 0 }))
      .filter(r => r.qty > 0);

    if (receipts.length === 0) {
      toast.error('Enter a quantity for at least one item');
      return;
    }

    setSubmitting(true);
    try {
      await purchaseOrderService.receiveStock(po._id, receipts);
      toast.success('Stock received — inventory updated');
      onReceived();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not record receipt');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <PackageCheck size={18} className="text-sky-600" /> Receive Stock — {po.poNumber}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          {po.items.map(item => {
            const remaining = item.qty - item.qtyReceived;
            return (
              <div key={item.product} className="flex items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-slate-800">{item.name}</p>
                  <p className="text-xs text-slate-400">{item.qtyReceived}/{item.qty} already received</p>
                </div>
                <input
                  type="number" min="0" max={remaining}
                  className="input-field text-sm w-24 py-1.5"
                  value={receiveQty[item.product]}
                  onChange={e => setReceiveQty(prev => ({ ...prev, [item.product]: e.target.value }))}
                  disabled={remaining <= 0}
                />
              </div>
            );
          })}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-60">
              {submitting ? 'Recording...' : 'Confirm Receipt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
