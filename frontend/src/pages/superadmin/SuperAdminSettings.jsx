import { useState } from 'react';
import {
  Settings, Bell, Shield, Database, Globe, Palette,
  Save, RefreshCw, AlertTriangle, Check, Eye, EyeOff, Crown
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/auth.service.js';

const tabs = [
  { id: 'general',   label: 'General',   icon: Globe },
  { id: 'security',  label: 'Security',  icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'database',  label: 'Database',  icon: Database },
  { id: 'appearance',label: 'Appearance',icon: Palette },
  { id: 'createAdmin',label: 'Create Admin', icon: Crown },
];

export default function SuperAdminSettings() {
  const { user } = useAuth();
  const [tab, setTab] = useState('general');
  const [saving, setSaving] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const [general, setGeneral] = useState({
    shopName: 'Kanha Dental Shop',
    shopEmail: 'support@kanhadental.com',
    shopPhone: '+91 98765 43210',
    shopAddress: '123 Dental Market, Cuttack, Odisha - 753001',
    gstNumber: '21XXXXX1234X1ZX',
    currency: 'INR',
    freeShippingAbove: 2000,
    gstPercent: 18,
  });

  const [security, setSecurity] = useState({
    jwtExpiry: '7d',
    maxLoginAttempts: 5,
    requireEmailVerification: false,
    twoFactorAuth: false,
  });

  const [notifications, setNotifications] = useState({
    lowStockAlert: true,
    lowStockThreshold: 10,
    newOrderAlert: true,
    newUserAlert: false,
    dailyReportEmail: false,
  });

  const [adminForm, setAdminForm] = useState({
    name: '', email: '', password: '', phone: '', role: 'admin'
  });
  const [primaryColor, setPrimaryColor] = useState('#0284c7');

  const handleSave = async (section) => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    toast.success(`${section} settings saved!`);
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authService.createAdmin(adminForm);
      toast.success(`${adminForm.role} account created for ${adminForm.name}!`);
      setAdminForm({ name: '', email: '', password: '', phone: '', role: 'admin' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create admin');
    }
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      {/* Tab Bar */}
      <div className="card p-1.5 flex gap-1 flex-wrap">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === id ? 'bg-slate-800 text-white shadow' : 'text-slate-600 hover:bg-slate-100'
            }`}>
            <Icon size={15} />{label}
          </button>
        ))}
      </div>

      {/* General Settings */}
      {tab === 'general' && (
        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2"><Globe size={18} className="text-sky-500" />General Settings</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'shopName', label: 'Shop Name' },
              { key: 'shopEmail', label: 'Shop Email', type: 'email' },
              { key: 'shopPhone', label: 'Shop Phone' },
              { key: 'gstNumber', label: 'GST Number' },
              { key: 'freeShippingAbove', label: 'Free Shipping Above (₹)', type: 'number' },
              { key: 'gstPercent', label: 'GST Percentage (%)', type: 'number' },
            ].map(({ key, label, type = 'text' }) => (
              <div key={key}>
                <label className="block text-sm text-slate-600 mb-1">{label}</label>
                <input type={type} className="input-field" value={general[key]}
                  onChange={e => setGeneral({ ...general, [key]: e.target.value })} />
              </div>
            ))}
            <div className="col-span-2">
              <label className="block text-sm text-slate-600 mb-1">Shop Address</label>
              <textarea className="input-field" rows={2} value={general.shopAddress}
                onChange={e => setGeneral({ ...general, shopAddress: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Currency</label>
              <select className="input-field" value={general.currency} onChange={e => setGeneral({ ...general, currency: e.target.value })}>
                <option value="INR">INR — Indian Rupee (₹)</option>
                <option value="USD">USD — US Dollar ($)</option>
                <option value="EUR">EUR — Euro (€)</option>
              </select>
            </div>
          </div>
          <button onClick={() => handleSave('General')} disabled={saving}
            className="btn-primary flex items-center gap-2 disabled:opacity-60">
            {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}Save Settings
          </button>
        </div>
      )}

      {/* Security */}
      {tab === 'security' && (
        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2"><Shield size={18} className="text-amber-500" />Security Settings</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-600 mb-1">JWT Token Expiry</label>
              <select className="input-field" value={security.jwtExpiry} onChange={e => setSecurity({ ...security, jwtExpiry: e.target.value })}>
                <option value="1d">1 Day</option>
                <option value="7d">7 Days</option>
                <option value="30d">30 Days</option>
                <option value="90d">90 Days</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Max Login Attempts</label>
              <input type="number" className="input-field" value={security.maxLoginAttempts}
                onChange={e => setSecurity({ ...security, maxLoginAttempts: +e.target.value })} min={1} max={20} />
            </div>
          </div>
          <div className="space-y-3">
            {[
              { key: 'requireEmailVerification', label: 'Require Email Verification on Register' },
              { key: 'twoFactorAuth', label: 'Enable Two-Factor Authentication (2FA)' },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
                <span className="text-sm text-slate-700">{label}</span>
                <div className={`w-11 h-6 rounded-full transition-colors relative ${security[key] ? 'bg-sky-500' : 'bg-slate-300'}`}
                  onClick={() => setSecurity({ ...security, [key]: !security[key] })}>
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${security[key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </div>
              </label>
            ))}
          </div>
          <button onClick={() => handleSave('Security')} disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-60">
            {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}Save Settings
          </button>
        </div>
      )}

      {/* Notifications */}
      {tab === 'notifications' && (
        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2"><Bell size={18} className="text-violet-500" />Notification Settings</h3>
          <div className="space-y-3">
            {[
              { key: 'lowStockAlert',    label: 'Low Stock Alerts',          sub: 'Get notified when products run low' },
              { key: 'newOrderAlert',    label: 'New Order Notifications',   sub: 'Alert on every new order placed' },
              { key: 'newUserAlert',     label: 'New User Registrations',    sub: 'Alert when new customers register' },
              { key: 'dailyReportEmail', label: 'Daily Sales Report Email',  sub: 'Receive daily report at 9:00 AM' },
            ].map(({ key, label, sub }) => (
              <label key={key} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                <div>
                  <div className="text-sm font-medium text-slate-800">{label}</div>
                  <div className="text-xs text-slate-500">{sub}</div>
                </div>
                <div className={`w-11 h-6 rounded-full transition-colors relative ${notifications[key] ? 'bg-sky-500' : 'bg-slate-300'}`}
                  onClick={() => setNotifications({ ...notifications, [key]: !notifications[key] })}>
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${notifications[key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </div>
              </label>
            ))}
          </div>
          {notifications.lowStockAlert && (
            <div>
              <label className="block text-sm text-slate-600 mb-1">Low Stock Threshold (units)</label>
              <input type="number" className="input-field w-48" value={notifications.lowStockThreshold}
                onChange={e => setNotifications({ ...notifications, lowStockThreshold: +e.target.value })} min={1} />
            </div>
          )}
          <button onClick={() => handleSave('Notifications')} disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-60">
            {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}Save Settings
          </button>
        </div>
      )}

      {/* Database */}
      {tab === 'database' && (
        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2"><Database size={18} className="text-teal-500" />Database Information</h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Database', value: 'MongoDB' },
              { label: 'Status', value: '🟢 Connected' },
              { label: 'Database Name', value: 'kanha_dental' },
              { label: 'Version', value: '7.x' },
            ].map(({ label, value }) => (
              <div key={label} className="p-4 bg-slate-50 rounded-xl">
                <div className="text-xs text-slate-500 mb-1">{label}</div>
                <div className="font-semibold text-slate-800">{value}</div>
              </div>
            ))}
          </div>
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
            <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-amber-800">Database Backup</div>
              <div className="text-xs text-amber-700 mt-1">Regular backups are recommended. Configure your MongoDB Atlas or local backup strategy in the server environment.</div>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => toast.success('Export initiated — check your server logs')}
              className="btn-outline flex items-center gap-2 py-2">
              <Database size={16} />Export Data
            </button>
            <button onClick={() => { if (window.confirm('Reseed demo data?')) toast.success('Run: npm run seed in backend terminal'); }}
              className="border border-amber-200 text-amber-700 hover:bg-amber-50 px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2">
              <RefreshCw size={16} />Reseed Demo Data
            </button>
          </div>
        </div>
      )}

      {/* Appearance */}
      {tab === 'appearance' && (
        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2"><Palette size={18} className="text-rose-500" />Appearance Settings</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-600 mb-1">Primary Color</label>
              <div className="flex gap-2 flex-wrap">
                {[['Sky Blue','#0284c7'],['Teal','#0d9488'],['Violet','#7c3aed'],['Rose','#e11d48'],['Amber','#d97706'],['Emerald','#059669']].map(([name, color]) => (
                  <button key={name} title={name} type="button" onClick={() => setPrimaryColor(color)}
                    className={`w-8 h-8 rounded-full border-2 shadow hover:scale-110 transition-transform ${primaryColor === color ? 'border-slate-800 ring-2 ring-offset-2 ring-slate-400' : 'border-white'}`}
                    style={{ backgroundColor: color }} />
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Logo Text</label>
              <input className="input-field" defaultValue="Kanha Dental" />
            </div>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl text-sm text-slate-500 text-center">
            Advanced theme customization — edit <code className="bg-slate-200 px-1 rounded">tailwind.config.js</code> for full control
          </div>
          <button onClick={() => handleSave('Appearance')} disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-60">
            {saving ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}Save Settings
          </button>
        </div>
      )}

      {/* Create Admin */}
      {tab === 'createAdmin' && (
        <div className="card p-6">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2"><Crown size={18} className="text-amber-500" />Create Admin / Super Admin Account</h3>
          <form onSubmit={handleCreateAdmin} className="space-y-4 max-w-lg">
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'name',  label: 'Full Name', type: 'text' },
                { key: 'email', label: 'Email Address', type: 'email' },
                { key: 'phone', label: 'Phone Number', type: 'tel' },
              ].map(({ key, label, type }) => (
                <div key={key}>
                  <label className="block text-sm text-slate-600 mb-1">{label}</label>
                  <input type={type} className="input-field" required value={adminForm[key]}
                    onChange={e => setAdminForm({ ...adminForm, [key]: e.target.value })} />
                </div>
              ))}
              <div>
                <label className="block text-sm text-slate-600 mb-1">Password</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} className="input-field pr-10" required value={adminForm.password}
                    onChange={e => setAdminForm({ ...adminForm, password: e.target.value })} placeholder="Min 6 characters" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Role</label>
                <select className="input-field" value={adminForm.role} onChange={e => setAdminForm({ ...adminForm, role: e.target.value })}>
                  <option value="admin">Admin</option>
                  <option value="superadmin">Super Admin</option>
                </select>
              </div>
            </div>
            <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl text-xs text-sky-700">
              <strong>Admin</strong> — can manage products, orders, employees and billing.<br />
              <strong>Super Admin</strong> — has full system access including role management and system settings.
            </div>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-60">
              {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Crown size={16} />}
              Create {adminForm.role === 'superadmin' ? 'Super Admin' : 'Admin'} Account
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
