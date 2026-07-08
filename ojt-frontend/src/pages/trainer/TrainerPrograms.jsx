import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, GraduationCap, Users, Calendar, ArrowRight, CheckCircle2, UserPlus, X, Pencil, Trash2 } from 'lucide-react';
import { trainerAPI } from '../../api/trainer';
import { adminAPI } from '../../api/admin';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const TrainerPrograms = () => {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Enroll modal states
  const [selectedProg, setSelectedProg] = useState(null);
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [trainees, setTrainees] = useState([]);
  const [selectedTrainees, setSelectedTrainees] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchPrograms = async () => {
    setLoading(true);
    try {
      const res = await trainerAPI.getPrograms();
      if (res.success && res.data) {
        setPrograms(res.data);
      }
    } catch (err) {
      console.error('Failed to load programs:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadTraineesForEnrollment = async () => {
    try {
      const res = await trainerAPI.getTrainees();
      if (res.success && res.data) {
        const list = Array.isArray(res.data) ? res.data : (res.data.data || []);
        setTrainees(list);
      }
    } catch (err) {
      console.error('Failed to load trainees:', err);
    }
  };

  useEffect(() => {
    fetchPrograms();
    loadTraineesForEnrollment();
  }, []);

  const handleSubmitForApproval = async (id) => {
    if (!window.confirm('Submit this program details to your department manager for review?')) return;
    try {
      const res = await trainerAPI.submitProgramForApproval(id);
      if (res.success) {
        toast.success(res.message || 'Program submitted for approval!');
        fetchPrograms();
      }
    } catch (err) {
      console.error('Submission failed:', err);
    }
  };

  const handleDeleteProgram = async (id) => {
    if (!window.confirm('Are you sure you want to delete this program?')) return;
    try {
      const res = await trainerAPI.deleteProgram(id);
      if (res.success) {
        toast.success(res.message || 'Program deleted successfully!');
        fetchPrograms();
      }
    } catch (err) {
      console.error('Deletion failed:', err);
      toast.error('Failed to delete program');
    }
  };

  const handleOpenEnroll = (prog) => {
    setSelectedProg(prog);
    setSelectedTrainees([]);
    setIsEnrollOpen(true);
  };

  const handleToggleTrainee = (uid) => {
    if (selectedTrainees.includes(uid)) {
      setSelectedTrainees(selectedTrainees.filter((id) => id !== uid));
    } else {
      setSelectedTrainees([...selectedTrainees, uid]);
    }
  };

  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    if (selectedTrainees.length === 0) {
      toast.error('Please check at least one trainee to enroll.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await trainerAPI.enrollTrainees(selectedProg.id, selectedTrainees);
      if (res.success) {
        toast.success(res.message || 'Trainees enrolled successfully!');
        setIsEnrollOpen(false);
        fetchPrograms();
      }
    } catch (err) {
      console.error('Enrollment failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Training Programs</h1>
          <p className="text-xs text-neutral-500 mt-1">Compile structured OJT modules and manage enrolments.</p>
        </div>
        <button
          onClick={() => navigate('/trainer/programs/new')}
          className="btn-primary w-full sm:w-auto text-xs uppercase tracking-wider font-bold py-3"
        >
          <Plus className="w-4 h-4" />
          Create Program
        </button>
      </div>

      {/* Program list grid */}
      {loading ? (
        <div className="py-12"><LoadingSpinner size="lg" /></div>
      ) : programs.length === 0 ? (
        <div className="py-12 text-center text-neutral-400 glass-panel rounded-3xl">
          <GraduationCap className="w-12 h-12 mx-auto text-neutral-200 mb-2" />
          <p className="text-sm font-semibold">You have not created any OJT programs yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {programs.map((p) => (
            <div key={p.id} className="dashboard-card flex flex-col justify-between">
              {/* Header */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider ${
                    p.status === 'active' ? 'bg-green-100 text-green-700 border-green-200' :
                    p.status === 'pending' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                    'bg-neutral-100 text-neutral-500 border-neutral-200'
                  }`}>
                    {p.status}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-neutral-400 font-semibold mr-1">{p.department?.name || 'General'}</span>
                    <button onClick={() => navigate(`/trainer/programs/${p.id}/edit`)} className="p-1 hover:bg-neutral-100 text-neutral-400 hover:text-primary rounded-lg transition-colors" title="Edit Program">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDeleteProgram(p.id)} className="p-1 hover:bg-neutral-100 text-neutral-400 hover:text-red-500 rounded-lg transition-colors" title="Delete Program">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <h3 className="font-bold text-neutral-900 text-sm line-clamp-1 mb-1">{p.title}</h3>
                <p className="text-xs text-neutral-400 line-clamp-2 mb-4 leading-relaxed">{p.description}</p>
              </div>

              {/* Syllabus stats */}
              <div className="space-y-3 pt-3 border-t border-neutral-100/50">
                <div className="flex justify-between items-center text-[10px] text-neutral-500">
                  <span>Modules Count:</span>
                  <span className="font-bold text-neutral-700">{p.modules?.length || 0} Modules</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-neutral-500">
                  <span>Enrolled Trainees:</span>
                  <span className="font-bold text-neutral-700">{p.enrollments_count || 0} Trainees</span>
                </div>

                {/* Footer Decisions */}
                <div className="flex gap-2 pt-2">
                  {p.status === 'draft' && (
                    <button
                      onClick={() => handleSubmitForApproval(p.id)}
                      className="flex-1 btn-secondary text-[10px] font-bold uppercase py-2 tracking-wider flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Submit Review
                    </button>
                  )}
                  {p.status === 'active' && (
                    <button
                      onClick={() => handleOpenEnroll(p)}
                      className="flex-1 btn-primary text-[10px] font-bold uppercase py-2 tracking-wider flex items-center justify-center gap-1"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Enroll Trainees
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Trainee Enrollment Modal */}
      {isEnrollOpen && selectedProg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <div>
                <h3 className="font-extrabold text-neutral-900 text-base">Enroll Trainees</h3>
                <span className="text-[10px] text-neutral-400 block mt-0.5">{selectedProg.title}</span>
              </div>
              <button
                onClick={() => setIsEnrollOpen(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-xl text-neutral-400 hover:text-neutral-700 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEnrollSubmit} className="space-y-4 pt-4">
              <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1">
                {trainees.length === 0 ? (
                  <p className="text-xs text-neutral-400 italic">No trainee records found.</p>
                ) : (
                  trainees.map((t) => (
                    <label
                      key={t.id}
                      className="flex items-center gap-3 p-2.5 bg-neutral-50 hover:bg-orange-50/20 border border-neutral-100 rounded-xl cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedTrainees.includes(t.id)}
                        onChange={() => handleToggleTrainee(t.id)}
                        className="w-4 h-4 text-primary border-neutral-300 rounded focus:ring-primary"
                      />
                      <div>
                        <span className="font-bold text-neutral-800 text-xs block">{t.name}</span>
                        <span className="text-[9px] text-neutral-400 font-mono block mt-0.5">{t.employee_id || 'N/A'}</span>
                      </div>
                    </label>
                  ))
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsEnrollOpen(false)}
                  className="btn-secondary text-xs font-bold py-2.5 px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary text-xs font-bold py-2.5 px-6"
                >
                  {submitting ? 'Enrolling...' : 'Process Enrollments'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerPrograms;
