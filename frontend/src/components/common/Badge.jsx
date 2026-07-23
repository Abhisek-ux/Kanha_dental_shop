const variants = {
  success:  'bg-teal-100 text-teal-700',
  warning:  'bg-amber-100 text-amber-700',
  danger:   'bg-rose-100 text-rose-700',
  info:     'bg-sky-100 text-sky-700',
  neutral:  'bg-slate-100 text-slate-600',
  purple:   'bg-violet-100 text-violet-700',
  orange:   'bg-orange-100 text-orange-700',
};

export default function Badge({ label, variant = 'neutral', className = '' }) {
  return (
    <span className={`badge ${variants[variant] || variants.neutral} ${className}`}>
      {label}
    </span>
  );
}

export const statusBadge = (status) => {
  const map = {
    processing: 'warning', confirmed: 'info', shipped: 'info',
    delivered: 'success', cancelled: 'danger',
    present: 'success', late: 'warning', absent: 'danger',
    active: 'success', inactive: 'danger',
    paid: 'success', pending: 'warning', failed: 'danger',
    superadmin: 'purple', admin: 'info', employee: 'orange', user: 'neutral',
  };
  return <Badge label={status} variant={map[status] || 'neutral'} className="capitalize" />;
};
