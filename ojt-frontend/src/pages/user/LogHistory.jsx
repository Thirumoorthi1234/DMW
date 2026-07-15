import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { History, Plus, AlertCircle, Clock, Check, X } from 'lucide-react';
import { userAPI } from '../../api/user';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';

export const LogHistory = () => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(logs, 6);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await userAPI.getLogs();
        if (res.success && res.data) {
          setLogs(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="px-2 py-0.5 bg-green-100 text-green-700 border border-green-200 rounded text-[9px] font-bold uppercase tracking-wider flex items-center gap-0.5 w-fit">
            <Check className="w-3 h-3" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="px-2 py-0.5 bg-red-100 text-red-700 border border-red-200 rounded text-[9px] font-bold uppercase tracking-wider flex items-center gap-0.5 w-fit">
            <X className="w-3 h-3" />
            Rejected
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 border border-amber-200 rounded text-[9px] font-bold uppercase tracking-wider flex items-center gap-0.5 w-fit">
            <Clock className="w-3 h-3" />
            Pending Review
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">OJT Daily Logs</h1>
          <p className="text-xs text-neutral-500 mt-1">Audit historic rendered hours and supervisor assessment feedback status.</p>
        </div>
        <Link
          to="/user/logs/new"
          className="btn-primary w-full sm:w-auto text-xs uppercase tracking-wider font-bold py-3 text-white"
        >
          <Plus className="w-4 h-4" />
          Submit Daily Log
        </Link>
      </div>

      {/* Database logs */}
      <div className="dashboard-card">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : logs.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-neutral-300 animate-pulse" />
            <p className="text-sm font-semibold">You have not filed any training logs yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">Log Date</th>
                  <th className="py-3 px-4">Syllabus Module</th>
                  <th className="py-3 px-4">Hours Rendered</th>
                  <th className="py-3 px-4">Performed Tasks</th>
                  <th className="py-3 px-4">Supervisor Remarks</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((log) => (
                  <tr key={log.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                    <td className="py-3.5 px-4 font-semibold">{log.log_date ? log.log_date.split('T')[0] : ''}</td>
                    <td className="py-3.5 px-4 font-semibold">{log.module?.title || 'General'}</td>
                    <td className="py-3.5 px-4 font-extrabold text-neutral-800">{log.hours_rendered} hrs</td>
                    <td className="py-3.5 px-4 max-w-xs truncate leading-relaxed">{log.activity_details}</td>
                    <td className="py-3.5 px-4 max-w-xs truncate italic text-neutral-400">
                      {log.trainer_remarks || 'Awaiting supervisor remarks'}
                    </td>
                    <td className="py-3.5 px-4">{getStatusBadge(log.status)}</td>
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

export default LogHistory;
