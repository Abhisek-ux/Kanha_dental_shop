import { useState } from 'react';
import { X, RotateCcw } from 'lucide-react';
import { returnService } from '../services/index.js';
import toast from 'react-hot-toast';

const REASONS = [
  'Received damaged item',
  'Wrong item received',
  'Item not as described',
  'Quality not as expected',
  'No longer needed',
  'Other',
];

export default function RequestReturnModal({ order, onClose, onSubmitted }) {
  const [selectedItems, setSelectedItems] = useState({}); // productId -> true/false
  const [reason, setReason] = useState(REASONS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleItem = (item) => {
    const key = item.product?._id || item.product || item.name;
    setSelectedItems(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const items = (order.items || [])
      .filter(item => selectedItems[item.product?._id || item.product || item.name])
      .map(item => ({ product: item.product?._id || item.product, name: item.name, qty: item.qty, reason }));

    if (items.length === 0) {
      toast.error('Select at least one item to return');
      return;
    }

    setSubmitting(true);
    try {
      await returnService.createReturnRequest({
        orderId: order._id || order.id,
        items,
        reason,
        notes,
      });
      toast.success('Return request submitted');
      onSubmitted && onSubmitted();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit return request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <RotateCcw size={18} className="text-sky-600" /> Request Return
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Which items would you like to return?</label>
            <div className="space-y-2">
              {(order.items || []).map((item, idx) => {
                const key = item.product?._id || item.product || item.name;
                return (
                  <label key={idx} className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <input type="checkbox" checked={!!selectedItems[key]} onChange={() => toggleItem(item)} className="rounded" />
                    <img src={item.image} alt="" className="w-9 h-9 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{item.name}</p>
                      <p className="text-xs text-slate-400">Qty: {item.qty}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Reason for return</label>
            <select value={reason} onChange={e => setReason(e.target.value)} className="input-field">
              {REASONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Additional notes (optional)</label>
            <textarea className="input-field" rows={3} value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Any extra detail that would help us process this faster..." maxLength={500} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1 disabled:opacity-60">
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
