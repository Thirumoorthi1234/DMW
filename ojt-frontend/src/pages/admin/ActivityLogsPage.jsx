import React, { useState, useEffect } from 'react';
import { History, Search, RefreshCw, AlertCircle } from 'lucide-react';
import { adminAPI } from '../../api/admin';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';

export const ActivityLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(logs, 6);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getActivityLogs({ search });
      if (res.success && res.data) {
        setLogs(res.data);
      }
    } catch (err) {
      console.error('Failed to load activity logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [search]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">System Audit Trail</h1>
        <p className="text-xs text-neutral-500 mt-1">Real-time audit history of system actions and modifications.</p>
      </div>

      {/* Search Input Box */}
      <div className="glass-panel p-4 rounded-2xl flex items-center gap-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search audit trail by operator name, description, or action..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>
        <button
          onClick={() => { setSearch(''); }}
          className="btn-secondary py-2.5 text-xs flex items-center gap-1.5 h-10 px-4"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Clear Search
        </button>
      </div>

      {/* Logs Table */}
      <div className="dashboard-card">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : logs.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-neutral-300" />
            <p className="text-sm font-semibold">No audit logs found matching criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">Operator</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">IP Address</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((log) => (
                  <tr key={log.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                    <td className="py-3.5 px-4 font-bold text-neutral-900">
                      {log.user ? log.user.name : 'System Scheduler'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-neutral-100 text-neutral-600 border border-neutral-200">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 leading-relaxed">{log.description}</td>
                    <td className="py-3.5 px-4 font-mono text-neutral-500">{log.ip_address || '127.0.0.1'}</td>
                    <td className="py-3.5 px-4 text-neutral-400">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              onChangePage={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLogsPage;
