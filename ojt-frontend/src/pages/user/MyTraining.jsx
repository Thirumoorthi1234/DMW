import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, BookOpen, AlertCircle, PlayCircle, ChevronDown, ChevronRight, Calendar, User } from 'lucide-react';
import { userAPI } from '../../api/user';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const MyTraining = () => {
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState([]);
  const [modules, setModules] = useState({}); // keyed by programId
  const [expandedPrograms, setExpandedPrograms] = useState({});
  const [loadingModules, setLoadingModules] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        const res = await userAPI.getMyPrograms();
        if (res.success && res.data) {
          const list = res.data;
          setEnrollments(list);
          // Auto-expand the first program
          if (list.length > 0) {
            const firstProgramId = list[0].program?.id || list[0].program_id;
            setExpandedPrograms({ [firstProgramId]: true });
            fetchModulesForProgram(firstProgramId);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchEnrollments();
  }, []);

  const fetchModulesForProgram = async (programId) => {
    if (modules[programId]) return; // already loaded
    setLoadingModules(prev => ({ ...prev, [programId]: true }));
    try {
      const res = await userAPI.getMyModules(programId);
      if (res.success && res.data) {
        setModules(prev => ({ ...prev, [programId]: res.data }));
      }
    } catch (err) {
      console.error(err);
      setModules(prev => ({ ...prev, [programId]: [] }));
    } finally {
      setLoadingModules(prev => ({ ...prev, [programId]: false }));
    }
  };

  const toggleProgram = (programId) => {
    const isNowOpen = !expandedPrograms[programId];
    setExpandedPrograms(prev => ({ ...prev, [programId]: isNowOpen }));
    if (isNowOpen) {
      fetchModulesForProgram(programId);
    }
  };

  const statusColors = {
    enrolled: 'bg-blue-50 text-blue-600 border-blue-100',
    in_progress: 'bg-orange-50 text-orange-600 border-orange-100',
    completed: 'bg-green-50 text-green-600 border-green-100',
    dropped: 'bg-red-50 text-red-600 border-red-100',
  };

  const statusLabels = {
    enrolled: 'Enrolled',
    in_progress: 'In Progress',
    completed: 'Completed',
    dropped: 'Dropped',
  };

  if (loading) {
    return <div className="p-8"><LoadingSpinner size="lg" /></div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">My OJT Training</h1>
        <p className="text-xs text-neutral-500 mt-1">All your enrolled programs, their syllabus modules, and quizzes.</p>
      </div>

      {enrollments.length === 0 ? (
        <div className="py-12 text-center text-neutral-400 space-y-2 glass-panel rounded-3xl">
          <AlertCircle className="w-12 h-12 mx-auto text-neutral-300 animate-bounce" />
          <p className="text-sm font-semibold">You are not enrolled in any OJT program currently.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {enrollments.map((enrollment) => {
            const prog = enrollment.program;
            if (!prog) return null;
            const programId = prog.id;
            const isExpanded = !!expandedPrograms[programId];
            const progModules = modules[programId] || [];
            const isLoadingMods = !!loadingModules[programId];

            return (
              <div key={enrollment.id} className="dashboard-card overflow-hidden transition-shadow hover:shadow-lg">
                {/* Program Header - Clickable */}
                <button
                  onClick={() => toggleProgram(programId)}
                  className="w-full text-left flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-9 h-9 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-extrabold text-neutral-900 text-sm">{prog.title}</h2>
                        <span className={`text-[10px] font-bold uppercase tracking-wider border px-2 py-0.5 rounded ${statusColors[enrollment.status] || statusColors.enrolled}`}>
                          {statusLabels[enrollment.status] || enrollment.status}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1 leading-relaxed line-clamp-2">{prog.description}</p>
                      <div className="flex gap-4 mt-2 text-[10px] text-neutral-500 font-semibold">
                        {prog.trainer && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {prog.trainer.name}
                          </span>
                        )}
                        {prog.start_date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(prog.start_date).toLocaleDateString()} – {new Date(prog.end_date).toLocaleDateString()}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          Progress: {enrollment.completion_pct}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-neutral-400">
                    {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                  </div>
                </button>

                {/* Modules Section - Collapsible */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-neutral-100 space-y-3">
                    <span className="font-bold text-neutral-600 uppercase tracking-widest text-[10px] block">
                      Curriculum Syllabus Modules {!isLoadingMods && `(${progModules.length})`}
                    </span>

                    {isLoadingMods ? (
                      <div className="py-4 flex justify-center">
                        <LoadingSpinner size="sm" />
                      </div>
                    ) : progModules.length === 0 ? (
                      <p className="text-xs text-neutral-400 italic py-2">No syllabus modules added yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {progModules.map((mod, index) => {
                          const assessment = mod.assessments?.[0] || null;
                          return (
                            <div key={mod.id} className="bg-neutral-50 border border-neutral-200/60 rounded-2xl p-4 space-y-3">
                              <div className="flex items-start gap-3">
                                <span className="w-6 h-6 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold text-xs mt-0.5 shrink-0">
                                  {index + 1}
                                </span>
                                <div>
                                  <h3 className="font-bold text-neutral-800 text-sm">{mod.title}</h3>
                                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{mod.description}</p>
                                </div>
                              </div>

                              {assessment && (
                                <div className="p-3 bg-white rounded-xl border border-neutral-200 flex justify-between items-center text-xs">
                                  <div className="flex items-center gap-2">
                                    <BookOpen className="w-4 h-4 text-primary" />
                                    <div>
                                      <span className="font-bold text-neutral-800 block">{assessment.title || 'Modular Assessment'}</span>
                                      <span className="text-[10px] text-neutral-400 mt-0.5">Passing Threshold: {assessment.passing_score || assessment.pass_score}% required</span>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => navigate(`/user/assessments/${assessment.id}/take`)}
                                    className="btn-primary py-1.5 px-4 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5"
                                  >
                                    <PlayCircle className="w-3.5 h-3.5 text-white" />
                                    Take Quiz
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyTraining;
