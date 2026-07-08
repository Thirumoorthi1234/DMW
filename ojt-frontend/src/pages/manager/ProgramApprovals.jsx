import React, { useState, useEffect } from 'react';
import { ClipboardCheck, Check, X, Eye, FileText, AlertCircle } from 'lucide-react';
import { managerAPI } from '../../api/manager';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';
import toast from 'react-hot-toast';

export const ProgramApprovals = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedProg, setSelectedProg] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(programs, 6);

  const fetchPendingPrograms = async () => {
    setLoading(true);
    try {
      const res = await managerAPI.getPrograms({ status: 'pending' });
      if (res.success && res.data) {
        setPrograms(res.data);
      }
    } catch (err) {
      console.error('Failed to load approvals queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingPrograms();
  }, []);

  const handleOpenDetails = (prog) => {
    setSelectedProg(prog);
    setShowRejectForm(false);
    setRejectReason('');
    setIsDetailsOpen(true);
  };

  const handleApprove = async (id) => {
    if (!window.confirm('Approve this training program for active trainee enrollments?')) return;
    setSubmitting(true);
    try {
      const res = await managerAPI.approveProgram(id);
      if (res.success) {
        toast.success(res.message || 'Program approved and live!');
        setIsDetailsOpen(false);
        fetchPendingPrograms();
      }
    } catch (err) {
      console.error('Failed to approve program:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectReason) {
      toast.error('Please enter a rejection feedback reason.');
      return;
    }
    
    setSubmitting(true);
    try {
      const res = await managerAPI.rejectProgram(selectedProg.id, rejectReason);
      if (res.success) {
        toast.success(res.message || 'Program rejected and returned to draft.');
        setIsDetailsOpen(false);
        fetchPendingPrograms();
      }
    } catch (err) {
      console.error('Failed to reject program:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Approvals Inbox</h1>
        <p className="text-xs text-neutral-500 mt-1">Review new training courses compiled by supervisors prior to launch.</p>
      </div>

      <div className="dashboard-card">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : programs.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 space-y-2">
            <ClipboardCheck className="w-8 h-8 mx-auto text-neutral-300" />
            <p className="text-sm font-semibold">No pending programs require review.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">OJT Title</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Trainer / Compiler</th>
                  <th className="py-3 px-4">Tentative Dates</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((p) => (
                  <tr key={p.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                    <td className="py-3.5 px-4 font-bold text-neutral-900">{p.title}</td>
                    <td className="py-3.5 px-4 font-semibold">{p.department?.name || 'General'}</td>
                    <td className="py-3.5 px-4">{p.trainer?.name}</td>
                    <td className="py-3.5 px-4 font-semibold">
                      {p.start_date} to {p.end_date}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenDetails(p)}
                        className="btn-secondary py-1.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Audits Detail
                      </button>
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

      {/* Details & Decision Modal */}
      {isDetailsOpen && selectedProg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl p-6 shadow-2xl animate-scale-up overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div>
                <h3 className="font-extrabold text-neutral-900 text-base">{selectedProg.title}</h3>
                <span className="text-[10px] text-neutral-400 block mt-0.5">Compiled by Trainer {selectedProg.trainer?.name}</span>
              </div>
              <button
                onClick={() => setIsDetailsOpen(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-xl text-neutral-400 hover:text-neutral-700 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-4">
              {/* Syllabus Info */}
              <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-100 text-xs">
                <span className="font-bold text-neutral-700 uppercase tracking-widest text-[10px] block mb-2">Program Description</span>
                <p className="text-neutral-500 leading-relaxed">{selectedProg.description}</p>
              </div>

              {/* Modules List */}
              <div className="space-y-2">
                <span className="font-bold text-neutral-700 uppercase tracking-widest text-[10px] block">Course Modules Syllabus ({selectedProg.modules?.length || 0})</span>
                {selectedProg.modules?.length === 0 ? (
                  <p className="text-xs text-red-400 italic">No training modules added to this syllabus yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {selectedProg.modules?.map((mod, index) => (
                      <div key={mod.id} className="p-3 bg-white border border-neutral-200 rounded-xl flex gap-3 items-start">
                        <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                          {index + 1}
                        </span>
                        <div>
                          <h4 className="font-bold text-neutral-800 text-xs">{mod.title}</h4>
                          <p className="text-[10px] text-neutral-400 mt-0.5 leading-relaxed">{mod.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Decision Section */}
              {!showRejectForm ? (
                <div className="flex items-center justify-end gap-3 pt-6 border-t border-neutral-100">
                  <button
                    onClick={() => setShowRejectForm(true)}
                    className="btn-secondary text-red-500 border-red-100 hover:bg-red-50 text-xs font-bold py-2.5 px-4"
                  >
                    <X className="w-4 h-4" />
                    Reject Program
                  </button>
                  <button
                    onClick={() => handleApprove(selectedProg.id)}
                    disabled={submitting}
                    className="btn-primary text-xs font-bold py-2.5 px-6"
                  >
                    <Check className="w-4 h-4" />
                    Approve Syllabus
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReject} className="space-y-3 pt-4 border-t border-neutral-100 animate-slide-up">
                  <div>
                    <label className="block text-[10px] font-bold text-red-600 uppercase tracking-widest mb-1.5">Rejection feedback reason</label>
                    <textarea
                      required
                      rows="3"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      className="w-full p-2.5 bg-red-50/20 border border-red-200 rounded-xl text-xs focus:ring-1 focus:ring-red-400 focus:outline-none"
                      placeholder="Specify required edits (e.g. syllabus incomplete, need additional module on privacy guidelines)..."
                    />
                  </div>
                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowRejectForm(false)}
                      className="btn-secondary text-xs font-bold py-2.5"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-danger text-xs font-bold py-2.5 px-6"
                    >
                      Confirm Rejection
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgramApprovals;
