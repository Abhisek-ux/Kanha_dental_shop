import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { TrendingUp, ShoppingBag, Package, Users, ArrowUpRight, ArrowDownRight, IndianRupee, AlertTriangle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { reportService } from '../../services/index.js';

const COLORS = ['#0ea5e9', '#14b8a6', '#8b5cf6', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
  const { products, orders, users } = useStore();
  const [summary, setSummary]   = useState(null);
  const [chartData, setChartData] = useState([]);
  const [catData, setCatData]   = useState([]);
  const [loadingReport, setLoadingReport] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const [sumData, chart, cat] = await Promise.all([
          reportService.getSummary('monthly'),
          reportService.getChartData('monthly'),
          reportService.getCategoryRevenue(),
        ]);
        setSummary(sumData.data?.summary || sumData.summary);
        setChartData(chart.data?.chartData || chart.chartData || []);
        setCatData(cat.data?.categoryRevenue || cat.categoryRevenue || []);
      } catch {
        // fallback to local calcs
      } finally {
        setLoadingReport(false);
      }
    };
    loadReports();
  }, []);

  const revenue   = summary?.revenue  ?? orders.reduce((s, o) => s + (o.total || 0), 0);
  const orderCount = summary?.orders  ?? orders.length;
  const profit    = summary?.profit   ?? Math.round(revenue * 0.3);
  const growth    = summary?.revenueGrowth ?? 0;
  const employees = users.filter(u => u.role === 'employee');
  const lowStock  = products.filter(p => (p.stock ?? 0) <= 10);

  const stats = [
    { label: 'Total Revenue', value: `₹${(revenue/1000).toFixed(1)}K`, icon: IndianRupee, change: `${growth >= 0 ? '+' : ''}${growth?.toFixed(1)}%`, up: growth >= 0, iconText: 'text-sky-600',    bg: 'bg-sky-50',    link: '/admin/reports' },
    { label: 'Total Orders',  value: orderCount,                        icon: ShoppingBag, change: '+12.5%',                                                         up: true,          iconText: 'text-teal-600',   bg: 'bg-teal-50',   link: '/admin/orders' },
    { label: 'Products',      value: products.length,                   icon: Package,     change: `${lowStock.length} low stock`,                                   up: false,         iconText: 'text-violet-600', bg: 'bg-violet-50', link: '/admin/products' },
    { label: 'Employees',     value: employees.length,                  icon: Users,       change: 'Active',                                                         up: true,          iconText: 'text-amber-600',  bg: 'bg-amber-50',  link: '/admin/employees' },
  ];

  const recentOrders = [...orders].sort((a,b) => new Date(b.createdAt||b.date) - new Date(a.createdAt||a.date)).slice(0, 5);
  const statusColors = { processing:'bg-amber-100 text-amber-700', confirmed:'bg-sky-100 text-sky-700', shipped:'bg-blue-100 text-blue-700', out_for_delivery:'bg-violet-100 text-violet-700', delivered:'bg-teal-100 text-teal-700', cancelled:'bg-rose-100 text-rose-700' };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, change, up, iconText, bg, link }) => (
          <Link key={label} to={link} className={`card p-5 hover:shadow-md transition-all group`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
                <Icon size={20} className={iconText} />
              </div>
              <span className={`text-xs font-semibold flex items-center gap-1 ${up ? 'text-teal-600' : 'text-rose-500'}`}>
                {up ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>}{change}
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-800">{value}</div>
            <div className="text-sm text-slate-500 mt-1">{label}</div>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 card p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Revenue This Month</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#0ea5e9" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => [`₹${v?.toLocaleString()}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#0ea5e9" fill="url(#rev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category Pie */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Category Split</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={catData.length ? catData : [{ name: 'No data', value: 1 }]}
                dataKey="revenue" nameKey="_id" cx="50%" cy="50%" outerRadius={70}>
                {(catData.length ? catData : [{}]).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={v => `₹${v?.toLocaleString()}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">Recent Orders</h3>
            <Link to="/admin/orders" className="text-sm text-sky-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {recentOrders.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-6">No orders yet</p>
            ) : recentOrders.map(o => (
              <div key={o._id || o.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <div>
                  <div className="text-sm font-medium text-slate-800 font-mono">{o.orderId || o.id}</div>
                  <div className="text-xs text-slate-500">{o.customerName || 'Online'}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-slate-800">₹{o.total?.toLocaleString()}</div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[o.status] || 'bg-slate-100 text-slate-600'}`}>{o.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-500" /> Low Stock Alert
            </h3>
            <Link to="/admin/inventory" className="text-sm text-sky-600 hover:underline">Manage</Link>
          </div>
          <div className="space-y-3">
            {lowStock.length === 0 ? (
              <p className="text-teal-600 text-sm font-medium py-4 text-center">✓ All products well stocked!</p>
            ) : lowStock.slice(0, 5).map(p => (
              <div key={p._id || p.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <div>
                  <div className="text-sm font-medium text-slate-800">{p.name}</div>
                  <div className="text-xs text-slate-500">{p.brand}</div>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-lg ${p.stock === 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>
                  {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
