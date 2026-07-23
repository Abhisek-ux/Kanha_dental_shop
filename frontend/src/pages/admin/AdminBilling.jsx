import { useState, useRef } from 'react';
import { Search, Plus, Minus, Trash2, Printer, CheckCircle, RefreshCw } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { billingService } from '../../services/index.js';
import toast from 'react-hot-toast';

export default function AdminBilling() {
  const { products } = useStore();
  const { user } = useAuth();
  const [search, setSearch]       = useState('');
  const [cart, setCart]           = useState([]);
  const [customer, setCustomer]   = useState({ name:'', phone:'', address:'' });
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [lastBill, setLastBill]   = useState(null);
  const [loading, setLoading]     = useState(false);
  const billRef = useRef();

  const filtered = search.length > 1
    ? products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || (p.brand||'').toLowerCase().includes(search.toLowerCase())).slice(0,8)
    : [];

  const addItem = (product) => {
    setCart(prev => {
      const exists = prev.find(i => (i._id||i.id) === (product._id||product.id));
      if (exists) return prev.map(i => (i._id||i.id)===(product._id||product.id) ? {...i, qty: i.qty+1} : i);
      return [...prev, { ...product, qty:1 }];
    });
    setSearch('');
  };

  const updateQty = (id, qty) => {
    if (qty < 1) return removeItem(id);
    setCart(prev => prev.map(i => (i._id||i.id)===id ? {...i,qty} : i));
  };

  const removeItem = (id) => setCart(prev => prev.filter(i => (i._id||i.id)!==id));

  const calculateItemTotal = (item) => {
    if (!item.bulkPricing || item.bulkPricing.length === 0) return item.price * item.qty;
    const sorted = [...item.bulkPricing].sort((a, b) => a.minQty - b.minQty);
    let matchedTier = null;
    for (const tier of sorted) {
      if (item.qty >= tier.minQty && (!tier.maxQty || item.qty <= tier.maxQty)) matchedTier = tier;
    }
    const unitPrice = matchedTier ? matchedTier.price : item.price;
    return unitPrice * item.qty;
  };

  const subtotal = cart.reduce((s,i) => s + calculateItemTotal(i), 0);
  const gst      = Math.round(subtotal * 0.18);
  const total    = subtotal + gst;

  const handleCreateBill = async () => {
    if (!customer.name) { toast.error('Enter customer name'); return; }
    if (cart.length === 0) { toast.error('Add items to bill'); return; }
    setLoading(true);
    try {
      const data = await billingService.createBill({
        customerName:    customer.name,
        customerPhone:   customer.phone,
        customerAddress: customer.address,
        items: cart.map(i => ({ productId: i._id||i.id, qty: i.qty })),
        paymentMethod,
      });
      const bill = data.data?.bill || data.bill;
      setLastBill({ customer, ...bill });
      setCart([]);
      setCustomer({ name:'', phone:'', address:'' });
      toast.success('Bill created successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create bill');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    const content = billRef.current?.innerHTML;
    const win = window.open('','_blank');
    win.document.write(`<html><head><title>Invoice</title><style>body{font-family:Arial,sans-serif;padding:24px;max-width:400px;margin:0 auto}h2{color:#0ea5e9}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #ddd;padding:8px;text-align:left;font-size:13px}th{background:#f1f5f9}.total{font-weight:bold;font-size:16px}</style></head><body>${content}</body></html>`);
    win.document.close();
    win.print();
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Product Search */}
      <div className="lg:col-span-2 space-y-4">
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-3">Search Products</h3>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input-field pl-9" placeholder="Search by name or brand..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {filtered.length > 0 && (
            <div className="mt-2 border border-slate-200 rounded-xl overflow-hidden">
              {filtered.map(p => (
                <div key={p._id||p.id} onClick={() => addItem(p)}
                  className="flex items-center justify-between p-3 hover:bg-sky-50 cursor-pointer border-b border-slate-100 last:border-0 transition-colors">
                  <div>
                    <div className="text-sm font-medium text-slate-800">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.brand} · Stock: {p.stock}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-sky-600">₹{p.price?.toLocaleString()}</div>
                    <Plus size={14} className="ml-auto text-sky-600" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart */}
        {cart.length > 0 && (
          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 mb-3">Bill Items</h3>
            <div className="space-y-3">
              {cart.map(item => (
                <div key={item._id||item.id} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-slate-800">{item.name}</div>
                    <div className="text-xs text-slate-500">₹{item.price?.toLocaleString()} each</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(item._id||item.id, item.qty-1)} className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"><Minus size={12}/></button>
                    <span className="w-8 text-center text-sm font-bold">{item.qty}</span>
                    <button onClick={() => updateQty(item._id||item.id, item.qty+1)} className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"><Plus size={12}/></button>
                  </div>
                  <div className="text-sm font-bold w-20 text-right">₹{calculateItemTotal(item).toLocaleString()}</div>
                  <button onClick={() => removeItem(item._id||item.id)} className="text-rose-400 hover:text-rose-600"><Trash2 size={14}/></button>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-1 text-sm">
              <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
              <div className="flex justify-between text-slate-600"><span>GST (18%)</span><span>₹{gst.toLocaleString()}</span></div>
              <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t border-slate-100"><span>Total</span><span className="text-sky-600">₹{total.toLocaleString()}</span></div>
            </div>
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div className="space-y-4">
        {/* Customer Info */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-3">Customer Details</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Name *</label>
              <input className="input-field text-sm" value={customer.name} onChange={e => setCustomer({...customer,name:e.target.value})} placeholder="Customer name" />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Phone</label>
              <input className="input-field text-sm" value={customer.phone} onChange={e => setCustomer({...customer,phone:e.target.value})} placeholder="Mobile number" />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Address</label>
              <input className="input-field text-sm" value={customer.address} onChange={e => setCustomer({...customer,address:e.target.value})} placeholder="Address (optional)" />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Payment Method</label>
              <select className="input-field text-sm" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                {['Cash','UPI','Card','COD'].map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <button onClick={handleCreateBill} disabled={loading || cart.length===0}
            className="btn-primary w-full mt-4 flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <RefreshCw size={16} className="animate-spin"/> : <CheckCircle size={16}/>}
            {loading ? 'Creating...' : `Create Bill — ₹${total.toLocaleString()}`}
          </button>
        </div>

        {/* Last Bill / Print */}
        {lastBill && (
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-800">Last Bill</h3>
              <button onClick={handlePrint} className="btn-outline text-xs py-1.5 flex items-center gap-1">
                <Printer size={13}/> Print
              </button>
            </div>
            <div ref={billRef} className="text-sm">
              <div className="text-center mb-4">
                <h2 className="text-lg font-bold text-sky-600">Kanha Dental Shop</h2>
                <p className="text-xs text-slate-500">Invoice #{lastBill.invoiceNo || lastBill.orderId || 'BILL'}</p>
                <p className="text-xs text-slate-500">{new Date().toLocaleString('en-IN')}</p>
              </div>
              <div className="border-t border-b border-dashed border-slate-300 py-2 mb-3">
                <div className="text-xs"><strong>Customer:</strong> {lastBill.customer?.name}</div>
                {lastBill.customer?.phone && <div className="text-xs"><strong>Phone:</strong> {lastBill.customer.phone}</div>}
                <div className="text-xs"><strong>Payment:</strong> {lastBill.paymentMethod}</div>
              </div>
              <table className="w-full text-xs mb-3">
                <thead><tr className="border-b"><th className="text-left py-1">Item</th><th className="text-center">Qty</th><th className="text-right">Amt</th></tr></thead>
                <tbody>
                  {lastBill.items?.map((item,i) => (
                    <tr key={i} className="border-b border-dashed border-slate-100">
                      <td className="py-1">{item.name}</td>
                      <td className="text-center">{item.qty}</td>
                      <td className="text-right">₹{(item.price*item.qty).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-slate-300 pt-2 space-y-1">
                <div className="flex justify-between text-xs"><span>Subtotal</span><span>₹{lastBill.subtotal?.toLocaleString()}</span></div>
                <div className="flex justify-between text-xs"><span>GST(18%)</span><span>₹{lastBill.gst?.toLocaleString()}</span></div>
                <div className="flex justify-between font-bold"><span>TOTAL</span><span>₹{lastBill.total?.toLocaleString()}</span></div>
              </div>
              <p className="text-center text-xs text-slate-400 mt-3">Thank you for your business!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
