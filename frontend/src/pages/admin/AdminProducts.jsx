import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, Save, Package, History, IndianRupee, Upload, Layers } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { categories } from '../../data/mockData.js';
import PriceHistoryModal from '../../components/admin/PriceHistoryModal.jsx';
import UpdatePriceModal from '../../components/admin/UpdatePriceModal.jsx';
import BulkPricingModal from '../../components/admin/BulkPricingModal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import ImageUpload from '../../components/ImageUpload.jsx';
import QAInbox from '../../components/admin/QAInbox.jsx';
import { supplierService } from '../../services/index.js';
import toast from 'react-hot-toast';

const emptyForm = { name:'', brand:'', category:'materials', price:'', mrp:'', stock:'', description:'', image:'', discount:0, supplier:'' };

export default function AdminProducts() {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const location = useLocation();
  const basePath = location.pathname.startsWith('/superadmin') ? '/superadmin' : '/admin';
  const [search, setSearch]         = useState('');
  const [catFilter, setCatFilter]   = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm]             = useState(emptyForm);
  const [priceHistoryProduct, setPriceHistoryProduct] = useState(null);
  const [updatePriceProduct, setUpdatePriceProduct]   = useState(null);
  const [bulkPricingProduct, setBulkPricingProduct]   = useState(null);
  const [confirmDelete, setConfirmDelete]             = useState(null);
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    supplierService.getSuppliers().then(data => {
      setSuppliers(data.suppliers || data.data?.suppliers || []);
    }).catch(() => {});
  }, []);

  const filtered = products.filter(p =>
    (p.name?.toLowerCase().includes(search.toLowerCase()) || p.brand?.toLowerCase().includes(search.toLowerCase())) &&
    (!catFilter || p.category === catFilter)
  );

  const openAdd  = () => { setForm(emptyForm); setEditProduct(null); setShowModal(true); };
  const openEdit = (p) => { setForm({ ...p, price: String(p.price), mrp: String(p.mrp), stock: String(p.stock) }); setEditProduct(p); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = { ...form, price: +form.price, mrp: +form.mrp, stock: +form.stock,
      supplier: form.supplier || null,
      discount: +form.mrp > 0 ? Math.round((1 - +form.price / +form.mrp) * 100) : 0 };
    if (editProduct) { await updateProduct(editProduct._id || editProduct.id, data); toast.success('Product updated!'); }
    else { await addProduct(data); toast.success('Product added!'); }
    setShowModal(false);
  };

  return (
    <div className="space-y-4">
      <QAInbox />

      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input-field pl-9 py-2 text-sm" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-field py-2 w-44 text-sm" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div className="flex gap-2 ml-auto">
          <Link to={`${basePath}/bulk-upload`} className="btn-outline flex items-center gap-2 py-2 text-sm">
            <Upload size={15} />Bulk Upload
          </Link>
          <button onClick={openAdd} className="btn-primary flex items-center gap-2 py-2 text-sm">
            <Plus size={16} />Add Product
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total', value: products.length, border: 'border-slate-400' },
          { label: 'In Stock', value: products.filter(p => p.stock > 10).length, border: 'border-teal-400' },
          { label: 'Low Stock', value: products.filter(p => p.stock > 0 && p.stock <= 10).length, border: 'border-amber-400' },
          { label: 'Out of Stock', value: products.filter(p => p.stock === 0).length, border: 'border-rose-400' },
        ].map(({ label, value, border }) => (
          <div key={label} className={`card p-3 text-center border-t-2 ${border}`}>
            <div className="text-xl font-bold text-slate-800">{value}</div>
            <div className="text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="table-header">
            <tr>{['Product', 'Category', 'Price', 'MRP', 'Discount', 'Stock', 'Actions'].map(h => (
              <th key={h} className="px-4 py-3 text-left">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map(p => (
              <tr key={p._id || p.id} className={`hover:bg-slate-50 transition-colors ${p.stock === 0 ? 'bg-rose-50/20' : p.stock <= 10 ? 'bg-amber-50/20' : ''}`}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt={p.name} className="w-10 h-10 object-cover rounded-lg bg-slate-100"
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=100&q=80'; }} />
                    <div>
                      <div className="text-sm font-medium text-slate-800 max-w-[200px] truncate">{p.name}</div>
                      <div className="text-xs text-slate-500">{p.brand}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="badge bg-sky-100 text-sky-700 text-xs capitalize">
                    {categories.find(c => c.id === p.category)?.name?.split(' ')[0] || p.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm font-bold text-slate-800">₹{p.price?.toLocaleString()}</td>
                <td className="px-4 py-3 text-sm text-slate-400 line-through">₹{p.mrp?.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span className="badge bg-rose-100 text-rose-600 text-xs">{p.discount}% off</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`badge text-xs ${p.stock === 0 ? 'bg-rose-100 text-rose-700' : p.stock <= 10 ? 'bg-amber-100 text-amber-700' : 'bg-teal-100 text-teal-700'}`}>
                    {p.stock === 0 ? 'Out of Stock' : `${p.stock} units`}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    <button onClick={() => openEdit(p)} title="Edit" className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"><Edit2 size={14} /></button>
                    <button onClick={() => setUpdatePriceProduct(p)} title="Update Price" className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"><IndianRupee size={14} /></button>
                    <button onClick={() => setBulkPricingProduct(p)} title="Bulk Pricing" className="p-1.5 text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"><Layers size={14} /></button>
                    <button onClick={() => setPriceHistoryProduct(p)} title="Price History" className="p-1.5 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"><History size={14} /></button>
                    <button onClick={() => setConfirmDelete(p)} title="Delete" className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400 flex flex-col items-center gap-2">
            <Package size={40} className="text-slate-200" />No products found
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h2 className="font-display font-bold text-lg text-slate-800">{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-xl"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm text-slate-600 mb-1">Product Name *</label>
                  <input className="input-field" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. ProGrip Air Turbine Handpiece" />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Brand *</label>
                  <input className="input-field" required value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} placeholder="e.g. NSK" />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Category *</label>
                  <select className="input-field" required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Supplier</label>
                  <select className="input-field" value={form.supplier || ''} onChange={e => setForm({ ...form, supplier: e.target.value })}>
                    <option value="">— None —</option>
                    {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Selling Price (₹) *</label>
                  <input type="number" className="input-field" required min="1" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">MRP (₹) *</label>
                  <input type="number" className="input-field" required min="1" value={form.mrp} onChange={e => setForm({ ...form, mrp: e.target.value })} />
                </div>
                {form.price && form.mrp && (
                  <div className="col-span-2 p-3 bg-sky-50 rounded-xl text-sm text-sky-700 flex items-center gap-2">
                    <IndianRupee size={15} />
                    Discount: <strong>{Math.round((1 - +form.price / +form.mrp) * 100)}%</strong>
                    &nbsp;· Customer saves: <strong>₹{(+form.mrp - +form.price).toLocaleString()}</strong>
                  </div>
                )}
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Stock Quantity *</label>
                  <input type="number" className="input-field" required min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />
                </div>
                <div>
                  <ImageUpload
                    label="Product Image"
                    currentImage={form.image}
                    onUploadSuccess={(url) => setForm({ ...form, image: url })}
                  />
                  <input
                    className="input-field mt-2 text-xs"
                    value={form.image}
                    onChange={e => setForm({ ...form, image: e.target.value })}
                    placeholder="Or paste image URL..."
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm text-slate-600 mb-1">Description</label>
                  <textarea className="input-field" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2">
                  <Save size={16} />{editProduct ? 'Update' : 'Add'} Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PriceHistoryModal open={!!priceHistoryProduct} onClose={() => setPriceHistoryProduct(null)} product={priceHistoryProduct} />
      <UpdatePriceModal  open={!!updatePriceProduct}  onClose={() => setUpdatePriceProduct(null)}  product={updatePriceProduct} />
      <BulkPricingModal  open={!!bulkPricingProduct}  onClose={() => setBulkPricingProduct(null)}  product={bulkPricingProduct} />
      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => { deleteProduct(confirmDelete._id || confirmDelete.id); toast.success('Product deleted'); }}
        title="Delete Product"
        message={`Delete "${confirmDelete?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Product"
      />
    </div>
  );
}
