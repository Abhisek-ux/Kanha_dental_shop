import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AlertTriangle, Package, Search, Save, X, Plus, Minus, RefreshCw, Download, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import api from '../../services/api.js';
import { exportService } from '../../services/index.js';
import toast from 'react-hot-toast';

const filters = ['all', 'in_stock', 'low_stock', 'out_of_stock'];

export default function AdminInventory() {
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith('/superadmin') ? '/superadmin' : '/admin';
  const { products, setProducts } = useStore();
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('all');
  const [editing, setEditing]   = useState(null); // { id, stock, operation }
  const [saving, setSaving]     = useState(null);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportService.exportInventory();
      toast.success('Inventory exported');
    } catch (err) {
      toast.error('Export failed');
    } finally {
      setExporting(false);
    }
  };

  const filtered = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                        (p.brand||'').toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filter === 'in_stock')    return p.stock > 10;
    if (filter === 'low_stock')   return p.stock > 0 && p.stock <= 10;
    if (filter === 'out_of_stock') return p.stock === 0;
    return true;
  });

  const counts = {
    all:           products.length,
    in_stock:      products.filter(p => p.stock > 10).length,
    low_stock:     products.filter(p => p.stock > 0 && p.stock <= 10).length,
    out_of_stock:  products.filter(p => p.stock === 0).length,
  };

  const handleSaveStock = async (product) => {
    if (!editing) return;
    const id = product._id || product.id;
    setSaving(id);
    try {
      const { data } = await api.patch(`/products/${id}/stock`, {
        stock: Number(editing.value),
        operation: editing.operation,
      });
      const updated = data.data?.product || data.product;
      setProducts(prev => prev.map(p =>
        (p._id||p.id) === id ? { ...p, stock: updated?.stock ?? Number(editing.value) } : p
      ));
      toast.success('Stock updated!');
      setEditing(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update stock');
    } finally {
      setSaving(null);
    }
  };

  const totalValue = products.reduce((s, p) => s + (p.price || 0) * (p.stock || 0), 0);

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Products',   value: counts.all,           icon: Package,      iconText: 'text-sky-500',   valueText: 'text-sky-600' },
          { label: 'In Stock',         value: counts.in_stock,      icon: Package,      iconText: 'text-teal-500',  valueText: 'text-teal-600' },
          { label: 'Low Stock (≤10)',  value: counts.low_stock,     icon: AlertTriangle,iconText: 'text-amber-500', valueText: 'text-amber-600' },
          { label: 'Out of Stock',     value: counts.out_of_stock,  icon: AlertTriangle,iconText: 'text-rose-500',  valueText: 'text-rose-600' },
        ].map(({ label, value, icon: Icon, iconText, valueText }) => (
          <div key={label} className="card p-4">
            <Icon size={20} className={`${iconText} mb-2`} />
            <div className={`text-2xl font-bold ${valueText}`}>{value}</div>
            <div className="text-sm text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Inventory Value */}
      <div className="card p-4 bg-gradient-to-r from-sky-50 to-teal-50 border border-sky-200">
        <div className="flex items-center justify-between">
          <span className="text-slate-600 font-medium">Total Inventory Value</span>
          <span className="text-2xl font-bold text-sky-700">₹{totalValue.toLocaleString()}</span>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex gap-3 flex-wrap items-center">
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                filter === f ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}>
              {f.replace('_', ' ')} ({counts[f]})
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input-field pl-9 py-2 text-sm" placeholder="Search products..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={handleExport} disabled={exporting} className="btn-outline py-2 px-3 flex items-center gap-1.5 text-sm disabled:opacity-60 shrink-0">
          <Download size={14} className={exporting ? 'animate-pulse' : ''} /> Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
                {['Product', 'Category', 'Price', 'Stock', 'Status', 'Update Stock'].map(h => (
                  <th key={h} className="text-left py-3 px-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400">No products found</td></tr>
              ) : filtered.map(p => {
                const id = p._id || p.id;
                const isEditing = editing?.id === id;
                const isSaving = saving === id;
                const stockStatus = p.stock === 0 ? 'out' : p.stock <= 10 ? 'low' : 'ok';
                return (
                  <tr key={id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img src={p.image || p.images?.[0]} alt={p.name}
                          className="w-10 h-10 object-cover rounded-lg bg-slate-100"
                          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=100&q=80'; }} />
                        <div>
                          <div className="font-medium text-slate-800 line-clamp-1">{p.name}</div>
                          <div className="text-xs text-slate-400">{p.brand}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-500 capitalize">{p.category}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">₹{p.price?.toLocaleString()}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">{p.stock}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        stockStatus === 'out' ? 'bg-rose-100 text-rose-700' :
                        stockStatus === 'low' ? 'bg-amber-100 text-amber-700' :
                        'bg-teal-100 text-teal-700'
                      }`}>
                        {stockStatus === 'out' ? 'Out of Stock' : stockStatus === 'low' ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <select value={editing.operation} onChange={e => setEditing({...editing, operation: e.target.value})}
                            className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
                            <option value="set">Set to</option>
                            <option value="add">Add</option>
                            <option value="subtract">Subtract</option>
                          </select>
                          <input type="number" min="0" value={editing.value}
                            onChange={e => setEditing({...editing, value: e.target.value})}
                            className="w-20 text-sm border border-slate-200 rounded-lg px-2 py-1.5 text-center" />
                          <button onClick={() => handleSaveStock(p)} disabled={isSaving}
                            className="p-1.5 bg-teal-500 text-white rounded-lg hover:bg-teal-600">
                            {isSaving ? <RefreshCw size={13} className="animate-spin"/> : <Save size={13}/>}
                          </button>
                          <button onClick={() => setEditing(null)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
                            <X size={13}/>
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button onClick={() => setEditing({ id, value: p.stock, operation: 'set' })}
                            className="text-xs px-3 py-1.5 border border-slate-200 rounded-lg hover:border-sky-400 hover:text-sky-600 transition-colors">
                            Edit Stock
                          </button>
                          {stockStatus !== 'ok' && (
                            <button onClick={() => navigate(`${basePath}/purchase-orders`, { state: { reorderProduct: p } })}
                              className="text-xs px-3 py-1.5 border border-amber-200 text-amber-700 rounded-lg hover:bg-amber-50 transition-colors flex items-center gap-1">
                              <Truck size={12} /> Reorder
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
