import { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, IndianRupee, ShoppingBag, Package, Download, RefreshCw } from 'lucide-react';
import { reportService } from '../../services/index.js';

const COLORS = ['#0ea5e9','#14b8a6','#8b5cf6','#f59e0b','#ef4444','#10b981'];
const PERIODS = ['daily','weekly','monthly','yearly'];

export default function AdminReports() {
  const [period, setPeriod]       = useState('monthly');
  const [summary, setSummary]     = useState(null);
  const [chartData, setChartData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [catRevenue, setCatRevenue]   = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => { loadReports(); }, [period]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const [s, c, t, cat] = await Promise.all([
        reportService.getSummary(period),
        reportService.getChartData(period),
        reportService.getTopProducts(10),
        reportService.getCategoryRevenue(),
      ]);
      setSummary(s.data?.summary || s.summary || {});
      setChartData(c.data?.chartData || c.chartData || []);
      setTopProducts(t.data?.topProducts || t.topProducts || []);
      setCatRevenue(cat.data?.categoryRevenue || cat.categoryRevenue || []);
    } catch (err) {
      console.error('Reports error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!chartData.length) return;
    const csv = ['Period,Revenue,Orders,Profit', ...chartData.map(d =>
      [d._id, d.revenue, d.orders, d.profit].join(','))].join('\n');
    const blob = new Blob([csv], { type:'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sales_report_${period}.csv`;
    a.click();
  };

  const stats = [
    { label:'Revenue',       value:`₹${((summary?.revenue||0)/1000).toFixed(1)}K`, icon:IndianRupee, growth:`${(summary?.revenueGrowth||0)>=0?'+':''}${(summary?.revenueGrowth||0).toFixed(1)}%`, up:(summary?.revenueGrowth||0)>=0 },
    { label:'Orders',        value:summary?.orders||0,                              icon:ShoppingBag, growth:'+12%', up:true },
    { label:'Profit (30%)',  value:`₹${((summary?.profit||0)/1000).toFixed(1)}K`,   icon:TrendingUp,  growth:'+8%',  up:true },
    { label:'Avg Order',     value:`₹${(summary?.avgOrderValue||0).toLocaleString()}`, icon:Package,  growth:'Stable', up:true },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <RefreshCw size={32} className="animate-spin text-sky-500" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex gap-2">
          {PERIODS.map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${period===p ? 'bg-sky-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-sky-300'}`}>
              {p}
            </button>
          ))}
        </div>
        <button onClick={handleExport} className="btn-outline flex items-center gap-2 text-sm py-2">
          <Download size={16} /> Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon:Icon, growth, up }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between mb-2">
              <Icon size={20} className="text-sky-600" />
              <span className={`text-xs font-semibold ${up?'text-teal-600':'text-rose-500'}`}>{growth}</span>
            </div>
            <div className="text-2xl font-bold text-slate-800">{value}</div>
            <div className="text-sm text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-4 capitalize">{period} Revenue & Orders</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#0ea5e9" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="_id" tick={{fontSize:11}} />
            <YAxis tick={{fontSize:11}} />
            <Tooltip formatter={(v,n) => [n==='revenue' ? `₹${v?.toLocaleString()}` : v, n]} />
            <Area type="monotone" dataKey="revenue" stroke="#0ea5e9" fill="url(#rev)" strokeWidth={2} name="Revenue" />
            <Area type="monotone" dataKey="orders" stroke="#14b8a6" fill="none" strokeWidth={2} name="Orders" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Top Products</h3>
          <div className="space-y-3">
            {topProducts.length === 0
              ? <p className="text-slate-400 text-sm text-center py-6">No data yet</p>
              : topProducts.slice(0,8).map((p,i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-400 w-5">{i+1}</span>
                <div className="flex-1">
                  <div className="text-sm font-medium text-slate-800 truncate">{p.name || p._id}</div>
                  <div className="text-xs text-slate-500">{p.units} units · {p.orders} orders</div>
                </div>
                <span className="text-sm font-bold text-sky-600">₹{(p.revenue||0).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Pie */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Revenue by Category</h3>
          {catRevenue.length === 0
            ? <p className="text-slate-400 text-sm text-center py-12">No data yet</p>
            : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={catRevenue} dataKey="revenue" nameKey="_id" cx="50%" cy="50%" outerRadius={80} label={({_id,percent})=>`${_id} ${(percent*100).toFixed(0)}%`}>
                  {catRevenue.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={v=>`₹${v?.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
