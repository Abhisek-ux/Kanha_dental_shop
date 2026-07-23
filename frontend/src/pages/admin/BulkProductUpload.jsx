import { useState, useRef } from 'react';
import {
  Upload, Plus, Trash2, Save, Download, AlertTriangle,
  CheckCircle, X, FileText, Package
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { categories } from '../../data/mockData.js';
import toast from 'react-hot-toast';

const EMPTY_ROW = { name: '', brand: '', category: 'materials', price: '', mrp: '', stock: '', description: '', image: '' };

const CSV_TEMPLATE = `name,brand,category,price,mrp,stock,description,image
ProGrip Handpiece,NSK,handpieces,4999,6500,50,High speed air turbine handpiece,
Composite Resin Kit,GC,materials,1299,1800,100,Light cured composite resin,
Nitrile Gloves Box,Ansell,disposables,299,350,500,Powder free nitrile gloves,`;

export default function BulkProductUpload() {
  const { addProduct, bulkAddProducts } = useStore();
  const [rows, setRows] = useState([{ ...EMPTY_ROW }]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [csvPreview, setCsvPreview] = useState([]);
  const [tab, setTab] = useState('manual');
  const fileRef = useRef();

  const addRow = () => setRows(prev => [...prev, { ...EMPTY_ROW }]);
  const removeRow = (i) => setRows(prev => prev.filter((_, idx) => idx !== i));
  const updateRow = (i, field, value) => {
    setRows(prev => prev.map((r, idx) => idx === i ? { ...r, [field]: value } : r));
  };

  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      const lines = text.trim().split('\n');
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      const parsed = lines.slice(1).map(line => {
        const vals = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
        const obj = {};
        headers.forEach((h, i) => { obj[h] = vals[i] || ''; });
        return obj;
      }).filter(r => r.name);
      setCsvPreview(parsed);
      toast.success(`${parsed.length} products parsed from CSV`);
    };
    reader.readAsText(file);
  };

  const downloadTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'product_template.csv'; a.click();
  };

  const handleManualSubmit = async () => {
    const valid = rows.filter(r => r.name && r.brand && r.price && r.mrp && r.stock);
    if (valid.length === 0) { toast.error('Fill at least one complete product row'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    try {
      const prepared = valid.map(r => ({
        ...r, price: +r.price, mrp: +r.mrp, stock: +r.stock,
        discount: Math.round((1 - +r.price / +r.mrp) * 100),
        tags: [], rating: 4.0, reviews: 0,
      }));
      if (prepared.length === 1) {
        await addProduct(prepared[0]);
        setResults({ success: true, count: 1 });
      } else {
        const res = await bulkAddProducts(prepared);
        setResults({ success: true, count: res.count || prepared.length });
      }
      setRows([{ ...EMPTY_ROW }]);
      toast.success(`${valid.length} product(s) added successfully!`);
    } catch (err) {
      toast.error('Failed to add products');
      setResults({ success: false, error: err.message });
    }
    setLoading(false);
  };

  const handleCSVSubmit = async () => {
    if (csvPreview.length === 0) { toast.error('Upload a CSV file first'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    try {
      const prepared = csvPreview.map(r => ({
        ...r, price: +r.price, mrp: +r.mrp, stock: +r.stock,
        discount: Math.round((1 - +r.price / +r.mrp) * 100),
        tags: [], rating: 4.0, reviews: 0,
      }));
      const res = await bulkAddProducts(prepared);
      setResults({ success: true, count: res.count || prepared.length });
      setCsvPreview([]);
      toast.success(`${prepared.length} products uploaded!`);
    } catch (err) {
      toast.error('Bulk upload failed'); setResults({ success: false, error: err.message });
    }
    setLoading(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-800">Bulk Product Upload</h2>
          <p className="text-sm text-slate-500 mt-0.5">Add multiple products at once — manually or via CSV</p>
        </div>
        <button onClick={downloadTemplate} className="btn-outline flex items-center gap-2 py-2 text-sm">
          <Download size={15} />Download CSV Template
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {[['manual', '✏️ Manual Entry'], ['csv', '📄 CSV Upload']].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${tab === id ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Results banner */}
      {results && (
        <div className={`flex items-center gap-3 p-4 rounded-xl border ${results.success ? 'bg-teal-50 border-teal-200' : 'bg-rose-50 border-rose-200'}`}>
          {results.success ? <CheckCircle size={20} className="text-teal-600" /> : <AlertTriangle size={20} className="text-rose-500" />}
          <div>
            <div className={`font-semibold text-sm ${results.success ? 'text-teal-800' : 'text-rose-700'}`}>
              {results.success ? `✅ ${results.count} products added successfully!` : `❌ Upload failed: ${results.error}`}
            </div>
          </div>
          <button onClick={() => setResults(null)} className="ml-auto text-slate-400 hover:text-slate-600"><X size={16} /></button>
        </div>
      )}

      {/* Manual Entry */}
      {tab === 'manual' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="table-header">
                <tr>
                  {['#', 'Product Name *', 'Brand *', 'Category *', 'Price (₹) *', 'MRP (₹) *', 'Discount', 'Stock *', 'Description', 'Image URL', ''].map(h => (
                    <th key={h} className="px-3 py-2.5 text-left whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rows.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-3 py-2 text-slate-400 text-xs font-mono">{i + 1}</td>
                    <td className="px-3 py-2 min-w-[160px]">
                      <input className="input-field py-1.5 text-xs" placeholder="Product name" value={row.name}
                        onChange={e => updateRow(i, 'name', e.target.value)} />
                    </td>
                    <td className="px-3 py-2 min-w-[100px]">
                      <input className="input-field py-1.5 text-xs" placeholder="Brand" value={row.brand}
                        onChange={e => updateRow(i, 'brand', e.target.value)} />
                    </td>
                    <td className="px-3 py-2 min-w-[130px]">
                      <select className="input-field py-1.5 text-xs" value={row.category}
                        onChange={e => updateRow(i, 'category', e.target.value)}>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-2 min-w-[90px]">
                      <input type="number" className="input-field py-1.5 text-xs" placeholder="0" value={row.price}
                        onChange={e => updateRow(i, 'price', e.target.value)} />
                    </td>
                    <td className="px-3 py-2 min-w-[90px]">
                      <input type="number" className="input-field py-1.5 text-xs" placeholder="0" value={row.mrp}
                        onChange={e => updateRow(i, 'mrp', e.target.value)} />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span className={`text-xs font-bold ${row.price && row.mrp ? 'text-rose-600' : 'text-slate-300'}`}>
                        {row.price && row.mrp ? `${Math.round((1 - +row.price / +row.mrp) * 100)}%` : '—'}
                      </span>
                    </td>
                    <td className="px-3 py-2 min-w-[80px]">
                      <input type="number" className="input-field py-1.5 text-xs" placeholder="0" value={row.stock}
                        onChange={e => updateRow(i, 'stock', e.target.value)} />
                    </td>
                    <td className="px-3 py-2 min-w-[150px]">
                      <input className="input-field py-1.5 text-xs" placeholder="Description..." value={row.description}
                        onChange={e => updateRow(i, 'description', e.target.value)} />
                    </td>
                    <td className="px-3 py-2 min-w-[130px]">
                      <input className="input-field py-1.5 text-xs" placeholder="https://..." value={row.image}
                        onChange={e => updateRow(i, 'image', e.target.value)} />
                    </td>
                    <td className="px-3 py-2">
                      <button onClick={() => removeRow(i)} disabled={rows.length === 1}
                        className="p-1 text-rose-400 hover:text-rose-600 disabled:opacity-30"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-slate-50">
            <button onClick={addRow} className="flex items-center gap-2 text-sky-600 hover:text-sky-700 text-sm font-medium">
              <Plus size={16} />Add Row
            </button>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">{rows.filter(r => r.name && r.price).length} / {rows.length} rows ready</span>
              <button onClick={handleManualSubmit} disabled={loading}
                className="btn-primary flex items-center gap-2 py-2 text-sm disabled:opacity-60">
                {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={15} />}
                Save All Products
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSV Upload */}
      {tab === 'csv' && (
        <div className="space-y-4">
          <div onClick={() => fileRef.current.click()}
            className="border-2 border-dashed border-sky-300 bg-sky-50 rounded-2xl p-12 text-center cursor-pointer hover:bg-sky-100 transition-colors group">
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleCSVUpload} />
            <Upload size={40} className="mx-auto mb-3 text-sky-400 group-hover:text-sky-500 transition-colors" />
            <div className="font-semibold text-slate-700 mb-1">Click to upload CSV file</div>
            <div className="text-sm text-slate-500 mb-3">Supports .csv format • Max 500 products</div>
            <div className="inline-block bg-white text-sky-600 border border-sky-200 rounded-xl px-4 py-1.5 text-sm font-medium">
              Choose File
            </div>
          </div>

          {csvPreview.length > 0 && (
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText size={16} className="text-sky-500" />
                  <span className="font-semibold text-slate-800">{csvPreview.length} products ready to upload</span>
                </div>
                <button onClick={() => setCsvPreview([])} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
              </div>
              <div className="overflow-x-auto max-h-72">
                <table className="w-full text-xs">
                  <thead className="table-header sticky top-0">
                    <tr>{['Name', 'Brand', 'Category', 'Price', 'MRP', 'Discount', 'Stock'].map(h => (
                      <th key={h} className="px-4 py-2 text-left">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {csvPreview.map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="px-4 py-2 font-medium text-slate-800">{row.name}</td>
                        <td className="px-4 py-2 text-slate-600">{row.brand}</td>
                        <td className="px-4 py-2 text-slate-600">{row.category}</td>
                        <td className="px-4 py-2 font-semibold text-slate-800">₹{row.price}</td>
                        <td className="px-4 py-2 text-slate-400">₹{row.mrp}</td>
                        <td className="px-4 py-2 text-rose-600 font-medium">
                          {row.price && row.mrp ? `${Math.round((1 - +row.price / +row.mrp) * 100)}%` : '—'}
                        </td>
                        <td className="px-4 py-2 text-slate-600">{row.stock}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-slate-100 flex justify-end">
                <button onClick={handleCSVSubmit} disabled={loading}
                  className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60">
                  {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Package size={15} />}
                  Upload {csvPreview.length} Products
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
