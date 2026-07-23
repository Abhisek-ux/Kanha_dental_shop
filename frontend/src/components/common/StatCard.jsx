import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StatCard({ label, value, icon: Icon, change, up = true, color = 'sky', link }) {
  const colorMap = {
    sky:    { bg: 'bg-sky-50',    icon: 'text-sky-600',    badge: 'text-sky-700' },
    teal:   { bg: 'bg-teal-50',   icon: 'text-teal-600',   badge: 'text-teal-700' },
    violet: { bg: 'bg-violet-50', icon: 'text-violet-600', badge: 'text-violet-700' },
    amber:  { bg: 'bg-amber-50',  icon: 'text-amber-600',  badge: 'text-amber-700' },
    rose:   { bg: 'bg-rose-50',   icon: 'text-rose-600',   badge: 'text-rose-700' },
    emerald:{ bg: 'bg-emerald-50',icon: 'text-emerald-600',badge: 'text-emerald-700' },
  };
  const c = colorMap[color] || colorMap.sky;

  const Wrapper = link ? Link : 'div';

  return (
    <Wrapper to={link} className="card p-5 hover:shadow-md transition-all group cursor-default">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-11 h-11 ${c.bg} rounded-xl flex items-center justify-center`}>
          <Icon size={20} className={c.icon} />
        </div>
        {change && (
          <span className={`text-xs font-medium flex items-center gap-0.5 ${up ? 'text-teal-600 bg-teal-50' : 'text-rose-500 bg-rose-50'} px-2 py-0.5 rounded-full`}>
            {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{change}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-slate-800 mb-0.5">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </Wrapper>
  );
}
