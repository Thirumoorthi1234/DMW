import React, { useState, useEffect } from 'react';
import { ClipboardCheck, Check, X, Search, RefreshCw, AlertCircle } from 'lucide-react';
import { trainerAPI } from '../../api/trainer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';
import toast from 'react-hot-toast';

export const LogsReview = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [submitting, setSubmitting] = useState(false);

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(logs, 6);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await trainerAPI.getLogs({ status: statusFilter });
      if (res.success && res.data) {
        setLogs(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [statusFilter]);

  const handleApprove = async (id) => {
    if (!window.confirm('Approve this trainee daily activity log entry?')) return;
    setSubmitting(true);
    try {
      const res = await trainerAPI.approveLog(id, 'Approved by trainer.');
      if (res.success) {
        toast.success(res.message || 'Log approved successfully!');
        fetchLogs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Specify required edits or rejection reason:');
    if (!reason) {
      toast.error('Rejection remarks are required.');
      return;
    }
    
    setSubmitting(true);
    try {
      const res = await trainerAPI.rejectLog(id, reason);
      if (res.success) {
        toast.success(res.message || 'Log rejected and returned for correction.');
        fetchLogs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Trainee OJT Log Reviews</h1>
        <p className="text-xs text-neutral-500 mt-1">Audit daily and weekly training activity logs submitted by trainees.</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-neutral-200 gap-2">
        <button
          onClick={() => setStatusFilter('pending')}
          className={`py-2.5 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${
            statusFilter === 'pending' ? 'border-primary text-primary' : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Pending Review
        </button>
        <button
          onClick={() => setStatusFilter('approved')}
          className={`py-2.5 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${
            statusFilter === 'approved' ? 'border-primary text-primary' : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Approved
        </button>
        <button
          onClick={() => setStatusFilter('rejected')}
          className={`py-2.5 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${
            statusFilter === 'rejected' ? 'border-primary text-primary' : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Rejected
        </button>
      </div>

      {/* Logs Table */}
      <div className="dashboard-card">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : logs.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 space-y-2">
            <ClipboardCheck className="w-8 h-8 mx-auto text-neutral-300 animate-pulse" />
            <p className="text-sm font-semibold">No logs in this category.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">Trainee</th>
                  <th className="py-3 px-4">Log Date</th>
                  <th className="py-3 px-4">Hours</th>
                  <th className="py-3 px-4">Tasks Description</th>
                  <th className="py-3 px-4">Key Achievements / Remarks</th>
                  {statusFilter === 'pending' && <th className="py-3 px-4 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((log) => (
                  <tr key={log.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                    <td className="py-3.5 px-4 font-bold text-neutral-900">{log.user?.name}</td>
                    <td className="py-3.5 px-4 font-semibold">{log.log_date ? log.log_date.split('T')[0] : ''}</td>
                    <td className="py-3.5 px-4 font-extrabold text-primary">{log.hours_rendered} hrs</td>
                    <td className="py-3.5 px-4 leading-relaxed max-w-xs truncate">{log.activity_details || log.activities}</td>
                    <td className="py-3.5 px-4 max-w-xs truncate italic">{log.trainer_remarks || log.review_remarks || 'No remarks recorded'}</td>
                    {statusFilter === 'pending' && (
                      <td className="py-3.5 px-4 text-right space-x-2 shrink-0">
                        <button
                          onClick={() => handleReject(log.id)}
                          disabled={submitting}
                          className="p-1.5 text-red-500 hover:bg-red-50 border border-red-100 rounded-lg transition-colors inline-flex items-center"
                          title="Reject Log"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleApprove(log.id)}
                          disabled={submitting}
                          className="p-1.5 bg-white text-green-600 hover:bg-green-50 border border-green-100 rounded-lg transition-colors inline-flex items-center"
                          title="Approve Log"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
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

export default LogsReview;
