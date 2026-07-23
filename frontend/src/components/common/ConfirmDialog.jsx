import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Delete', danger = true }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-slide-up">
        <div className={`w-12 h-12 ${danger ? 'bg-rose-100' : 'bg-amber-100'} rounded-2xl flex items-center justify-center mb-4 mx-auto`}>
          <AlertTriangle size={22} className={danger ? 'text-rose-600' : 'text-amber-600'} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 text-center mb-2">{title}</h3>
        <p className="text-sm text-slate-500 text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 btn-outline py-2">Cancel</button>
          <button onClick={() => { onConfirm(); onClose(); }}
            className={`flex-1 py-2 rounded-xl font-medium text-white transition-colors ${danger ? 'bg-rose-500 hover:bg-rose-600' : 'bg-amber-500 hover:bg-amber-600'}`}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
