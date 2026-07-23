import { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw, Receipt, Package, Archive, UserCheck, Users, Tag,
  LogIn, Settings, ShoppingBag, Filter, X, Clock, Activity,
} from 'lucide-react';
import { activityLogService, userService } from '../../services/index.js';

const CATEGORY_META = {
  billing:    { icon: Receipt,     label: 'Billing',    badge: 'bg-teal-100 text-teal-700' },
  order:      { icon: ShoppingBag, label: 'Orders',      badge: 'bg-sky-100 text-sky-700' },
  product:    { icon: Package,     label: 'Products',    badge: 'bg-violet-100 text-violet-700' },
  inventory:  { icon: Archive,     label: 'Inventory',   badge: 'bg-amber-100 text-amber-700' },
  attendance: { icon: UserCheck,   label: 'Attendance',  badge: 'bg-emerald-100 text-emerald-700' },
  user:       { icon: Users,       label: 'User Mgmt',   badge: 'bg-rose-100 text-rose-700' },
  coupon:     { icon: Tag,         label: 'Coupons',     badge: 'bg-fuchsia-100 text-fuchsia-700' },
  auth:       { icon: LogIn,       label: 'Login',       badge: 'bg-slate-100 text-slate-700' },
  settings:   { icon: Settings,    label: 'Settings',    badge: 'bg-orange-100 text-orange-700' },
};

const ROLE_BADGE = {
  superadmin: 'bg-amber-100 text-amber-700',
  admin:      'bg-sky-100 text-sky-700',
  employee:   'bg-teal-100 text-teal-700',
};

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default function AdminActivityLog() {
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({ user: '', category: '', from: '', to: '' });
  const [showFilters, setShowFilters] = useState(false);

  const fetchLogs = useCallback(async (pageNum = 1) => {
    try {
      const params = { page: pageNum, limit: 30 };
      if (filters.user) params.user = filters.user;
      if (filters.category) params.category = filters.category;
      if (filters.from) params.from = filters.from;
      if (filters.to) params.to = filters.to;

      const data = await activityLogService.getLogs(params);
      setLogs(data.logs || data.data?.logs || []);
      setTotalPages(data.totalPages || data.data?.totalPages || 1);
      setPage(pageNum);
    } catch (err) {
      console.error(err);
    }
  }, [filters]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [staffData, summaryData] = await Promise.all([
          userService.getAllUsers(),
          activityLogService.getSummary(),
        ]);
        const allUsers = staffData.users || staffData.data?.users || [];
        setStaff(allUsers.filter(u => ['employee', 'admin', 'superadmin'].includes(u.role)));
        setSummary(summaryData.summary || summaryData.data?.summary || []);
        await fetchLogs(1);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!loading) fetchLogs(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchLogs(page);
    setRefreshing(false);
  };

  const clearFilters = () => setFilters({ user: '', category: '', from: '', to: '' });
  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <RefreshCw size={28} className="animate-spin text-sky-500" />
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="page-header">
        <div>
          <h1 className="page-title">Activity Log</h1>
          <p className="text-sm text-slate-500 mt-0.5">Track every action taken by employees and admins</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowFilters(!showFilters)} className="btn-outline text-sm py-2 px-3 flex items-center gap-1.5">
            <Filter size={14} /> Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </button>
          <button onClick={handleRefresh} disabled={refreshing} className="btn-outline text-sm py-2 px-3 flex items-center gap-1.5">
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* Most active staff (last 30 days) */}
      {summary.length > 0 && (
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <Activity size={16} className="text-sky-600" /> Most Active — Last 30 Days
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {summary.slice(0, 8).map(s => (
              <button
                key={s._id}
                onClick={() => setFilters(f => ({ ...f, user: s._id }))}
                className="text-left p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-800 truncate">{s.userName}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0 ml-1 ${ROLE_BADGE[s.userRole] || 'bg-slate-100 text-slate-700'}`}>
                    {s.userRole}
                  </span>
                </div>
                <div className="text-xs text-slate-500">{s.totalActions} actions · last {timeAgo(s.lastActive)}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filters panel */}
      {showFilters && (
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-700">Filter Activity</span>
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1">
                <X size={12} /> Clear all
              </button>
            )}
          </div>
          <div className="grid sm:grid-cols-4 gap-3">
            <select value={filters.user} onChange={e => setFilters(f => ({ ...f, user: e.target.value }))} className="input-field py-2 text-sm">
              <option value="">All employees</option>
              {staff.map(s => <option key={s._id || s.id} value={s._id || s.id}>{s.name} ({s.role})</option>)}
            </select>
            <select value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))} className="input-field py-2 text-sm">
              <option value="">All categories</option>
              {Object.entries(CATEGORY_META).map(([key, m]) => <option key={key} value={key}>{m.label}</option>)}
            </select>
            <input type="date" value={filters.from} onChange={e => setFilters(f => ({ ...f, from: e.target.value }))} className="input-field py-2 text-sm" />
            <input type="date" value={filters.to} onChange={e => setFilters(f => ({ ...f, to: e.target.value }))} className="input-field py-2 text-sm" />
          </div>
        </div>
      )}

      {/* Log list */}
      <div className="card divide-y divide-slate-100">
        {logs.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Clock size={32} className="mx-auto mb-2 opacity-50" />
            No activity recorded for this filter.
          </div>
        ) : logs.map(log => {
          const meta = CATEGORY_META[log.category] || CATEGORY_META.settings;
          const Icon = meta.icon;
          return (
            <div key={log._id} className="p-4 flex items-start gap-3 hover:bg-slate-50 transition-colors">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${meta.badge}`}>
                <Icon size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-slate-800 text-sm">{log.userName}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${ROLE_BADGE[log.userRole] || 'bg-slate-100 text-slate-700'}`}>
                    {log.userRole}
                  </span>
                  <span className="text-xs text-slate-400">{log.action}</span>
                </div>
                {log.details && <p className="text-sm text-slate-600 mt-0.5">{log.details}</p>}
              </div>
              <span className="text-xs text-slate-400 shrink-0 whitespace-nowrap">{timeAgo(log.createdAt)}</span>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button disabled={page <= 1} onClick={() => fetchLogs(page - 1)} className="btn-outline text-sm py-1.5 px-3 disabled:opacity-40">
            Previous
          </button>
          <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => fetchLogs(page + 1)} className="btn-outline text-sm py-1.5 px-3 disabled:opacity-40">
            Next
          </button>
        </div>
      )}
    </div>
  );
}
