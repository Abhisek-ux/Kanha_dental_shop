import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Clock, Receipt, ShoppingBag, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { path: '/employee', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/employee/attendance', icon: Clock, label: 'Attendance' },
  { path: '/employee/billing', icon: Receipt, label: 'Billing' },
  { path: '/employee/orders', icon: ShoppingBag, label: 'Orders' },
];

export default function EmployeeLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/'); };
  const isActive = (path) => path === '/employee' ? location.pathname === '/employee' : location.pathname.startsWith(path);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <aside className="w-60 bg-white border-r border-slate-100 flex flex-col">
        <div className="h-16 flex items-center px-5 border-b border-slate-100 gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-emerald-500 rounded-xl flex items-center justify-center">
            <span className="text-lg">🦷</span>
          </div>
          <div>
            <div className="font-display font-bold text-slate-800 text-sm">Kanha Dental</div>
            <div className="text-xs text-teal-600">Employee Portal</div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link key={path} to={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                isActive(path) ? 'bg-teal-100 text-teal-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
              }`}>
              <Icon size={18} />{label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-100">
          <Link to="/profile" className="flex items-center gap-3 px-3 py-2 mb-2 rounded-xl hover:bg-slate-50 transition-colors">
            <div className="w-8 h-8 bg-teal-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {user?.avatar}
            </div>
            <div>
              <div className="text-sm font-medium text-slate-800">{user?.name}</div>
              <div className="text-xs text-slate-500">{user?.department}</div>
            </div>
          </Link>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-rose-600 hover:bg-rose-50 text-sm transition-colors">
            <LogOut size={18} />Sign Out
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6">
          <h1 className="text-lg font-display font-semibold text-slate-800">
            {navItems.find(n => isActive(n.path))?.label || 'Employee Portal'}
          </h1>
          <Link to="/" className="text-sm text-teal-600 hover:text-teal-700 font-medium">← View Store</Link>
        </header>
        <main className="flex-1 overflow-y-auto p-6 page-enter"><Outlet /></main>
      </div>
    </div>
  );
}
