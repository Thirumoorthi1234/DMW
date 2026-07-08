import React, { useState, useEffect } from 'react';
import { Users, GraduationCap, Search, ChevronRight, X, AlertCircle } from 'lucide-react';
import { trainerAPI } from '../../api/trainer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';

export const TraineesTracker = () => {
  const [trainees, setTrainees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [selectedUser, setSelectedUser] = useState(null);
  const [details, setDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(trainees, 6);

  const fetchTrainees = async () => {
    setLoading(true);
    try {
      const res = await trainerAPI.getTrainees({ search });
      if (res.success && res.data) {
        const list = Array.isArray(res.data) ? res.data : (res.data.data || []);
        setTrainees(list);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainees();
  }, [search]);

  const handleOpenDetails = async (user) => {
    setSelectedUser(user);
    setLoadingDetails(true);
    try {
      const res = await trainerAPI.getTraineeProgress(user.id);
      if (res.success && res.data) {
        setDetails(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetails(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Trainees Tracker</h1>
        <p className="text-xs text-neutral-500 mt-1">Audit active OJT completions, log entries, and certifications progress for enrolled trainees.</p>
      </div>

      {/* Search Bar */}
      <div className="glass-panel p-4 rounded-2xl">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search trainees by name, email, or employee ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Trainees List Table */}
      <div className="dashboard-card">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : trainees.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-neutral-300 animate-pulse" />
            <p className="text-sm font-semibold">No trainees assigned currently.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">Trainee Name</th>
                  <th className="py-3 px-4">Employee ID</th>
                  <th className="py-3 px-4">Email Address</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((t) => (
                  <tr key={t.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                    <td className="py-3.5 px-4 font-bold text-neutral-900">{t.name}</td>
                    <td className="py-3.5 px-4 font-mono font-semibold">{t.employee_id || 'N/A'}</td>
                    <td className="py-3.5 px-4">{t.email}</td>
                    <td className="py-3.5 px-4 font-semibold">{t.department?.name || 'Unassigned'}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenDetails(t)}
                        className="btn-secondary py-1.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ml-auto"
                      >
                        Performance Drawer
                        <ChevronRight className="w-3.5 h-3.5" />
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

      {/* Details drawer Overlay */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl w-full max-w-xl p-6 shadow-2xl animate-scale-up overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div>
                <h3 className="font-extrabold text-neutral-900 text-base">{selectedUser.name} - Trainee metrics</h3>
                <span className="text-[10px] text-neutral-400 block mt-0.5">Emp ID: {selectedUser.employee_id || 'N/A'}</span>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-1.5 hover:bg-neutral-100 rounded-xl text-neutral-400 hover:text-neutral-700 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingDetails ? (
              <div className="py-12"><LoadingSpinner size="md" /></div>
            ) : !details ? (
              <p className="text-xs text-red-400 italic text-center py-6">Failed to retrieve performance profile.</p>
            ) : (
              <div className="py-4 space-y-5 text-xs">
                {/* Stats grid */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-neutral-50 rounded-2xl p-3 text-center border border-neutral-100">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">Logs Submitted</span>
                    <span className="text-lg font-extrabold text-neutral-800 mt-1 block">{details.logs_count || 0}</span>
                  </div>
                  <div className="bg-neutral-50 rounded-2xl p-3 text-center border border-neutral-100">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">Quizzes Cleared</span>
                    <span className="text-lg font-extrabold text-neutral-800 mt-1 block">{details.passed_assessments || 0}</span>
                  </div>
                  <div className="bg-neutral-50 rounded-2xl p-3 text-center border border-neutral-100">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">Classes Attended</span>
                    <span className="text-lg font-extrabold text-neutral-800 mt-1 block">{details.attendance_count || 0}</span>
                  </div>
                </div>

                {/* Programs summary */}
                <div className="space-y-3">
                  <span className="font-bold text-neutral-700 uppercase tracking-widest text-[10px] block">OJT Tracks Status</span>
                  {details.enrollments?.length === 0 ? (
                    <p className="text-xs text-neutral-400 italic text-center py-4">Trainee is not enrolled in any programs currently.</p>
                  ) : (
                    details.enrollments?.map((en) => (
                      <div key={en.id} className="p-4 border border-neutral-200 rounded-2xl space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-neutral-800 text-xs">{en.program?.title}</span>
                          <span className="text-[10px] font-extrabold text-primary">{en.completion_pct}% Progress</span>
                        </div>
                        <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-primary h-full rounded-full" style={{ width: `${en.completion_pct}%` }} />
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-neutral-400 pt-1">
                          <span>Department: {en.program?.department?.name || 'General'}</span>
                          <span>Joined: {new Date(en.enrolled_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TraineesTracker;
