import { useState, useEffect } from 'react';
import { Shield, Crown, UserCheck, User, Search, RefreshCw, X, AlertTriangle } from 'lucide-react';
import { userService } from '../../services/index.js';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ROLES = [
  { id:'superadmin', label:'Super Admin', icon:Crown,      color:'amber',  desc:'Full system access. Can manage all admins and system settings.', permissions:['All Permissions','Create/Delete Admins','Manage Roles','System Settings'] },
  { id:'admin',      label:'Admin',       icon:Shield,     color:'sky',    desc:'Store management. Products, orders, employees, reports.', permissions:['Manage Products','Manage Orders','Manage Employees','View Reports','Walk-in Billing'] },
  { id:'employee',   label:'Employee',    icon:UserCheck,  color:'teal',   desc:'Billing and attendance. Limited to operational tasks.', permissions:['Mark Attendance','Create Bills','Update Order Status'] },
  { id:'user',       label:'Customer',    icon:User,       color:'violet', desc:'Browse products, place orders, manage wishlist.', permissions:['Browse Products','Place Orders','Write Reviews','Manage Wishlist'] },
];

const roleColors = { superadmin:'bg-amber-100 text-amber-700', admin:'bg-sky-100 text-sky-700', employee:'bg-teal-100 text-teal-700', user:'bg-violet-100 text-violet-700' };

const roleCardClasses = {
  amber:  { border: 'border-amber-500',  iconBg: 'bg-amber-100',  iconText: 'text-amber-600',  dot: 'bg-amber-500',  count: 'text-amber-600' },
  sky:    { border: 'border-sky-500',    iconBg: 'bg-sky-100',    iconText: 'text-sky-600',    dot: 'bg-sky-500',    count: 'text-sky-600' },
  teal:   { border: 'border-teal-500',   iconBg: 'bg-teal-100',   iconText: 'text-teal-600',   dot: 'bg-teal-500',   count: 'text-teal-600' },
  violet: { border: 'border-violet-500', iconBg: 'bg-violet-100', iconText: 'text-violet-600', dot: 'bg-violet-500', count: 'text-violet-600' },
};

export default function SuperAdminRoles() {
  const { user: currentUser } = useAuth();
  const [users, setUsers]     = useState([]);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);
  const [changeModal, setChangeModal] = useState(null); // { user, newRole }
  const [saving, setSaving]   = useState(false);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const data = await userService.getAllUsers();
      setUsers(data.data?.users || data.users || []);
    } catch { setUsers([]); } finally { setLoading(false); }
  };

  const handleRoleChange = async () => {
    if (!changeModal) return;
    setSaving(true);
    try {
      await userService.updateUserRole(changeModal.user._id || changeModal.user.id, changeModal.newRole);
      setUsers(prev => prev.map(u =>
        (u._id||u.id) === (changeModal.user._id||changeModal.user.id) ? {...u, role: changeModal.newRole} : u
      ));
      toast.success(`Role updated to ${changeModal.newRole}`);
      setChangeModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    } finally { setSaving(false); }
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Role Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {ROLES.map(({ id, label, icon:Icon, color, desc, permissions }) => (
          <div key={id} className={`card p-5 border-t-4 ${roleCardClasses[color].border}`}>
            <div className={`w-10 h-10 ${roleCardClasses[color].iconBg} rounded-xl flex items-center justify-center mb-3`}>
              <Icon size={20} className={roleCardClasses[color].iconText} />
            </div>
            <h3 className="font-bold text-slate-800 mb-1">{label}</h3>
            <p className="text-xs text-slate-500 mb-3">{desc}</p>
            <div className="space-y-1">
              {permissions.map(p => (
                <div key={p} className="text-xs flex items-center gap-1 text-slate-600">
                  <span className={`w-1.5 h-1.5 rounded-full ${roleCardClasses[color].dot}`} />
                  {p}
                </div>
              ))}
            </div>
            <div className={`mt-3 text-center text-sm font-bold ${roleCardClasses[color].count}`}>
              {users.filter(u => u.role === id).length} users
            </div>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h3 className="font-semibold text-slate-800">All Users & Roles</h3>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input-field pl-9 py-2 text-sm w-64"
              placeholder="Search users..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8"><RefreshCw size={24} className="animate-spin text-sky-500 mx-auto" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-500 uppercase">
                  <th className="text-left py-2 px-3">User</th>
                  <th className="text-left py-2 px-3">Email</th>
                  <th className="text-left py-2 px-3">Current Role</th>
                  <th className="text-left py-2 px-3">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(u => {
                  const isSelf = (u._id||u.id) === (currentUser._id||currentUser.id);
                  return (
                    <tr key={u._id||u.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-sky-100 rounded-full flex items-center justify-center text-sky-700 text-xs font-bold">
                            {u.avatar || u.name?.[0]}
                          </div>
                          <span className="font-medium text-slate-800">{u.name}</span>
                          {isSelf && <span className="text-xs text-slate-400">(you)</span>}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-500">{u.email}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${roleColors[u.role] || 'bg-slate-100 text-slate-600'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        {isSelf ? (
                          <span className="text-xs text-slate-400">Cannot change own role</span>
                        ) : (
                          <select
                            value={u.role}
                            onChange={e => setChangeModal({ user: u, newRole: e.target.value })}
                            className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white"
                          >
                            {ROLES.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
                          </select>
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

      {/* Confirm Role Change Modal */}
      {changeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full mx-4 p-6">
            <div className="flex items-center gap-3 mb-4 text-amber-600">
              <AlertTriangle size={24} />
              <h3 className="font-bold text-lg">Confirm Role Change</h3>
            </div>
            <p className="text-slate-600 mb-4">
              Change <strong>{changeModal.user.name}</strong>'s role from{' '}
              <span className={`font-bold px-1 py-0.5 rounded ${roleColors[changeModal.user.role]}`}>{changeModal.user.role}</span>
              {' '}to{' '}
              <span className={`font-bold px-1 py-0.5 rounded ${roleColors[changeModal.newRole]}`}>{changeModal.newRole}</span>?
            </p>
            {changeModal.newRole === 'superadmin' && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4">
                <p className="text-amber-700 text-sm">⚠️ This grants <strong>full system access</strong>. Proceed with caution.</p>
              </div>
            )}
            <div className="flex gap-3">
              <button onClick={() => setChangeModal(null)} className="btn-outline flex-1">Cancel</button>
              <button onClick={handleRoleChange} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {saving ? <RefreshCw size={14} className="animate-spin"/> : null}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
