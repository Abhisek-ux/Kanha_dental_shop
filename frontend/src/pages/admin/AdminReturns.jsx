import { useState, useEffect } from 'react';
import { RotateCcw, RefreshCw, Check, X, IndianRupee } from 'lucide-react';
import { returnService } from '../../services/index.js';
import toast from 'react-hot-toast';

const STATUS_TABS = ['pending', 'approved', 'rejected', 'refunded'];
const STATUS_META = {
  pending:  { badge: 'bg-amber-100 text-amber-700' },
  approved: { badge: 'bg-sky-100 text-sky-700' },
  rejected: { badge: 'bg-rose-100 text-rose-700' },
  refunded: { badge: 'bg-teal-100 text-teal-700' },
};

export default function AdminReturns() {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');
  const [processingId, setProcessingId] = useState(null);
  const [noteDraft, setNoteDraft] = useState({}); // id -> note text
  const [refundDraft, setRefundDraft] = useState({}); // id -> amount

  useEffect(() => {
    fetchReturns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const fetchReturns = async () => {
    setLoading(true);
    try {
      const data = await returnService.getAllReturns(tab);
      setReturns(data.returns || data.data?.returns || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, status) => {
    setProcessingId(id);
    try {
      const payload = { status, adminNote: noteDraft[id] || '' };
      if (status === 'refunded') payload.refundAmount = Number(refundDraft[id]) || undefined;
      await returnService.updateReturnStatus(id, payload);
      toast.success(`Return ${status}`);
      setReturns(prev => prev.filter(r => r._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update return');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="page-header">
        <h1 className="page-title">Returns & Refunds</h1>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        {STATUS_TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${
              tab === t ? 'border-sky-600 text-sky-600' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <RefreshCw size={24} className="animate-spin text-sky-500" />
        </div>
      ) : returns.length === 0 ? (
        <div className="card p-12 text-center text-slate-400">
          <RotateCcw size={28} className="mx-auto mb-2 opacity-50" />
          No {tab} return requests.
        </div>
      ) : (
        <div className="space-y-3">
          {returns.map(r => (
            <div key={r._id} className="card p-5">
              <div className="flex items-start justify-between mb-3 flex-wrap gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-800">{r.order?.orderId}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_META[r.status]?.badge}`}>
                      {r.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-0.5">{r.user?.name} · {r.user?.email} · {r.user?.phone}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Requested {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <span className="text-sm font-semibold text-slate-700">Order Total: ₹{r.order?.total?.toLocaleString()}</span>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 mb-3">
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1.5">Items to Return</p>
                {r.items.map((item, idx) => (
                  <p key={idx} className="text-sm text-slate-700">{item.name} × {item.qty}</p>
                ))}
                <p className="text-sm text-slate-600 mt-2"><span className="font-medium">Reason:</span> {r.reason}</p>
                {r.notes && <p className="text-sm text-slate-500 mt-1"><span className="font-medium">Notes:</span> {r.notes}</p>}
              </div>

              {r.status === 'pending' && (
                <div className="space-y-2">
                  <textarea
                    className="input-field text-sm"
                    rows={2}
                    placeholder="Add a note for the customer (optional)..."
                    value={noteDraft[r._id] || ''}
                    onChange={e => setNoteDraft(prev => ({ ...prev, [r._id]: e.target.value }))}
                  />
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => handleAction(r._id, 'approved')} disabled={processingId === r._id}
                      className="btn-primary text-sm py-2 px-4 flex items-center gap-1.5 disabled:opacity-60">
                      <Check size={14} /> Approve
                    </button>
                    <button onClick={() => handleAction(r._id, 'rejected')} disabled={processingId === r._id}
                      className="flex items-center gap-1.5 text-sm py-2 px-4 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-60">
                      <X size={14} /> Reject
                    </button>
                  </div>
                </div>
              )}

              {r.status === 'approved' && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <IndianRupee size={14} className="text-slate-400" />
                    <input
                      type="number"
                      className="input-field text-sm py-2 max-w-[160px]"
                      placeholder={`Refund amount (default: ₹${r.order?.total})`}
                      value={refundDraft[r._id] || ''}
                      onChange={e => setRefundDraft(prev => ({ ...prev, [r._id]: e.target.value }))}
                    />
                  </div>
                  <button onClick={() => handleAction(r._id, 'refunded')} disabled={processingId === r._id}
                    className="btn-primary text-sm py-2 px-4 flex items-center gap-1.5 disabled:opacity-60">
                    <IndianRupee size={14} /> Mark as Refunded
                  </button>
                </div>
              )}

              {r.status === 'refunded' && (
                <p className="text-sm text-teal-700 font-medium">Refunded ₹{r.refundAmount?.toLocaleString()} on {new Date(r.processedAt).toLocaleDateString('en-IN')}</p>
              )}
              {r.status === 'rejected' && r.adminNote && (
                <p className="text-sm text-slate-500">Note: {r.adminNote}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
