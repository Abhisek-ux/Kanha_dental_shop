import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Heart, User, Search, Menu, X, ChevronDown, LogOut, Package, Settings, Briefcase } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { categories } from '../../data/mockData';
import { productService } from '../../services/product.service.js';
import NotificationPanel from '../NotificationPanel.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const userRef = useRef(null);

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (userRef.current && !userRef.current.contains(e.target)) setUserMenuOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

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
    navigate(`/products/${product._id || product.id}`);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (searchQuery.trim()) navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenuOpen(false);
  };

  return (
    <header className="bg-white sticky top-0 z-50 shadow-sm border-b border-slate-100">
      {/* Top bar */}
      <div className="bg-gradient-to-r from-sky-700 to-teal-600 text-white text-xs py-1.5 text-center">
        🦷 Free shipping on orders above ₹2,000 &nbsp;|&nbsp; 📞 Support: 1800-XXX-XXXX &nbsp;|&nbsp; ✅ Genuine Products Guaranteed
      </div>

      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-10 h-10 bg-gradient-to-br from-sky-600 to-teal-500 rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white text-xl">🦷</span>
            </div>
            <div>
              <div className="font-display font-bold text-slate-800 text-lg leading-none">Kanha</div>
              <div className="text-xs text-sky-600 font-medium leading-none">Dental Shop</div>
            </div>
          </Link>

          {/* Category dropdown */}
          <div className="hidden md:block relative">
            <button
              onClick={() => setCategoryOpen(!categoryOpen)}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              <Menu size={16} />
              Categories
              <ChevronDown size={14} className={`transition-transform ${categoryOpen ? 'rotate-180' : ''}`} />
            </button>
            {categoryOpen && (
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-slide-up">
                {categories.map(cat => (
                  <Link
                    key={cat.id}
                    to={`/products?category=${cat.id}`}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-sky-50 text-slate-700 hover:text-sky-700 text-sm transition-colors"
                    onClick={() => setCategoryOpen(false)}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl relative" ref={searchRef}>
            <div className="flex items-center bg-slate-100 rounded-xl overflow-hidden border border-transparent focus-within:border-sky-400 focus-within:bg-white transition-all">
              <input
                type="text"
                placeholder="Search dental products, brands..."
                className="flex-1 bg-transparent px-4 py-2.5 text-sm outline-none text-slate-700 placeholder-slate-400"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              />
              <button type="submit" className="px-4 py-2.5 bg-sky-600 text-white hover:bg-sky-700 transition-colors">
                <Search size={18} />
              </button>
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden z-50">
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
                <button
                  type="submit"
                  className="w-full text-center py-2.5 text-sm text-sky-600 hover:bg-sky-50 font-medium border-t border-slate-100"
                >
                  See all results for "{searchQuery}"
                </button>
              </div>
            )}
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Notifications — only for logged-in users */}
            {user && <NotificationPanel />}

            <Link to="/wishlist" className="relative p-2.5 text-slate-600 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">
              <Heart size={22} />
            </Link>

            <Link to="/cart" className="relative p-2.5 text-slate-600 hover:text-sky-600 hover:bg-sky-50 rounded-xl transition-colors">
              <ShoppingCart size={22} />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {count > 9 ? '9+' : count}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative" ref={userRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 bg-sky-600 text-white px-3 py-2 rounded-xl hover:bg-sky-700 transition-colors"
                >
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold">
                    {user.avatar || user.name[0]}
                  </div>
                  <span className="text-sm font-medium hidden sm:block">{user.name.split(' ')[0]}</span>
                  <ChevronDown size={14} />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-slide-up">
                    <div className="px-4 py-2 border-b border-slate-100 mb-1">
                      <div className="text-sm font-semibold text-slate-800">{user.name}</div>
                      <div className="text-xs text-slate-500 capitalize">{user.role}</div>
                    </div>
                    {['admin', 'employee'].includes(user.role) && (
                      <Link to={user.role === 'admin' ? '/admin' : '/employee'} onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-slate-50 text-slate-700 text-sm transition-colors">
                        <Briefcase size={16} />{user.role === 'admin' ? 'Admin Panel' : 'Employee Portal'}
                      </Link>
                    )}
                    <Link to="/profile" onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-slate-50 text-slate-700 text-sm transition-colors">
                      <User size={16} />My Profile
                    </Link>
                    <Link to="/orders" onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-slate-50 text-slate-700 text-sm transition-colors">
                      <Package size={16} />My Orders
                    </Link>
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-rose-50 text-rose-600 text-sm transition-colors mt-1 border-t border-slate-100">
                      <LogOut size={16} />Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm py-2 px-4">
                Sign In
              </Link>
            )}

            <button className="md:hidden p-2 text-slate-600" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1">
          {categories.map(cat => (
            <Link key={cat.id} to={`/products?category=${cat.id}`}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-sky-50 text-slate-700 text-sm"
              onClick={() => setMenuOpen(false)}>
              {cat.icon} {cat.name}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
