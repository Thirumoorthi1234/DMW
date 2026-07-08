import React, { useState, useEffect } from 'react';
import { Award, Check, Send, AlertCircle } from 'lucide-react';
import { trainerAPI } from '../../api/trainer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';
import toast from 'react-hot-toast';

export const CertificateIssuance = () => {
  const [eligibles, setEligibles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(eligibles, 6);

  const fetchEligibleTrainees = async () => {
    setLoading(true);
    try {
      const res = await trainerAPI.getEligibles();
      if (res.success && res.data) {
        setEligibles(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEligibleTrainees();
  }, []);

  const handleIssue = async (userId, programId) => {
    if (!window.confirm('Generate and dispatch formal digital certificate of OJT completion for this trainee?')) return;
    setSubmitting(true);
    try {
      const res = await trainerAPI.issueCertificate(userId, programId);
      if (res.success) {
        toast.success(res.message || 'Completion certificate generated successfully!');
        fetchEligibleTrainees();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Certificates Center</h1>
        <p className="text-xs text-neutral-500 mt-1">Issue formal OJT completion certificates to trainees reaching 100% curriculum completion.</p>
      </div>

      <div className="dashboard-card">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : eligibles.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-neutral-300 animate-pulse" />
            <p className="text-sm font-semibold">No trainees currently eligible for certificate issuance.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">Trainee Name</th>
                  <th className="py-3 px-4">Employee ID</th>
                  <th className="py-3 px-4">Completed OJT Program</th>
                  <th className="py-3 px-4">Syllabus Progress</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((el) => (
                  <tr key={el.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                    <td className="py-3.5 px-4 font-bold text-neutral-900">{el.name}</td>
                    <td className="py-3.5 px-4 font-mono font-semibold">{el.employee_id || 'N/A'}</td>
                    <td className="py-3.5 px-4 font-semibold">{el.program?.title}</td>
                    <td className="py-3.5 px-4 w-1/4">
                      <div className="flex items-center gap-3">
                        <div className="w-full bg-neutral-200 h-2 rounded-full overflow-hidden">
                          <div className="bg-primary h-full rounded-full" style={{ width: '100%' }} />
                        </div>
                        <span className="font-extrabold text-neutral-800 text-[10px]">100%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleIssue(el.id, el.program_id)}
                        disabled={submitting}
                        className="btn-primary py-1.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ml-auto"
                      >
                        <Award className="w-3.5 h-3.5 text-white" />
                        Issue Certificate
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
    </div>
  );
};

export default CertificateIssuance;
