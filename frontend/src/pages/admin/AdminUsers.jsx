import { useState, useEffect } from 'react';
import { Search, ShoppingBag, UserX, UserCheck, RefreshCw } from 'lucide-react';
import { userService, orderService } from '../../services/index.js';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders]       = useState([]);
  const [search, setSearch]       = useState('');
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [uData, oData] = await Promise.all([
          userService.getAllUsers({ role: 'user' }),
          orderService.getAllOrders({ limit: 500 }),
        ]);
        setCustomers(uData.data?.users || uData.users || []);
        setOrders(oData.data || oData.orders || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleToggleActive = async (u) => {
    try {
      await userService.toggleActive(u._id || u.id);
      setCustomers(prev => prev.map(x => (x._id||x.id) === (u._id||u.id) ? { ...x, isActive: !x.isActive } : x));
      toast.success(`Customer ${u.isActive ? 'deactivated' : 'activated'}`);
    } catch {
      toast.error('Failed to update');
    }
  };

  const getUserOrders = (userId) =>
    orders.filter(o => (o.user?._id || o.user || o.userId) === userId || (o.user?._id || o.userId) === userId);

  const filtered = customers.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search)
  );

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <RefreshCw size={28} className="animate-spin text-sky-500" />
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Customers', value: customers.length,                           valueText: 'text-sky-600' },
          { label: 'Active',          value: customers.filter(u => u.isActive !== false).length, valueText: 'text-teal-600' },
          { label: 'Inactive',        value: customers.filter(u => u.isActive === false).length, valueText: 'text-rose-600' },
        ].map(({ label, value, valueText }) => (
          <div key={label} className="card p-4 text-center">
            <div className={`text-2xl font-bold ${valueText}`}>{value}</div>
            <div className="text-sm text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input-field pl-9 py-2 text-sm" placeholder="Search customers..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
                {['Customer', 'Phone', 'Orders', 'Total Spent', 'Joined', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left py-3 px-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-400">No customers found</td></tr>
              ) : filtered.map(u => {
                const id    = u._id || u.id;
                const uOrds = getUserOrders(id);
                const spent = uOrds.reduce((s, o) => s + (o.total || 0), 0);
                return (
                  <tr key={id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-violet-100 rounded-full flex items-center justify-center text-violet-700 font-bold text-sm">
                          {u.avatar || u.name?.[0] || 'U'}
                        </div>
                        <div>
                          <div className="font-medium text-slate-800">{u.name}</div>
                          <div className="text-xs text-slate-400">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{u.phone || '—'}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 text-slate-700">
                        <ShoppingBag size={14} />
                        {uOrds.length}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      ₹{spent.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.isActive !== false ? 'bg-teal-100 text-teal-700' : 'bg-rose-100 text-rose-700'}`}>
                        {u.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button onClick={() => handleToggleActive(u)}
                        title={u.isActive !== false ? 'Deactivate' : 'Activate'}
                        className={`p-1.5 rounded-lg transition-colors ${u.isActive !== false ? 'text-rose-500 hover:bg-rose-50' : 'text-teal-500 hover:bg-teal-50'}`}>
                        {u.isActive !== false ? <UserX size={15} /> : <UserCheck size={15} />}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
