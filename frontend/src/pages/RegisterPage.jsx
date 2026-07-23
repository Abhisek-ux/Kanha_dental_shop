import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const navigate   = useNavigate();
  const { register } = useAuth();
  const [form, setForm]       = useState({ name:'', email:'', phone:'', password:'', confirm:'' });
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }

    setLoading(true);
    const result = await register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
    setLoading(false);

    if (result.success) {
      toast.success('Account created successfully! Welcome 🎉');
      navigate('/');
    } else {
      toast.error(result.error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-14 h-14 bg-gradient-to-br from-sky-600 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-3xl">🦷</span>
            </div>
          </Link>
          <h1 className="text-3xl font-bold text-slate-800 mt-4">Create Account</h1>
          <p className="text-slate-500 mt-1">Join Kanha Dental Shop</p>
        </div>

        <div className="card p-8 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-600 mb-1">Full Name *</label>
              <input className="input-field" placeholder="Dr. John Doe" required
                value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-1">Email *</label>
              <input className="input-field" type="email" placeholder="john@example.com" required
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-1">Phone</label>
              <input className="input-field" type="tel" placeholder="9876543210"
                value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-1">Password *</label>
              <div className="relative">
                <input className="input-field pr-10" type={showPw ? 'text' : 'password'}
                  placeholder="Minimum 6 characters" required
                  value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPw ? <EyeOff size={18}/> : <Eye size={18}/>}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm text-slate-600 mb-1">Confirm Password *</label>
              <input className="input-field" type="password" placeholder="Repeat password" required
                value={form.confirm} onChange={e => setForm({...form, confirm: e.target.value})} />
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60 mt-2">
              {loading
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                : <UserPlus size={18}/>
              }
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-sky-600 font-semibold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
