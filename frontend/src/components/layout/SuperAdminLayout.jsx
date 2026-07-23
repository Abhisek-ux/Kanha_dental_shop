import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingBag, Users, BarChart3,
  Receipt, Archive, UserCheck, Shield, Settings, LogOut,
  ChevronRight, Crown, Tag, Activity, RotateCcw, Truck, ClipboardList
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationPanel from '../NotificationPanel.jsx';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { path: '/superadmin', icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/superadmin/reports', icon: BarChart3, label: 'Reports & Analytics' },
    ]
  },
  {
    label: 'Store Management',
    items: [
      { path: '/superadmin/products', icon: Package, label: 'Products' },
      { path: '/superadmin/orders', icon: ShoppingBag, label: 'Orders' },
      { path: '/superadmin/inventory', icon: Archive, label: 'Inventory' },
      { path: '/superadmin/billing', icon: Receipt, label: 'Billing' },
      { path: '/superadmin/coupons', icon: Tag, label: 'Coupons & Newsletter' },
      { path: '/superadmin/activity', icon: Activity, label: 'Activity Log' },
      { path: '/superadmin/returns', icon: RotateCcw, label: 'Returns & Refunds' },
      { path: '/superadmin/suppliers', icon: Truck, label: 'Suppliers' },
      { path: '/superadmin/purchase-orders', icon: ClipboardList, label: 'Purchase Orders' },
    ]
  },
  {
    label: 'People',
    items: [
      { path: '/superadmin/users', icon: Users, label: 'All Users' },
      { path: '/superadmin/employees', icon: UserCheck, label: 'Employees' },
      { path: '/superadmin/roles', icon: Shield, label: 'Role Management' },
    ]
  },
  {
    label: 'System',
    items: [
      { path: '/superadmin/settings', icon: Settings, label: 'System Settings' },
    ]
  },
];

export default function SuperAdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => path === '/superadmin' ? location.pathname === '/superadmin' : location.pathname.startsWith(path);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-16' : 'w-64'} bg-gradient-to-b from-slate-900 to-slate-800 flex flex-col transition-all duration-300 shadow-xl`}>
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-white/10 gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shrink-0 shadow-lg">
            <Crown size={18} className="text-white" />
          </div>
          {!collapsed && (
            <div>
              <div className="font-display font-bold text-white text-sm">Kanha Dental</div>
              <div className="text-xs text-amber-400">Super Admin</div>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="ml-auto text-white/40 hover:text-white/80">
            <ChevronRight size={16} className={`transition-transform ${collapsed ? '' : 'rotate-180'}`} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 overflow-y-auto space-y-4">
          {navGroups.map(group => (
            <div key={group.label}>
              {!collapsed && (
                <div className="text-xs font-semibold text-white/30 uppercase tracking-widest px-3 mb-1">{group.label}</div>
              )}
              {group.items.map(({ path, icon: Icon, label }) => (
                <Link key={path} to={path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                    isActive(path)
                      ? 'bg-amber-500/20 text-amber-400 font-medium'
                      : 'text-white/60 hover:bg-white/10 hover:text-white'
                  }`}>
                  <Icon size={18} className="shrink-0" />
                  {!collapsed && <span className="text-sm">{label}</span>}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-white/10">
          {!collapsed && (
            <Link to="/profile" className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl hover:bg-white/5 transition-colors">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow">
                {user?.avatar || 'S'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">{user?.name}</div>
                <div className="text-xs text-amber-400">Super Administrator</div>
              </div>
            </Link>
          )}
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/60 hover:bg-rose-500/20 hover:text-rose-400 transition-colors text-sm">
            <LogOut size={18} className="shrink-0" />
            {!collapsed && 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Crown size={20} className="text-amber-500" />
            <h1 className="text-lg font-display font-semibold text-slate-800">
              {navGroups.flatMap(g => g.items).find(n => isActive(n.path))?.label || 'Super Admin'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <NotificationPanel />
            <Link to="/admin" className="text-sm text-amber-600 hover:text-amber-700 font-medium">← Admin Panel</Link>
            <Link to="/" className="text-sm text-sky-600 hover:text-sky-700 font-medium">← View Store</Link>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 page-enter"><Outlet /></main>
      </div>
    </div>
  );
}
