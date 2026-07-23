import { useState, useEffect } from 'react';
import { Truck, Plus, Pencil, Trash2, X, Save, Phone, Mail, MapPin, Package } from 'lucide-react';
import { supplierService } from '../../services/index.js';
import toast from 'react-hot-toast';

const CATEGORY_OPTIONS = ['handpieces','instruments','materials','ortho','endodontics','sterilization','xray','disposables','cosmetic','surgery'];

const emptyForm = { name: '', contactPerson: '', email: '', phone: '', address: '', gstNumber: '', categories: [], notes: '' };

export default function AdminSuppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {...} = existing
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchSuppliers(); }, []);

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const data = await supplierService.getSuppliers();
      setSuppliers(data.suppliers || data.data?.suppliers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => { setForm(emptyForm); setEditing({}); };
  const openEdit = (s) => {
    setForm({ name: s.name, contactPerson: s.contactPerson, email: s.email, phone: s.phone, address: s.address, gstNumber: s.gstNumber, categories: s.categories || [], notes: s.notes });
    setEditing(s);
  };
  const closeForm = () => setEditing(null);

  const toggleCategory = (cat) => {
    setForm(prev => ({
      ...prev,
      categories: prev.categories.includes(cat) ? prev.categories.filter(c => c !== cat) : [...prev.categories, cat],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing._id) {
        await supplierService.updateSupplier(editing._id, form);
        toast.success('Supplier updated');
      } else {
        await supplierService.createSupplier(form);
        toast.success('Supplier added');
      }
      closeForm();
      fetchSuppliers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save supplier');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this supplier?')) return;
    try {
      await supplierService.deleteSupplier(id);
      toast.success('Supplier removed');
      fetchSuppliers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove supplier');
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400">Loading suppliers...</div>;

  return (
    <div className="space-y-4">
      <div className="page-header">
        <div>
          <h1 className="page-title">Suppliers & Vendors</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage where your products come from</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Supplier
        </button>
      </div>

      {editing !== null && (
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">{editing._id ? 'Edit Supplier' : 'New Supplier'}</h3>
            <button type="button" onClick={closeForm} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-600 mb-1">Company Name *</label>
              <input className="input-field" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Contact Person</label>
              <input className="input-field" value={form.contactPerson} onChange={e => setForm({ ...form, contactPerson: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Email</label>
              <input type="email" className="input-field" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Phone</label>
              <input className="input-field" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">GST Number</label>
              <input className="input-field" value={form.gstNumber} onChange={e => setForm({ ...form, gstNumber: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Address</label>
              <input className="input-field" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1.5">Product Categories Supplied</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map(cat => (
                <button type="button" key={cat} onClick={() => toggleCategory(cat)}
                  className={`text-xs px-3 py-1.5 rounded-full font-medium capitalize transition-colors ${
                    form.categories.includes(cat) ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-600 mb-1">Notes</label>
            <textarea className="input-field" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={closeForm} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
              <Save size={16} /> {saving ? 'Saving...' : 'Save Supplier'}
            </button>
          </div>
        </form>
      )}

      {suppliers.length === 0 ? (
        <div className="card p-12 text-center text-slate-400">
          <Truck size={28} className="mx-auto mb-2 opacity-50" />
          No suppliers added yet.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {suppliers.map(s => (
            <div key={s._id} className="card p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-slate-800">{s.name}</h3>
                  {s.contactPerson && <p className="text-sm text-slate-500">{s.contactPerson}</p>}
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(s)} className="p-1.5 text-slate-400 hover:text-sky-600 hover:bg-sky-50 rounded-lg"><Pencil size={14} /></button>
                  <button onClick={() => handleDelete(s._id)} className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"><Trash2 size={14} /></button>
                </div>
              </div>

              <div className="space-y-1 text-sm text-slate-600">
                {s.phone && <p className="flex items-center gap-1.5"><Phone size={12} className="text-slate-400" /> {s.phone}</p>}
                {s.email && <p className="flex items-center gap-1.5"><Mail size={12} className="text-slate-400" /> {s.email}</p>}
                {s.address && <p className="flex items-center gap-1.5"><MapPin size={12} className="text-slate-400" /> {s.address}</p>}
              </div>

              {s.categories?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3">
                  {s.categories.map(c => (
                    <span key={c} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full capitalize">{c}</span>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
                <Package size={12} /> {s.productCount} active product{s.productCount !== 1 ? 's' : ''}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
