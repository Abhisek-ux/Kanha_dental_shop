import { useState, useEffect } from 'react';
import { Users, Package, ShoppingBag, IndianRupee, Crown, Shield, User, UserCheck, Activity, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { userService, reportService } from '../../services/index.js';
import { useStore } from '../../context/StoreContext';

const COLORS = ['#f59e0b','#0ea5e9','#14b8a6','#8b5cf6'];

export default function SuperAdminDashboard() {
  const { products, orders } = useStore();
  const [users, setUsers]       = useState([]);
  const [summary, setSummary]   = useState({});
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [u, s, c] = await Promise.all([
          userService.getAllUsers(),
          reportService.getSummary('monthly'),
          reportService.getChartData('monthly'),
        ]);
        setUsers(u.data?.users || u.users || []);
        setSummary(s.data?.summary || s.summary || {});
        setChartData(c.data?.chartData || c.chartData || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const roleCounts = { superadmin:0, admin:0, employee:0, user:0 };
  users.forEach(u => { if (roleCounts[u.role] !== undefined) roleCounts[u.role]++; });
  const roleData = [
    { name:'SuperAdmin', value: roleCounts.superadmin, icon: Crown,     colorKey: 'amber' },
    { name:'Admin',      value: roleCounts.admin,      icon: Shield,    colorKey: 'sky' },
    { name:'Employee',   value: roleCounts.employee,   icon: UserCheck, colorKey: 'teal' },
    { name:'Customer',   value: roleCounts.user,        icon: User,      colorKey: 'violet' },
  ];

  const stats = [
    { label:'Total Users',    value: users.length,          icon: Users,      colorKey:'sky',    link:'/superadmin/users' },
    { label:'Total Products', value: products.length,       icon: Package,    colorKey:'teal',   link:'/superadmin/products' },
    { label:'Total Orders',   value: orders.length,         icon: ShoppingBag,colorKey:'violet', link:'/superadmin/orders' },
    { label:'Revenue (Mo.)',  value:`₹${((summary.revenue||0)/1000).toFixed(1)}K`, icon: IndianRupee, colorKey:'amber', link:'/superadmin' },
  ];

  const colorClasses = {
    sky:    { text: 'text-sky-600',    text700: 'text-sky-700',    bg50: 'bg-sky-50' },
    teal:   { text: 'text-teal-600',   text700: 'text-teal-700',   bg50: 'bg-teal-50' },
    violet: { text: 'text-violet-600', text700: 'text-violet-700', bg50: 'bg-violet-50' },
    amber:  { text: 'text-amber-600',  text700: 'text-amber-700',  bg50: 'bg-amber-50' },
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Crown size={28} />
          <h1 className="text-2xl font-bold">SuperAdmin Dashboard</h1>
        </div>
        <p className="text-amber-100">Full system control and monitoring</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon:Icon, colorKey, link }) => (
          <Link key={label} to={link} className="card p-5 hover:shadow-md transition-all">
            <Icon size={22} className={`${colorClasses[colorKey].text} mb-3`} />
            <div className="text-2xl font-bold text-slate-800">{value}</div>
            <div className="text-sm text-slate-500 mt-1">{label}</div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-sky-600" /> Revenue Trend
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="_id" tick={{fontSize:11}} />
              <YAxis tick={{fontSize:11}} />
              <Tooltip formatter={v => `₹${v?.toLocaleString()}`} />
              <Area type="monotone" dataKey="revenue" stroke="#f59e0b" fill="url(#grad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Role Distribution */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Users size={18} className="text-amber-500" /> User Roles
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {roleData.map(({ name, value, icon:Icon, colorKey }) => (
              <div key={name} className={`p-4 ${colorClasses[colorKey].bg50} rounded-xl flex items-center gap-3`}>
                <Icon size={20} className={colorClasses[colorKey].text} />
                <div>
                  <div className={`text-xl font-bold ${colorClasses[colorKey].text700}`}>{value}</div>
                  <div className="text-xs text-slate-500">{name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* System Health */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Activity size={18} className="text-teal-600" /> System Health
        </h3>
        <div className="grid md:grid-cols-4 gap-4">
          {[
            { label:'Active Users',    value:`${users.filter(u=>u.isActive!==false).length}/${users.length}`, status:'good' },
            { label:'Low Stock Items', value:products.filter(p=>p.stock<=10).length,                           status: products.filter(p=>p.stock<=10).length>5 ? 'warn':'good' },
            { label:'Pending Orders',  value:orders.filter(o=>o.status==='processing').length,                 status:'good' },
            { label:'API Status',      value:'Online',                                                          status:'good' },
          ].map(({ label, value, status }) => (
            <div key={label} className={`p-4 rounded-xl border ${status==='good' ? 'bg-teal-50 border-teal-200' : 'bg-amber-50 border-amber-200'}`}>
              <div className={`text-xl font-bold ${status==='good' ? 'text-teal-700':'text-amber-700'}`}>{value}</div>
              <div className="text-xs text-slate-500 mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Access */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { label:'Manage Roles',     link:'/superadmin/roles',    icon:Shield,   desc:'Assign & change user roles' },
          { label:'System Settings',  link:'/superadmin/settings', icon:Activity, desc:'Configure platform settings' },
          { label:'All Users',        link:'/superadmin/users',    icon:Users,    desc:'View and manage all accounts' },
        ].map(({ label, link, icon:Icon, desc }) => (
          <Link key={label} to={link} className="card p-5 hover:shadow-md transition-all group">
            <Icon size={24} className="text-amber-500 mb-3 group-hover:scale-110 transition-transform" />
            <div className="font-semibold text-slate-800">{label}</div>
            <div className="text-sm text-slate-500 mt-1">{desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
