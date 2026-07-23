import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Save, Users, RefreshCw, Search, Calendar } from 'lucide-react';
import { userService, attendanceService } from '../../services/index.js';
import toast from 'react-hot-toast';

const emptyForm = { name:'', email:'', phone:'', password:'emp123', role:'employee', department:'Sales', salary:'', joiningDate:'', avatar:'' };
const departments = ['Sales','Billing','Inventory','Support','Delivery'];

export default function AdminEmployees() {
  const [employees, setEmployees]   = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showForm, setShowForm]     = useState(false);
  const [form, setForm]             = useState(emptyForm);
  const [editId, setEditId]         = useState(null);
  const [search, setSearch]         = useState('');
  const [toDelete, setToDelete]     = useState(null);
  const [saving, setSaving]         = useState(false);
  const [tab, setTab]               = useState('list'); // 'list' | 'attendance'

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [empData, attData] = await Promise.all([
        userService.getEmployees(),
        attendanceService.getAllAttendance(),
      ]);
      setEmployees(empData.data?.employees || empData.employees || []);
      setAttendance(attData.data?.records || attData.records || []);
    } catch (err) {
      console.error(err);
      setEmployees([]);
      setAttendance([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        const data = await userService.updateUser(editId, form);
        const updated = data.data?.user || data.user;
        setEmployees(prev => prev.map(u => (u._id||u.id) === editId ? {...u, ...updated} : u));
        toast.success('Employee updated');
      } else {
        const data = await userService.createUser({...form, role: 'employee'});
        const newEmp = data.data?.user || data.user;
        setEmployees(prev => [newEmp, ...prev]);
        toast.success('Employee created');
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save employee');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (emp) => {
    setForm({ name:emp.name||'', email:emp.email||'', phone:emp.phone||'', password:'', role:'employee', department:emp.department||'Sales', salary:emp.salary||'', joiningDate:emp.joiningDate?.split('T')[0]||'', avatar:emp.avatar||'' });
    setEditId(emp._id||emp.id);
    setShowForm(true);
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await userService.deleteUser(toDelete._id||toDelete.id);
      setEmployees(prev => prev.filter(u => (u._id||u.id) !== (toDelete._id||toDelete.id)));
      toast.success('Employee removed');
      setToDelete(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleMarkAttendance = async (empId, status) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      await attendanceService.markAttendance({ userId: empId, date: today, status, checkIn: '09:00' });
      toast.success('Attendance marked');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark attendance');
    }
  };

  const filtered = employees.filter(e =>
    e.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.email?.toLowerCase().includes(search.toLowerCase()) ||
    e.department?.toLowerCase().includes(search.toLowerCase())
  );

  const todayStr = new Date().toISOString().split('T')[0];
  const todayAtt = attendance.filter(a => a.date?.startsWith(todayStr));

  const getTodayStatus = (empId) => {
    const rec = todayAtt.find(a => (a.user?._id||a.user||a.userId) === empId);
    return rec?.status || null;
  };

  const statusColors = { present:'bg-teal-100 text-teal-700', late:'bg-amber-100 text-amber-700', absent:'bg-rose-100 text-rose-700', half_day:'bg-violet-100 text-violet-700' };

  if (loading) return <div className="flex items-center justify-center h-64"><RefreshCw size={28} className="animate-spin text-sky-500" /></div>;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
          {['list','attendance'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab===t?'bg-white text-sky-600 shadow-sm':'text-slate-500'}`}>
              {t === 'list' ? `Employees (${employees.length})` : "Today's Attendance"}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input-field pl-8 py-2 text-sm w-48" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); }}
            className="btn-primary flex items-center gap-2 text-sm py-2">
            <Plus size={16}/> Add Employee
          </button>
        </div>
      </div>

      {/* Employees List */}
      {tab === 'list' && (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs text-slate-500 uppercase">
                {['Employee','Department','Phone','Salary','Today','Actions'].map(h => (
                  <th key={h} className="text-left py-3 px-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400">No employees found</td></tr>
              ) : filtered.map(emp => {
                const id = emp._id||emp.id;
                const todayStatus = getTodayStatus(id);
                return (
                  <tr key={id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-sky-400 to-teal-500 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                          {emp.avatar || emp.name?.[0] || '?'}
                        </div>
                        <div>
                          <div className="font-medium text-slate-800">{emp.name}</div>
                          <div className="text-xs text-slate-400">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{emp.department || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{emp.phone || '—'}</td>
                    <td className="py-3 px-4 font-medium">
                      {emp.salary ? `₹${Number(emp.salary).toLocaleString()}` : '—'}
                    </td>
                    <td className="py-3 px-4">
                      {todayStatus ? (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusColors[todayStatus]||'bg-slate-100 text-slate-600'}`}>
                          {todayStatus}
                        </span>
                      ) : (
                        <select onChange={e => e.target.value && handleMarkAttendance(id, e.target.value)}
                          defaultValue=""
                          className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white">
                          <option value="">Mark</option>
                          {['present','late','absent','half_day'].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(emp)} className="p-1.5 text-sky-600 hover:bg-sky-50 rounded-lg"><Edit2 size={14}/></button>
                        <button onClick={() => setToDelete(emp)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"><Trash2 size={14}/></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Attendance Tab */}
      {tab === 'attendance' && (
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Today — {new Date().toLocaleDateString('en-IN', {weekday:'long',day:'numeric',month:'long'})}</h3>
          <div className="grid gap-3">
            {employees.map(emp => {
              const id = emp._id||emp.id;
              const todayStatus = getTodayStatus(id);
              const rec = todayAtt.find(a => (a.user?._id||a.user||a.userId) === id);
              return (
                <div key={id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-sky-100 rounded-full flex items-center justify-center text-sky-700 font-bold text-sm">
                      {emp.avatar||emp.name?.[0]}
                    </div>
                    <div>
                      <div className="font-medium text-slate-800 text-sm">{emp.name}</div>
                      <div className="text-xs text-slate-500 flex gap-2">
                        {rec?.checkIn  && <span>🟢 {rec.checkIn}</span>}
                        {rec?.checkOut && <span>🔴 {rec.checkOut}</span>}
                        {!rec && <span>Not marked</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {todayStatus ? (
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[todayStatus]}`}>{todayStatus}</span>
                    ) : (
                      <select onChange={e => e.target.value && handleMarkAttendance(id, e.target.value)} defaultValue=""
                        className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white">
                        <option value="">Mark Status</option>
                        {['present','late','absent','half_day'].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 sticky top-0 bg-white">
              <h3 className="font-bold text-slate-800">{editId ? 'Edit' : 'Add'} Employee</h3>
              <button onClick={() => { setShowForm(false); setEditId(null); }} className="p-2 hover:bg-slate-100 rounded-xl"><X size={18}/></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { key:'name', label:'Full Name', type:'text', required:true },
                  { key:'email', label:'Email', type:'email', required:true },
                  { key:'phone', label:'Phone', type:'tel' },
                  { key:'salary', label:'Monthly Salary (₹)', type:'number' },
                  { key:'joiningDate', label:'Joining Date', type:'date' },
                  { key:'avatar', label:'Avatar (emoji/letter)', type:'text' },
                ].map(({ key, label, type, required }) => (
                  <div key={key}>
                    <label className="block text-xs text-slate-500 mb-1">{label}</label>
                    <input type={type} className="input-field text-sm" required={required}
                      value={form[key]} onChange={e => setForm({...form, [key]: e.target.value})} />
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Department</label>
                <select className="input-field text-sm" value={form.department} onChange={e => setForm({...form, department: e.target.value})}>
                  {departments.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              {!editId && (
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Password</label>
                  <input type="password" className="input-field text-sm" value={form.password}
                    onChange={e => setForm({...form, password: e.target.value})} />
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowForm(false); setEditId(null); }} className="btn-outline flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving ? <RefreshCw size={14} className="animate-spin"/> : <Save size={14}/>}
                  {saving ? 'Saving...' : editId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="font-bold text-lg mb-2">Remove Employee?</h3>
            <p className="text-slate-500 mb-5">Remove <strong>{toDelete.name}</strong> from the system?</p>
            <div className="flex gap-3">
              <button onClick={() => setToDelete(null)} className="btn-outline flex-1">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-2 bg-rose-500 text-white rounded-xl font-medium hover:bg-rose-600">Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
