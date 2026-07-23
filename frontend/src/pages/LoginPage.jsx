import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login, verifyTwoFactor } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const [pending2FA, setPending2FA] = useState(null); // { userId } once a code has been sent
  const [otp, setOtp] = useState('');
  const [verifying, setVerifying] = useState(false);

  const goToRoleHome = (user) => {
    if (user.role === 'superadmin') navigate('/superadmin');
    else if (user.role === 'admin') navigate('/admin');
    else if (user.role === 'employee') navigate('/employee');
    else navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    const result = await login(form.email, form.password);
    setLoading(false);
    if (result.requires2FA) {
      setPending2FA({ userId: result.userId });
      toast('Check your email for a verification code', { icon: '🔐' });
    } else if (result.success) {
      toast.success(`Welcome back, ${result.user.name.split(' ')[0]}!`);
      goToRoleHome(result.user);
    } else {
      toast.error('Invalid email or password');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setVerifying(true);
    const result = await verifyTwoFactor(pending2FA.userId, otp);
    setVerifying(false);
    if (result.success) {
      toast.success(`Welcome back, ${result.user.name.split(' ')[0]}!`);
      goToRoleHome(result.user);
    } else {
      toast.error(result.error || 'Incorrect code');
    }
  };

  const demoLogins = [
    { label: 'Admin', email: 'admin@kanhadental.com', password: 'admin123', color: 'sky' },
    { label: 'Employee', email: 'priya@kanhadental.com', password: 'emp123', color: 'teal' },
    { label: 'User', email: 'sneha@gmail.com', password: 'user123', color: 'violet' },
  ];

  const demoBtnClasses = {
    sky:    'text-xs bg-sky-100 text-sky-700 border border-sky-200 rounded-lg py-1.5 px-2 hover:bg-sky-200 transition-colors font-medium',
    teal:   'text-xs bg-teal-100 text-teal-700 border border-teal-200 rounded-lg py-1.5 px-2 hover:bg-teal-200 transition-colors font-medium',
    violet: 'text-xs bg-violet-100 text-violet-700 border border-violet-200 rounded-lg py-1.5 px-2 hover:bg-violet-200 transition-colors font-medium',
  };

  if (pending2FA) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-teal-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-sky-600 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg mx-auto">
              <ShieldCheck size={28} className="text-white" />
            </div>
            <h1 className="font-display text-3xl font-bold text-slate-800 mt-4">Verify It's You</h1>
            <p className="text-slate-500 mt-1">Enter the 6-digit code sent to your email</p>
          </div>

          <div className="card p-8 shadow-lg">
            <form onSubmit={handleVerify} className="space-y-5">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                className="input-field text-center text-2xl tracking-[0.5em] font-bold"
                placeholder="000000"
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                autoFocus
                required
              />
              <button type="submit" disabled={verifying || otp.length !== 6}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
                {verifying ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Verify & Sign In'}
              </button>
            </form>
            <button onClick={() => { setPending2FA(null); setOtp(''); }} className="flex items-center justify-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mt-6 w-full">
              <ArrowLeft size={14} /> Back to login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-14 h-14 bg-gradient-to-br from-sky-600 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-3xl">🦷</span>
            </div>
          </Link>
          <h1 className="font-display text-3xl font-bold text-slate-800 mt-4">Welcome Back</h1>
          <p className="text-slate-500 mt-1">Sign in to Kanha Dental Shop</p>
        </div>

        {/* Demo accounts */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6">
          <p className="text-xs font-semibold text-amber-700 mb-2">🔑 Demo Accounts</p>
          <div className="grid grid-cols-3 gap-2">
            {demoLogins.map(({ label, email, password, color }) => (
              <button key={label} onClick={() => setForm({ email, password })}
                className={demoBtnClasses[color]}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="card p-8 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
              <input type="email" className="input-field" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} className="input-field pr-10"
                  placeholder="••••••••" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                <input type="checkbox" className="rounded" /> Remember me
              </label>
              <Link to="/forgot-password" className="text-sm text-sky-600 hover:text-sky-700">Forgot password?</Link>
            </div>
            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <><LogIn size={18} /> Sign In</>}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-sky-600 hover:text-sky-700 font-medium">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
