import { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Lock, Save, Camera, Plus, Trash2, Star, Pencil, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/auth.service.js';
import { addressService } from '../../services/index.js';
import toast from 'react-hot-toast';

const TABS = ['profile', 'addresses', 'security'];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [tab, setTab]   = useState('profile');
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({
    name:  user?.name  || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const [address, setAddress] = useState({
    street: user?.address?.street || '',
    city:   user?.address?.city   || '',
    state:  user?.address?.state  || '',
    pin:    user?.address?.pin    || '',
  });

  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [togglingTwoFactor, setTogglingTwoFactor] = useState(false);

  const handleToggleTwoFactor = async () => {
    setTogglingTwoFactor(true);
    try {
      const data = await authService.toggleTwoFactor();
      updateUser({ twoFactorEnabled: data.twoFactorEnabled ?? data.data?.twoFactorEnabled });
      toast.success(data.message || (data.data?.twoFactorEnabled ? 'Two-factor authentication enabled' : 'Two-factor authentication disabled'));
    } catch (err) {
      toast.error('Could not update two-factor authentication');
    } finally {
      setTogglingTwoFactor(false);
    }
  };

  const [addresses, setAddresses] = useState([]);
  const [addressLoading, setAddressLoading] = useState(true);
  const [editingAddr, setEditingAddr] = useState(null); // null = not editing, {} = new, {...} = existing
  const [addrSaving, setAddrSaving] = useState(false);
  const emptyAddrForm = { label: 'Home', name: user?.name || '', phone: user?.phone || '', street: '', city: '', state: '', pin: '' };
  const [addrForm, setAddrForm] = useState(emptyAddrForm);

  useEffect(() => {
    if (tab !== 'addresses') return;
    const load = async () => {
      setAddressLoading(true);
      try {
        const data = await addressService.getAddresses();
        setAddresses(data.addresses || data.data?.addresses || []);
      } catch (err) {
        console.error(err);
      } finally {
        setAddressLoading(false);
      }
    };
    load();
  }, [tab]);

  const openNewAddressForm = () => { setAddrForm(emptyAddrForm); setEditingAddr({}); };
  const openEditAddressForm = (addr) => { setAddrForm({ label: addr.label, name: addr.name, phone: addr.phone, street: addr.street, city: addr.city, state: addr.state, pin: addr.pin }); setEditingAddr(addr); };
  const closeAddressForm = () => setEditingAddr(null);

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setAddrSaving(true);
    try {
      let data;
      if (editingAddr?._id) {
        data = await addressService.updateAddress(editingAddr._id, addrForm);
        toast.success('Address updated');
      } else {
        data = await addressService.addAddress(addrForm);
        toast.success('Address saved');
      }
      setAddresses(data.addresses || data.data?.addresses || []);
      closeAddressForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save address');
    } finally {
      setAddrSaving(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Remove this address?')) return;
    try {
      const data = await addressService.deleteAddress(id);
      setAddresses(data.addresses || data.data?.addresses || []);
      toast.success('Address removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove address');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      const data = await addressService.setDefault(id);
      setAddresses(data.addresses || data.data?.addresses || []);
    } catch (err) {
      toast.error('Could not update default address');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await authService.updateProfile({ ...profile, address });
      updateUser(data.user || data.data?.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (pw.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setSaving(true);
    try {
      await authService.changePassword({
        currentPassword: pw.currentPassword,
        newPassword: pw.newPassword,
      });
      toast.success('Password changed successfully!');
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">My Profile</h1>

      {/* Avatar */}
      <div className="card p-6 mb-6 flex items-center gap-5">
        <div className="relative">
          <div className="w-20 h-20 bg-gradient-to-br from-sky-500 to-teal-500 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg">
            {user?.avatar || user?.name?.[0] || 'U'}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">{user?.name}</h2>
          <p className="text-slate-500 text-sm">{user?.email}</p>
          <span className="inline-block mt-1 px-2 py-0.5 bg-sky-100 text-sky-700 text-xs font-semibold rounded-full capitalize">
            {user?.role}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-6">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg capitalize transition-all ${
              tab === t ? 'bg-white text-sky-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && (
        <form onSubmit={handleProfileSave} className="card p-6 space-y-4">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-2">
            <User size={18} className="text-sky-600" /> Personal Information
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-600 mb-1">Full Name</label>
              <input className="input-field" value={profile.name}
                onChange={e => setProfile({ ...profile, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Email</label>
              <input className="input-field" type="email" value={profile.email}
                onChange={e => setProfile({ ...profile, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">Phone</label>
              <input className="input-field" value={profile.phone}
                onChange={e => setProfile({ ...profile, phone: e.target.value })} />
            </div>
          </div>
          <button type="submit" disabled={saving}
            className="btn-primary flex items-center gap-2 disabled:opacity-60">
            {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {/* Addresses Tab */}
      {tab === 'addresses' && (
        <div className="space-y-4">
          {editingAddr !== null ? (
            <form onSubmit={handleAddressSubmit} className="card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                  <MapPin size={18} className="text-sky-600" /> {editingAddr._id ? 'Edit Address' : 'New Address'}
                </h3>
                <button type="button" onClick={closeAddressForm} className="text-slate-400 hover:text-slate-600">
                  <X size={18} />
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Label</label>
                  <input className="input-field" placeholder="Home, Clinic, etc." value={addrForm.label}
                    onChange={e => setAddrForm({ ...addrForm, label: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Contact Name</label>
                  <input className="input-field" value={addrForm.name}
                    onChange={e => setAddrForm({ ...addrForm, name: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Phone</label>
                  <input className="input-field" value={addrForm.phone}
                    onChange={e => setAddrForm({ ...addrForm, phone: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Street Address</label>
                <input className="input-field" value={addrForm.street}
                  onChange={e => setAddrForm({ ...addrForm, street: e.target.value })} required />
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">City</label>
                  <input className="input-field" value={addrForm.city}
                    onChange={e => setAddrForm({ ...addrForm, city: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">State</label>
                  <input className="input-field" value={addrForm.state}
                    onChange={e => setAddrForm({ ...addrForm, state: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">PIN Code</label>
                  <input className="input-field" value={addrForm.pin}
                    onChange={e => setAddrForm({ ...addrForm, pin: e.target.value })} required />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={addrSaving}
                  className="btn-primary flex items-center gap-2 disabled:opacity-60">
                  {addrSaving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
                  {addrSaving ? 'Saving...' : 'Save Address'}
                </button>
                <button type="button" onClick={closeAddressForm} className="btn-outline">Cancel</button>
              </div>
            </form>
          ) : (
            <>
              {addressLoading ? (
                <div className="card p-8 text-center text-slate-400">Loading addresses...</div>
              ) : addresses.length === 0 ? (
                <div className="card p-8 text-center">
                  <MapPin size={28} className="mx-auto mb-2 text-slate-300" />
                  <p className="text-slate-500 mb-4">No saved addresses yet.</p>
                  <button onClick={openNewAddressForm} className="btn-primary inline-flex items-center gap-2">
                    <Plus size={16} /> Add Your First Address
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid md:grid-cols-2 gap-4">
                    {addresses.map(addr => (
                      <div key={addr._id} className={`card p-4 relative ${addr.isDefault ? 'ring-2 ring-sky-500' : ''}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                            <MapPin size={14} className="text-sky-600" /> {addr.label}
                          </span>
                          {addr.isDefault && (
                            <span className="text-[10px] bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                              <Star size={10} fill="currentColor" /> Default
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-600">{addr.name} · {addr.phone}</p>
                        <p className="text-sm text-slate-500 mt-1">{addr.street}, {addr.city}, {addr.state} - {addr.pin}</p>
                        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-100">
                          {!addr.isDefault && (
                            <button onClick={() => handleSetDefault(addr._id)} className="text-xs text-sky-600 hover:text-sky-700 font-medium">
                              Set as default
                            </button>
                          )}
                          <button onClick={() => openEditAddressForm(addr)} className="text-xs text-slate-500 hover:text-slate-700 font-medium flex items-center gap-1 ml-auto">
                            <Pencil size={12} /> Edit
                          </button>
                          <button onClick={() => handleDeleteAddress(addr._id)} className="text-xs text-rose-500 hover:text-rose-700 font-medium flex items-center gap-1">
                            <Trash2 size={12} /> Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button onClick={openNewAddressForm} className="btn-outline flex items-center gap-2">
                    <Plus size={16} /> Add New Address
                  </button>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* Security Tab */}
      {tab === 'security' && (
        <form onSubmit={handlePasswordSave} className="card p-6 space-y-4">
          <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-2">
            <Lock size={18} className="text-sky-600" /> Change Password
          </h3>
          {[
            { key: 'currentPassword', label: 'Current Password' },
            { key: 'newPassword',     label: 'New Password' },
            { key: 'confirm',         label: 'Confirm New Password' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="block text-sm text-slate-600 mb-1">{label}</label>
              <input type="password" className="input-field"
                value={pw[key]}
                onChange={e => setPw({ ...pw, [key]: e.target.value })}
                placeholder="••••••••" />
            </div>
          ))}
          <button type="submit" disabled={saving}
            className="btn-primary flex items-center gap-2 disabled:opacity-60">
            {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Lock size={16} />}
            {saving ? 'Saving...' : 'Update Password'}
          </button>
        </form>
      )}

      {tab === 'security' && ['employee', 'admin', 'superadmin'].includes(user?.role) && (
        <div className="card p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center shrink-0">
                <ShieldCheck size={20} className="text-sky-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">Two-Factor Authentication</h3>
                <p className="text-sm text-slate-500 mt-0.5 max-w-md">
                  {user.twoFactorEnabled
                    ? "Enabled — we'll email you a verification code each time you sign in."
                    : 'Add an extra layer of security. When enabled, a code is emailed to you at every login.'}
                </p>
              </div>
            </div>
            <button
              onClick={handleToggleTwoFactor}
              disabled={togglingTwoFactor}
              className={`shrink-0 relative w-12 h-7 rounded-full transition-colors ${user.twoFactorEnabled ? 'bg-sky-600' : 'bg-slate-300'} disabled:opacity-60`}
            >
              <span className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${user.twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
