import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, CheckCircle, ShoppingBag, Calendar, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { attendanceService, orderService } from '../../services/index.js';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [todayAtt, setTodayAtt]     = useState(null);
  const [summary, setSummary]       = useState({ present: 0, late: 0, total: 0 });
  const [ordersToday, setOrdersToday] = useState(0);
  const [loading, setLoading]       = useState(true);

  const now   = new Date();
  const hour  = now.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const todayStr = now.toISOString().split('T')[0];

  useEffect(() => {
    const load = async () => {
      try {
        const [attData, ordData] = await Promise.all([
          attendanceService.getMyAttendance(),
          orderService.getAllOrders({ limit: 100 }),
        ]);
        const records = attData.data?.records || attData.records || [];
        const today   = records.find(r => r.date?.startsWith(todayStr));
        setTodayAtt(today || null);
        setSummary({
          present: records.filter(r => r.status === 'present').length,
          late:    records.filter(r => r.status === 'late').length,
          total:   records.length,
        });
        const allOrders = ordData.data || ordData.orders || [];
        setOrdersToday(allOrders.filter(o => o.createdAt?.startsWith(todayStr) || o.date?.startsWith(todayStr)).length);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = [
    { label: "Today's Status",  value: todayAtt?.status ? todayAtt.status.charAt(0).toUpperCase() + todayAtt.status.slice(1) : 'Not Checked In', icon: CheckCircle, colorKey: todayAtt?.checkIn ? 'teal' : 'slate' },
    { label: 'Check-in Time',   value: todayAtt?.checkIn  || '—',  icon: Clock,       colorKey: 'sky' },
    { label: 'Check-out Time',  value: todayAtt?.checkOut || '—',  icon: Clock,       colorKey: 'violet' },
    { label: 'Days Present',    value: summary.present,              icon: Calendar,    colorKey: 'amber' },
    { label: 'Days Late',       value: summary.late,                 icon: TrendingUp,  colorKey: 'rose' },
    { label: "Today's Orders",  value: ordersToday,                  icon: ShoppingBag, colorKey: 'sky' },
  ];

  const statColorClasses = {
    teal:   { icon: 'text-teal-500',   value: 'text-teal-700' },
    slate:  { icon: 'text-slate-500',  value: 'text-slate-700' },
    sky:    { icon: 'text-sky-500',    value: 'text-sky-700' },
    violet: { icon: 'text-violet-500', value: 'text-violet-700' },
    amber:  { icon: 'text-amber-500',  value: 'text-amber-700' },
    rose:   { icon: 'text-rose-500',   value: 'text-rose-700' },
  };

  const quickLinkBorderClasses = {
    sky: 'border-sky-500', teal: 'border-teal-500', violet: 'border-violet-500',
  };

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="bg-gradient-to-r from-sky-500 to-teal-500 rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-1">{greeting}, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-sky-100">
          {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        {!todayAtt?.checkIn && (
          <div className="mt-3 bg-white/20 rounded-xl px-4 py-2 inline-block text-sm font-medium">
            ⏰ Don't forget to check in today!
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, colorKey }) => (
          <div key={label} className="card p-4">
            <Icon size={20} className={`${statColorClasses[colorKey].icon} mb-2`} />
            <div className={`text-xl font-bold ${statColorClasses[colorKey].value} mb-1`}>{loading ? '—' : value}</div>
            <div className="text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Mark Attendance', link: '/employee/attendance', icon: '🕐', colorKey: 'sky' },
          { label: 'Create Bill',     link: '/employee/billing',    icon: '🧾', colorKey: 'teal' },
          { label: 'View Orders',     link: '/employee/orders',     icon: '📦', colorKey: 'violet' },
        ].map(({ label, link, icon, colorKey }) => (
          <Link key={label} to={link}
            className={`card p-4 text-center hover:shadow-md transition-all border-t-4 ${quickLinkBorderClasses[colorKey]}`}>
            <div className="text-3xl mb-2">{icon}</div>
            <div className="text-sm font-medium text-slate-700">{label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
