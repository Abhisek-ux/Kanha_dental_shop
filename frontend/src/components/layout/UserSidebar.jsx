import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, Package, ShoppingCart, Heart, User, ClipboardList,
  LogOut, Menu, X, Search, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { productService } from '../../services/product.service.js';
import NotificationPanel from '../NotificationPanel.jsx';

const navItems = [
  { path: '/', icon: Home, label: 'Home', exact: true },
  { path: '/products', icon: Package, label: 'Products' },
  { path: '/cart', icon: ShoppingCart, label: 'Cart' },
  { path: '/wishlist', icon: Heart, label: 'Wishlist' },
  { path: '/orders', icon: ClipboardList, label: 'Orders' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function UserSidebar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef(null);

  const isActive = (item) => item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const data = await productService.getSearchSuggestions(searchQuery.trim());
        setSuggestions(data.suggestions || data.data?.suggestions || []);
        setShowSuggestions(true);
      } catch (err) {
        console.error(err);
      }
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [searchQuery]);

  const goToSuggestion = (product) => {
    setShowSuggestions(false);
    setSearchQuery('');
    setOpen(false);
    navigate(`/products/${product._id || product.id}`);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      setShowSuggestions(false);
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
      setOpen(false);
    }
  };

  const SidebarContent = () => (
    <>
      <div className="h-20 flex items-center gap-3 px-5 border-b border-white/10">
        <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-xl">
          KD
        </div>
        <div>
          <div className="font-display font-bold text-white text-lg leading-tight">Kanha Dental</div>
          <div className="text-xs text-sky-200">Professional Supplies</div>
        </div>
      </div>

      <form onSubmit={handleSearch} className="p-4 border-b border-white/10 relative">
        <div className="flex items-center rounded-xl bg-white/10 border border-white/10 focus-within:border-sky-300 overflow-hidden">
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder="Search products"
            className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-sky-100/60 outline-none"
          />
          <button type="submit" className="p-2.5 text-sky-100 hover:text-white" aria-label="Search products">
            <Search size={18} />
          </button>
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-4 right-4 mt-1.5 bg-white rounded-xl shadow-lg overflow-hidden z-50">
            {suggestions.map(p => (
              <button
                key={p._id}
                type="button"
                onClick={() => goToSuggestion(p)}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors text-left"
              >
                <img src={p.image} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.brand}</p>
                </div>
                <span className="text-sm font-semibold text-slate-700 shrink-0">₹{p.price?.toLocaleString()}</span>
              </button>
            ))}
          </div>
        )}
      </form>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          const badge = item.path === '/cart' && count > 0 ? count : null;

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-colors ${
                active
                  ? 'bg-white text-slate-950 font-semibold shadow-sm'
                  : 'text-sky-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={19} className="shrink-0" />
              <span className="flex-1">{item.label}</span>
              {badge && (
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${active ? 'bg-sky-100 text-sky-800' : 'bg-rose-500 text-white'}`}>
                  {badge > 9 ? '9+' : badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center text-sm font-bold">
            {user?.avatar || user?.name?.[0] || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-white truncate">{user?.name}</div>
            <div className="text-xs text-sky-200 capitalize">{user?.role || 'Customer'}</div>
          </div>
          <NotificationPanel />
        </div>

        {['admin', 'superadmin', 'employee'].includes(user?.role) && (
          <Link
            to={user.role === 'employee' ? '/employee' : user.role === 'superadmin' ? '/superadmin' : '/admin'}
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/10 text-sky-50 hover:bg-white/15 text-sm transition-colors"
          >
            <ShieldCheck size={17} />
            Work Panel
          </Link>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-rose-100 hover:bg-rose-500/20 text-sm transition-colors"
        >
          <LogOut size={17} />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 h-11 w-11 rounded-lg bg-slate-950 text-white shadow-lg flex items-center justify-center"
        aria-label="Open navigation"
      >
        <Menu size={22} />
      </button>

      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-72 flex-col bg-[#071a38] shadow-2xl">
        <SidebarContent />
      </aside>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <button className="absolute inset-0 bg-slate-950/60" onClick={() => setOpen(false)} aria-label="Close navigation overlay" />
          <aside className="relative h-full w-[min(18rem,86vw)] bg-[#071a38] shadow-2xl flex flex-col">
            <button
              onClick={() => setOpen(false)}
              className="absolute top-4 right-4 h-9 w-9 rounded-lg bg-white/10 text-white flex items-center justify-center"
              aria-label="Close navigation"
            >
              <X size={20} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  );
}
