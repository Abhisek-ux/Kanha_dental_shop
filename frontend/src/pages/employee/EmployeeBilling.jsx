import { useState, useRef } from 'react';
import { Search, Plus, Minus, Trash2, Printer, CheckCircle, RefreshCw } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { billingService } from '../../services/index.js';
import toast from 'react-hot-toast';

export default function EmployeeBilling() {
  const { products } = useStore();
  const { user } = useAuth();
  const [search, setSearch]       = useState('');
  const [cart, setCart]           = useState([]);
  const [customer, setCustomer]   = useState({ name:'', phone:'' });
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [lastBill, setLastBill]   = useState(null);
  const [loading, setLoading]     = useState(false);
  const billRef = useRef();

  const filtered = search.length > 1
    ? products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || (p.brand||'').toLowerCase().includes(search.toLowerCase())).slice(0,6)
    : [];

  const addItem = (product) => {
    setCart(prev => {
      const exists = prev.find(i => (i._id||i.id) === (product._id||product.id));
      if (exists) return prev.map(i => (i._id||i.id)===(product._id||product.id) ? {...i,qty:i.qty+1} : i);
      return [...prev, {...product, qty:1}];
    });
    setSearch('');
  };

  const updateQty = (id, qty) => {
    if (qty < 1) { setCart(prev => prev.filter(i => (i._id||i.id)!==id)); return; }
    setCart(prev => prev.map(i => (i._id||i.id)===id ? {...i,qty} : i));
  };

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
    if (!cart.length)   { toast.error('Add items'); return; }
    setLoading(true);
    try {
      const data = await billingService.createBill({
        customerName:  customer.name,
        customerPhone: customer.phone,
        items: cart.map(i => ({ productId: i._id||i.id, qty: i.qty })),
        paymentMethod,
      });
      const bill = data.data?.bill || data.bill;
      setLastBill({ customer, ...bill });
      setCart([]);
      setCustomer({ name:'', phone:'' });
      toast.success('Bill created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create bill');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    const w = window.open('','_blank');
    w.document.write(`<html><head><title>Invoice</title><style>body{font-family:Arial;padding:20px;max-width:380px;margin:0 auto}h2{color:#0ea5e9;text-align:center}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:6px;font-size:12px}th{background:#f1f5f9}.right{text-align:right}.center{text-align:center}</style></head><body>${billRef.current?.innerHTML}</body></html>`);
    w.document.close(); w.print();
  };

  return (
    <div className="grid lg:grid-cols-5 gap-4">
      {/* Left: Search + Cart */}
      <div className="lg:col-span-3 space-y-4">
        <div className="card p-4">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input-field pl-9 text-sm" placeholder="Search product..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {filtered.length > 0 && (
            <div className="mt-2 border border-slate-200 rounded-xl overflow-hidden">
              {filtered.map(p => (
                <div key={p._id||p.id} onClick={() => addItem(p)}
                  className="flex items-center justify-between p-3 hover:bg-sky-50 cursor-pointer border-b border-slate-50 last:border-0">
                  <div>
                    <div className="text-sm font-medium">{p.name}</div>
                    <div className="text-xs text-slate-400">{p.brand} · Stk: {p.stock}</div>
                  </div>
                  <span className="text-sm font-bold text-sky-600">₹{p.price?.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="card p-4">
            <div className="space-y-2 mb-4">
              {cart.map(item => (
                <div key={item._id||item.id} className="flex items-center gap-3">
                  <div className="flex-1 text-sm">
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-slate-400">₹{item.price?.toLocaleString()}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateQty(item._id||item.id, item.qty-1)} className="w-6 h-6 bg-slate-100 rounded flex items-center justify-center hover:bg-slate-200"><Minus size={10}/></button>
                    <span className="w-7 text-center text-sm font-bold">{item.qty}</span>
                    <button onClick={() => updateQty(item._id||item.id, item.qty+1)} className="w-6 h-6 bg-slate-100 rounded flex items-center justify-center hover:bg-slate-200"><Plus size={10}/></button>
                  </div>
                  <span className="text-sm font-bold w-16 text-right">₹{calculateItemTotal(item).toLocaleString()}</span>
                  <button onClick={() => setCart(prev => prev.filter(i => (i._id||i.id)!==(item._id||item.id)))} className="text-rose-400"><Trash2 size={13}/></button>
                </div>
              ))}
            </div>
            <div className="border-t pt-3 space-y-1 text-sm">
              <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
              <div className="flex justify-between text-slate-500"><span>GST 18%</span><span>₹{gst.toLocaleString()}</span></div>
              <div className="flex justify-between font-bold text-base pt-1 border-t"><span>Total</span><span className="text-sky-600">₹{total.toLocaleString()}</span></div>
            </div>
          </div>
        )}
      </div>

      {/* Right: Customer + Print */}
      <div className="lg:col-span-2 space-y-4">
        <div className="card p-4 space-y-3">
          <h3 className="font-semibold text-slate-800">Customer</h3>
          <input className="input-field text-sm" placeholder="Name *" value={customer.name} onChange={e => setCustomer({...customer,name:e.target.value})} />
          <input className="input-field text-sm" placeholder="Phone" value={customer.phone} onChange={e => setCustomer({...customer,phone:e.target.value})} />
          <select className="input-field text-sm" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
            {['Cash','UPI','Card','COD'].map(m => <option key={m}>{m}</option>)}
          </select>
          <button onClick={handleCreateBill} disabled={loading||!cart.length}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <RefreshCw size={14} className="animate-spin"/> : <CheckCircle size={14}/>}
            {loading ? 'Creating...' : `Bill ₹${total.toLocaleString()}`}
          </button>
        </div>

        {lastBill && (
          <div className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-slate-800 text-sm">Last Bill</h3>
              <button onClick={handlePrint} className="btn-outline text-xs py-1 px-2 flex items-center gap-1">
                <Printer size={12}/> Print
              </button>
            </div>
            <div ref={billRef} className="text-xs">
              <div className="text-center mb-2">
                <h2 className="font-bold text-sky-600">Kanha Dental Shop</h2>
                <p className="text-slate-500">Invoice · {new Date().toLocaleString('en-IN')}</p>
              </div>
              <div className="border-t border-b border-dashed py-1 mb-2">
                <div>Customer: <strong>{lastBill.customer?.name}</strong></div>
                {lastBill.customer?.phone && <div>Phone: {lastBill.customer.phone}</div>}
                <div>Payment: {lastBill.paymentMethod}</div>
              </div>
              <table className="w-full mb-2">
                <thead><tr><th className="text-left">Item</th><th className="center">Qty</th><th className="right">Amt</th></tr></thead>
                <tbody>
                  {lastBill.items?.map((item,i) => (
                    <tr key={i}><td>{item.name}</td><td className="text-center">{item.qty}</td><td className="text-right">₹{(item.price*item.qty).toLocaleString()}</td></tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t pt-1">
                <div className="flex justify-between"><span>Subtotal</span><span>₹{lastBill.subtotal?.toLocaleString()}</span></div>
                <div className="flex justify-between"><span>GST</span><span>₹{lastBill.gst?.toLocaleString()}</span></div>
                <div className="flex justify-between font-bold"><span>TOTAL</span><span>₹{lastBill.total?.toLocaleString()}</span></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
