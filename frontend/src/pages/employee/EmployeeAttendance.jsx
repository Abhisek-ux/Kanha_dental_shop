import { useState, useEffect } from 'react';
import { Clock, LogIn, LogOut, CheckCircle, AlertCircle, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { attendanceService } from '../../services/index.js';
import toast from 'react-hot-toast';

const statusColors = { present:'bg-teal-100 text-teal-700', late:'bg-amber-100 text-amber-700', absent:'bg-rose-100 text-rose-700', half_day:'bg-violet-100 text-violet-700', holiday:'bg-sky-100 text-sky-700' };

export default function EmployeeAttendance() {
  const { user } = useAuth();
  const [time, setTime]         = useState(new Date());
  const [today, setToday]       = useState(null);
  const [history, setHistory]   = useState([]);
  const [summary, setSummary]   = useState({ present:0, late:0, absent:0, total:0 });
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(true);

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { fetchAttendance(); }, []);

  const fetchAttendance = async () => {
    setFetching(true);
    try {
      const data = await attendanceService.getMyAttendance();
      const records = data.data?.records || data.records || [];
      setHistory(records);

      const todayStr = new Date().toISOString().split('T')[0];
      const todayRec = records.find(r => r.date === todayStr || r.date?.startsWith(todayStr));
      setToday(todayRec || null);

      const now = new Date();
      setSummary({
        present: records.filter(r => r.status === 'present').length,
        late:    records.filter(r => r.status === 'late').length,
        absent:  records.filter(r => r.status === 'absent').length,
        total:   records.length,
      });
    } catch (err) {
      console.error('Attendance fetch error:', err);
    } finally {
      setFetching(false);
    }
  };

  const handleCheckIn = async () => {
    setLoading(true);
    try {
      const data = await attendanceService.checkIn();
      const record = data.data?.record || data.record;
      setToday(record);
      toast.success(`Checked in at ${record?.checkIn || new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })}`);
      fetchAttendance();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    try {
      const data = await attendanceService.checkOut();
      const record = data.data?.record || data.record;
      setToday(record);
      toast.success(`Checked out at ${record?.checkOut || new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })}`);
      fetchAttendance();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Check-out failed');
    } finally {
      setLoading(false);
    }
  };

  const canCheckIn  = !today?.checkIn;
  const canCheckOut = today?.checkIn && !today?.checkOut;

  return (
    <div className="space-y-6">
      {/* Live Clock */}
      <div className="card p-6 text-center bg-gradient-to-br from-sky-500 to-teal-500 text-white">
        <div className="text-5xl font-mono font-bold mb-2">
          {time.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:true })}
        </div>
        <div className="text-sky-100">
          {time.toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
        </div>
        {today && (
          <div className={`inline-block mt-3 px-3 py-1 rounded-full text-sm font-semibold ${statusColors[today.status] || 'bg-white/20 text-white'}`}>
            {(today.status || '').replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
          </div>
        )}
      </div>

      {/* Check-in / Check-out */}
      <div className="grid grid-cols-2 gap-4">
        <button onClick={handleCheckIn} disabled={!canCheckIn || loading}
          className="card p-6 text-center hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed group">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 transition-colors ${canCheckIn ? 'bg-teal-100 group-hover:bg-teal-200' : 'bg-slate-100'}`}>
            <LogIn size={24} className={canCheckIn ? 'text-teal-600' : 'text-slate-400'} />
          </div>
          <div className="font-semibold text-slate-800">Check In</div>
          {today?.checkIn
            ? <div className="text-sm text-teal-600 mt-1">✓ {today.checkIn}</div>
            : <div className="text-xs text-slate-400 mt-1">Before 9:15 AM = Present</div>}
        </button>

        <button onClick={handleCheckOut} disabled={!canCheckOut || loading}
          className="card p-6 text-center hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed group">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 transition-colors ${canCheckOut ? 'bg-rose-100 group-hover:bg-rose-200' : 'bg-slate-100'}`}>
            <LogOut size={24} className={canCheckOut ? 'text-rose-500' : 'text-slate-400'} />
          </div>
          <div className="font-semibold text-slate-800">Check Out</div>
          {today?.checkOut
            ? <div className="text-sm text-rose-500 mt-1">✓ {today.checkOut}</div>
            : <div className="text-xs text-slate-400 mt-1">{today?.checkIn ? 'Ready to check out' : 'Check in first'}</div>}
        </button>
      </div>

      {/* Monthly Summary */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
          <Calendar size={18} className="text-sky-600" /> This Month
        </h3>
        <div className="grid grid-cols-4 gap-3">
          {[
            { label:'Present', value:summary.present, bg: 'bg-teal-50', text: 'text-teal-600' },
            { label:'Late',    value:summary.late,    bg: 'bg-amber-50', text: 'text-amber-600' },
            { label:'Absent',  value:summary.absent,  bg: 'bg-rose-50', text: 'text-rose-600' },
            { label:'Total',   value:summary.total,   bg: 'bg-sky-50', text: 'text-sky-600' },
          ].map(({ label, value, bg, text }) => (
            <div key={label} className={`text-center p-3 ${bg} rounded-xl`}>
              <div className={`text-2xl font-bold ${text}`}>{value}</div>
              <div className="text-xs text-slate-500 mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Attendance History */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-3">Attendance History</h3>
        {fetching ? (
          <div className="text-center py-8 text-slate-400">Loading...</div>
        ) : history.length === 0 ? (
          <div className="text-center py-8 text-slate-400">No attendance records yet</div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {history.slice(0,30).map((rec,i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                <div>
                  <div className="text-sm font-medium text-slate-800">
                    {new Date(rec.date).toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' })}
                  </div>
                  <div className="text-xs text-slate-500 flex gap-3">
                    {rec.checkIn  && <span>🟢 In: {rec.checkIn}</span>}
                    {rec.checkOut && <span>🔴 Out: {rec.checkOut}</span>}
                  </div>
                </div>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColors[rec.status] || 'bg-slate-100 text-slate-600'}`}>
                  {(rec.status || '').replace('_',' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
