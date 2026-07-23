import { useState, useEffect } from 'react';
import { Search, Trash2, UserX, UserCheck, Crown, Shield, RefreshCw, X } from 'lucide-react';
import { userService } from '../../services/index.js';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const roleIcons   = { superadmin: Crown, admin: Shield, employee: UserCheck, user: null };
const roleIconColors = { superadmin: 'text-amber-500', admin: 'text-sky-500', employee: 'text-teal-500', user: 'text-slate-500' };
const roleColors  = { superadmin:'bg-amber-100 text-amber-700', admin:'bg-sky-100 text-sky-700', employee:'bg-teal-100 text-teal-700', user:'bg-slate-100 text-slate-600' };

export default function SuperAdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [toDelete, setToDelete]     = useState(null);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const data = await userService.getAllUsers();
      setUsers(data.data?.users || data.users || []);
    } catch { setUsers([]); } finally { setLoading(false); }
  };

  const handleToggleActive = async (u) => {
    try {
      await userService.toggleActive(u._id || u.id);
      setUsers(prev => prev.map(x => (x._id||x.id)===(u._id||u.id) ? {...x, isActive: !x.isActive} : x));
      toast.success(`User ${u.isActive ? 'deactivated' : 'activated'}`);
    } catch { toast.error('Failed to update user'); }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await userService.deleteUser(toDelete._id || toDelete.id);
      setUsers(prev => prev.filter(u => (u._id||u.id) !== (toDelete._id||toDelete.id)));
      toast.success('User deleted');
      setToDelete(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
      setToDelete(null);
    }
  };

  const filtered = users.filter(u => {
    const matchSearch = u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole   = !roleFilter || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input-field pl-9 py-2 text-sm" placeholder="Search users..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-field py-2 text-sm w-40" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          {['superadmin','admin','employee','user'].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {['superadmin','admin','employee','user'].map(role => {
          const Icon = roleIcons[role];
          return (
            <div key={role} className={`card p-3 text-center cursor-pointer ${roleFilter===role?'ring-2 ring-sky-500':''}`}
              onClick={() => setRoleFilter(roleFilter===role?'':role)}>
              {Icon && <Icon size={18} className={`mx-auto mb-1 ${roleIconColors[role]}`} />}
              <div className="text-lg font-bold text-slate-800">{users.filter(u=>u.role===role).length}</div>
              <div className="text-xs text-slate-500 capitalize">{role}</div>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="text-center py-12"><RefreshCw size={28} className="animate-spin text-sky-500 mx-auto" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
                  {['User','Email','Role','Status','Joined','Actions'].map(h => (
                    <th key={h} className="text-left py-3 px-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(u => {
                  const id   = u._id || u.id;
                  const isSelf = id === (currentUser._id||currentUser.id);
                  const Icon = roleIcons[u.role];
                  return (
                    <tr key={id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-sky-100 rounded-full flex items-center justify-center text-sky-700 text-xs font-bold">
                            {u.avatar || u.name?.[0]}
                          </div>
                          <div>
                            <div className="font-medium text-slate-800">{u.name}</div>
                            {isSelf && <div className="text-xs text-slate-400">You</div>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-500">{u.email}</td>
                      <td className="py-3 px-4">
                        <span className={`flex items-center gap-1 w-fit px-2 py-0.5 rounded-full text-xs font-semibold ${roleColors[u.role]}`}>
                          {Icon && <Icon size={11} />} {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.isActive!==false ? 'bg-teal-100 text-teal-700':'bg-rose-100 text-rose-700'}`}>
                          {u.isActive!==false ? 'Active':'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—'}
                      </td>
                      <td className="py-3 px-4">
                        {!isSelf && (
                          <div className="flex gap-2">
                            <button onClick={() => handleToggleActive(u)}
                              title={u.isActive!==false ? 'Deactivate':'Activate'}
                              className={`p-1.5 rounded-lg transition-colors ${u.isActive!==false ? 'text-rose-500 hover:bg-rose-50':'text-teal-500 hover:bg-teal-50'}`}>
                              {u.isActive!==false ? <UserX size={15}/> : <UserCheck size={15}/>}
                            </button>
                            {u.role !== 'superadmin' && (
                              <button onClick={() => setToDelete(u)}
                                className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirm */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="font-bold text-lg text-slate-800 mb-2">Delete User?</h3>
            <p className="text-slate-500 mb-5">Delete <strong>{toDelete.name}</strong>? This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setToDelete(null)} className="btn-outline flex-1">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-medium transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
