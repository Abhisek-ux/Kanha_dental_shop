export default function Table({ columns, data, emptyMsg = 'No data found', loading = false }) {
  if (loading) return (
    <div className="card overflow-hidden">
      <div className="animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex gap-4 p-4 border-b border-slate-50">
            {columns.map((_, j) => <div key={j} className="flex-1 h-4 bg-slate-100 rounded" />)}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="table-header">
            <tr>
              {columns.map(col => (
                <th key={col.key} className={`px-4 py-3 text-left ${col.className || ''}`}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.length === 0 ? (
              <tr><td colSpan={columns.length} className="text-center py-12 text-slate-400">{emptyMsg}</td></tr>
            ) : data.map((row, i) => (
              <tr key={row._id || row.id || i} className="hover:bg-slate-50 transition-colors">
                {columns.map(col => (
                  <td key={col.key} className={`px-4 py-3 ${col.tdClass || ''}`}>
                    {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
