import { useState } from 'react';
import { TrendingDown, TrendingUp, History, IndianRupee, User, Calendar } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function PriceHistoryModal({ open, onClose, product }) {
  if (!product) return null;

  const history = product.priceHistory || [
    { price: product.price, mrp: product.mrp, changedAt: product.createdAt || new Date().toISOString(), note: 'Current price', changedBy: { name: 'System' } }
  ];

  const chartData = history.map((h, i) => ({
    index: i + 1,
    price: h.price,
    mrp: h.mrp,
    date: h.changedAt ? new Date(h.changedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : `Entry ${i + 1}`,
  }));

  const currentPrice = product.price;
  const firstPrice   = history[0]?.price || currentPrice;
  const priceChange  = currentPrice - firstPrice;
  const pctChange    = firstPrice > 0 ? ((priceChange / firstPrice) * 100).toFixed(1) : 0;

  return (
    <Modal open={open} onClose={onClose} title="Price History" size="lg">
      <div className="space-y-5">
        {/* Product info */}
        <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
          <img src={product.image} alt={product.name} className="w-14 h-14 object-cover rounded-xl bg-slate-200"
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=100&q=80'; }} />
          <div className="flex-1">
            <div className="font-semibold text-slate-800">{product.name}</div>
            <div className="text-sm text-slate-500">{product.brand} · {history.length} price changes</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-slate-800">₹{currentPrice?.toLocaleString()}</div>
            <div className={`text-sm font-medium flex items-center gap-1 justify-end ${priceChange > 0 ? 'text-rose-500' : priceChange < 0 ? 'text-teal-600' : 'text-slate-400'}`}>
              {priceChange > 0 ? <TrendingUp size={14} /> : priceChange < 0 ? <TrendingDown size={14} /> : null}
              {priceChange !== 0 ? `${priceChange > 0 ? '+' : ''}₹${Math.abs(priceChange).toLocaleString()} (${pctChange}%)` : 'No change'}
            </div>
          </div>
        </div>

        {/* Price chart */}
        {chartData.length > 1 && (
          <div className="card p-4">
            <h4 className="text-sm font-semibold text-slate-700 mb-3">Price Trend</h4>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={chartData}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                <Tooltip formatter={(v, name) => [`₹${v.toLocaleString()}`, name === 'price' ? 'Selling Price' : 'MRP']}
                  contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="price" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 4, fill: '#0ea5e9' }} name="price" />
                <Line type="monotone" dataKey="mrp" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="mrp" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* History table */}
        <div>
          <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <History size={15} className="text-sky-500" />Change Log
          </h4>
          <div className="space-y-2">
            {[...history].reverse().map((entry, i) => (
              <div key={i} className={`p-3 rounded-xl border ${i === 0 ? 'border-sky-200 bg-sky-50' : 'border-slate-100 bg-slate-50'}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-sm font-bold text-slate-800">₹{entry.price?.toLocaleString()}</span>
                      <span className="text-xs text-slate-400">MRP: ₹{entry.mrp?.toLocaleString()}</span>
                      {entry.price && entry.mrp && (
                        <span className="badge bg-rose-100 text-rose-600 text-xs">{Math.round((1 - entry.price / entry.mrp) * 100)}% off</span>
                      )}
                      {i === 0 && <span className="badge bg-sky-100 text-sky-700 text-xs">Current</span>}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><Calendar size={11} />
                        {entry.changedAt ? new Date(entry.changedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                      </span>
                      {entry.changedBy?.name && (
                        <span className="flex items-center gap-1"><User size={11} />{entry.changedBy.name}</span>
                      )}
                    </div>
                    {entry.note && <div className="text-xs text-slate-600 mt-1 italic">"{entry.note}"</div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
