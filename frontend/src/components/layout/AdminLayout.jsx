import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingBag, Users, BarChart3,
  Receipt, Archive, UserCheck, Menu, X, LogOut, ChevronRight, Tag, Activity, RotateCcw, Truck, ClipboardList
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationPanel from '../NotificationPanel.jsx';

const navItems = [
  { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/admin/products', icon: Package, label: 'Products' },
  { path: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
  { path: '/admin/inventory', icon: Archive, label: 'Inventory' },
  { path: '/admin/coupons', icon: Tag, label: 'Coupons & Newsletter' },
  { path: '/admin/activity', icon: Activity, label: 'Activity Log' },
  { path: '/admin/returns', icon: RotateCcw, label: 'Returns & Refunds' },
  { path: '/admin/suppliers', icon: Truck, label: 'Suppliers' },
  { path: '/admin/purchase-orders', icon: ClipboardList, label: 'Purchase Orders' },
  { path: '/admin/billing', icon: Receipt, label: 'Billing' },
  { path: '/admin/employees', icon: UserCheck, label: 'Employees' },
  { path: '/admin/users', icon: Users, label: 'Customers' },
  { path: '/admin/reports', icon: BarChart3, label: 'Reports & Analytics' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => path === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(path);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-16' : 'w-64'} bg-white border-r border-slate-100 flex flex-col transition-all duration-300 shadow-sm`}>
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-slate-100 gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-sky-600 to-teal-500 rounded-xl flex items-center justify-center shrink-0">
            <span className="text-lg">🦷</span>
          </div>
          {!collapsed && (
            <div>
              <div className="font-display font-bold text-slate-800 text-sm">Kanha Dental</div>
              <div className="text-xs text-sky-600">Admin Panel</div>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="ml-auto text-slate-400 hover:text-slate-600">
            <ChevronRight size={18} className={`transition-transform ${collapsed ? '' : 'rotate-180'}`} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link key={path} to={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive(path)
                  ? 'bg-sky-100 text-sky-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
              }`}>
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="text-sm">{label}</span>}
            </Link>
          ))}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-slate-100">
          {!collapsed && (
            <Link to="/profile" className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl hover:bg-slate-50 transition-colors">
              <div className="w-8 h-8 bg-sky-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                {user?.avatar || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-slate-800 truncate">{user?.name}</div>
                <div className="text-xs text-slate-500">Administrator</div>
              </div>
            </Link>
          )}
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors text-sm">
            <LogOut size={18} className="shrink-0" />
            {!collapsed && 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shadow-sm">
          <div>
            <h1 className="text-lg font-display font-semibold text-slate-800">
              {navItems.find(n => isActive(n.path))?.label || 'Admin'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <NotificationPanel />
            <Link to="/" className="text-sm text-sky-600 hover:text-sky-700 font-medium">← View Store</Link>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 page-enter">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
