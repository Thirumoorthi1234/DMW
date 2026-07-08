import React, { useState, useEffect } from 'react';
import { Users, GraduationCap, Clock, Award, ChevronRight, X, AlertCircle } from 'lucide-react';
import { managerAPI } from '../../api/manager';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';

export const TeamProgress = () => {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedUser, setSelectedUser] = useState(null);
  const [progressDetails, setProgressDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(team, 6);

  const fetchTeam = async () => {
    setLoading(true);
    try {
      const res = await managerAPI.getTeam();
      if (res.success && res.data) {
        setTeam(res.data);
      }
    } catch (err) {
      console.error('Failed to load team list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  const handleOpenDetails = async (user) => {
    setSelectedUser(user);
    setLoadingDetails(true);
    try {
      const res = await managerAPI.getTeamMemberProgress(user.id);
      if (res.success && res.data) {
        setProgressDetails(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Team Progress Tracker</h1>
        <p className="text-xs text-neutral-500 mt-1">Audit active OJT completions, log entries, and certifications eligibility across your department.</p>
      </div>

      <div className="dashboard-card">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : team.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 space-y-2">
            <Users className="w-8 h-8 mx-auto text-neutral-300" />
            <p className="text-sm font-semibold">No trainees assigned to your department yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">Trainee</th>
                  <th className="py-3 px-4">Employee ID</th>
                  <th className="py-3 px-4">OJT Program</th>
                  <th className="py-3 px-4">Completion Progress</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((t) => {
                  const activeEnrollment = t.enrollments?.[0] || {};
                  const progress = activeEnrollment.completion_pct || 0;
                  
                  return (
                    <tr key={t.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                      <td className="py-3.5 px-4 font-bold text-neutral-900">{t.name}</td>
                      <td className="py-3.5 px-4 font-mono font-semibold">{t.employee_id || 'N/A'}</td>
                      <td className="py-3.5 px-4 font-semibold">{activeEnrollment.program?.title || 'Unassigned'}</td>
                      <td className="py-3.5 px-4 w-1/3">
                        <div className="flex items-center gap-3">
                          <div className="w-full bg-neutral-200 h-2 rounded-full overflow-hidden">
                            <div className="bg-primary h-full rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
                          </div>
                          <span className="font-extrabold text-neutral-800 text-[10px] w-8">{progress}%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenDetails(t)}
                          className="btn-secondary py-1.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ml-auto"
                        >
                          Show Metrics
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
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

      {/* Trainee detailed metrics overlay */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl w-full max-w-xl p-6 shadow-2xl animate-scale-up overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div>
                <h3 className="font-extrabold text-neutral-900 text-base">{selectedUser.name} - Performance</h3>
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
            ) : !progressDetails ? (
              <div className="py-8 text-center text-red-400 italic">Failed to retrieve trainee records.</div>
            ) : (
              <div className="py-4 space-y-4 text-xs">
                {/* Stats grid */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-neutral-50 rounded-2xl p-3 text-center border border-neutral-100">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">Logs Filed</span>
                    <span className="text-lg font-extrabold text-neutral-800 mt-1 block">
                      {progressDetails.logs_count || 0}
                    </span>
                  </div>
                  <div className="bg-neutral-50 rounded-2xl p-3 text-center border border-neutral-100">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">Passed Quizzes</span>
                    <span className="text-lg font-extrabold text-neutral-800 mt-1 block">
                      {progressDetails.passed_assessments || 0}
                    </span>
                  </div>
                  <div className="bg-neutral-50 rounded-2xl p-3 text-center border border-neutral-100">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase block">Sessions Attended</span>
                    <span className="text-lg font-extrabold text-neutral-800 mt-1 block">
                      {progressDetails.attendance_count || 0}
                    </span>
                  </div>
                </div>

                {/* Training detailed list */}
                <div className="space-y-3">
                  <span className="font-bold text-neutral-700 uppercase tracking-widest text-[10px] block">Training Enrollments Summary</span>
                  {progressDetails.enrollments?.length === 0 ? (
                    <div className="p-4 bg-orange-50/20 text-orange-600 border border-orange-100 rounded-2xl text-center flex items-center justify-center gap-1.5">
                      <AlertCircle className="w-4 h-4" />
                      Not enrolled in any live OJT program currently.
                    </div>
                  ) : (
                    progressDetails.enrollments?.map((en) => (
                      <div key={en.id} className="p-4 border border-neutral-200 rounded-2xl space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-neutral-800 text-xs">{en.program?.title}</span>
                          <span className="text-[10px] font-extrabold text-primary">{en.completion_pct}% Complete</span>
                        </div>
                        <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-primary h-full rounded-full" style={{ width: `${en.completion_pct}%` }} />
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-neutral-400 pt-1">
                          <span>Trainer: {en.program?.trainer?.name}</span>
                          <span>Enrolled: {new Date(en.enrolled_at).toLocaleDateString()}</span>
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

export default TeamProgress;
