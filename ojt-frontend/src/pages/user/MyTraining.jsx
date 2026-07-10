import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  GraduationCap, BookOpen, AlertCircle, PlayCircle,
  ChevronDown, ChevronRight, Calendar, User,
  RefreshCw, CheckCircle, Clock, Zap, Camera, CameraOff, Lock
} from 'lucide-react';
import { userAPI } from '../../api/user';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const MyTraining = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [enrollments, setEnrollments] = useState([]);
  const [reskillTrainings, setReskillTrainings] = useState([]);
  const [modules, setModules] = useState({});
  const [expandedPrograms, setExpandedPrograms] = useState({});
  const [loadingModules, setLoadingModules] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [enrollRes, reskillRes] = await Promise.all([
          userAPI.getMyPrograms(),
          userAPI.getMyReskillTrainings(),
        ]);

        if (enrollRes.success && enrollRes.data) {
          const list = enrollRes.data;
          setEnrollments(list);
          if (list.length > 0) {
            const firstProgramId = list[0].program?.id || list[0].program_id;
            setExpandedPrograms({ [firstProgramId]: true });
            fetchModulesForProgram(firstProgramId);
          }
        }
        if (reskillRes.success && reskillRes.data) {
          setReskillTrainings(reskillRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Scroll to reskill section when arriving from skill matrix "Go to Course"
  useEffect(() => {
    if (!loading && location.hash === '#reskill') {
      setTimeout(() => {
        document.getElementById('reskill-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  }, [loading, location.hash]);

  const fetchModulesForProgram = async (programId) => {
    if (modules[programId]) return;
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
    if (isNowOpen) fetchModulesForProgram(programId);
  };

  const enrollStatusColors = {
    enrolled:    'bg-blue-50 text-blue-600 border-blue-100',
    in_progress: 'bg-orange-50 text-orange-600 border-orange-100',
    completed:   'bg-green-50 text-green-600 border-green-100',
    dropped:     'bg-red-50 text-red-600 border-red-100',
  };

  const reskillStatusConfig = {
    scheduled:   { color: 'bg-blue-50 text-blue-600 border-blue-200',    icon: Clock,        label: 'Scheduled' },
    in_progress: { color: 'bg-orange-50 text-orange-600 border-orange-200', icon: Zap,        label: 'In Progress' },
    completed:   { color: 'bg-teal-50 text-teal-600 border-teal-200',    icon: CheckCircle,  label: 'Completed' },
    assessed:    { color: 'bg-green-50 text-green-600 border-green-200', icon: CheckCircle,  label: 'Assessed' },
  };

  if (loading) return <div className="p-8"><LoadingSpinner size="lg" /></div>;

  // Group reskill trainings by program so each program card appears once
  const reskillByProgram = reskillTrainings.reduce((acc, rt) => {
    const key = rt.program_id;
    if (!acc[key]) acc[key] = { program: rt.program, skills: [] };
    acc[key].skills.push(rt);
    return acc;
  }, {});

  return (
    <div className="space-y-8 max-w-4xl mx-auto p-4 md:p-6 animate-slide-up">

      {/* ── OJT Enrolled Programs ────────────────────────────── */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">My OJT Training</h1>
        <p className="text-xs text-neutral-500 mt-1">All your enrolled programs, their syllabus modules, and quizzes.</p>
      </div>

      {enrollments.length === 0 ? (
        <div className="py-10 text-center text-neutral-400 space-y-2 glass-panel rounded-3xl">
          <AlertCircle className="w-10 h-10 mx-auto text-neutral-300 animate-bounce" />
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
                        <span className={`text-[10px] font-bold uppercase tracking-wider border px-2 py-0.5 rounded ${enrollStatusColors[enrollment.status] || enrollStatusColors.enrolled}`}>
                          {enrollment.status?.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 mt-1 leading-relaxed line-clamp-2">{prog.description}</p>
                      <div className="flex gap-4 mt-2 text-[10px] text-neutral-500 font-semibold">
                        {prog.trainer && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" /> {prog.trainer.name}
                          </span>
                        )}
                        {prog.start_date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(prog.start_date).toLocaleDateString()} – {new Date(prog.end_date).toLocaleDateString()}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3 h-3" /> Progress: {enrollment.completion_pct}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-neutral-400">
                    {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-neutral-100 space-y-3">
                    <span className="font-bold text-neutral-600 uppercase tracking-widest text-[10px] block">
                      Curriculum Syllabus Modules {!isLoadingMods && `(${progModules.length})`}
                    </span>

                    {isLoadingMods ? (
                      <div className="py-4 flex justify-center"><LoadingSpinner size="sm" /></div>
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
                              {assessment && (() => {
                                const isWebcam = assessment.webcam_required;
                                const status = assessment.webcam_status;
                                const isLocked = assessment.quiz_locks && assessment.quiz_locks.length > 0;
                                
                                let webcamBadge = null;
                                let disableTake = false;
                                let btnText = 'Take Quiz';
                                
                                if (isLocked) {
                                  webcamBadge = (
                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-red-100 text-red-700 border border-red-200 mt-1">
                                      <Lock className="w-2.5 h-2.5" /> Proctoring Locked
                                    </span>
                                  );
                                  disableTake = true;
                                  btnText = 'Locked';
                                } else if (isWebcam) {
                                  if (status === 'approved') {
                                    webcamBadge = (
                                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-green-50 text-green-700 border border-green-150 mt-1">
                                        <Camera className="w-2.5 h-2.5" /> Webcam Monitored
                                      </span>
                                    );
                                  } else if (status === 'pending') {
                                    webcamBadge = (
                                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-150 mt-1">
                                        <CameraOff className="w-2.5 h-2.5" /> Camera Pending Admin
                                      </span>
                                    );
                                    disableTake = true;
                                    btnText = 'Locked';
                                  } else if (status === 'rejected') {
                                    webcamBadge = (
                                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-red-50 text-red-700 border border-red-150 mt-1">
                                        <CameraOff className="w-2.5 h-2.5" /> Camera Rejected
                                      </span>
                                    );
                                    disableTake = true;
                                    btnText = 'Blocked';
                                  }
                                }

                                return (
                                  <div className="p-3 bg-white rounded-xl border border-neutral-200 flex justify-between items-center text-xs">
                                    <div className="flex items-center gap-2">
                                      <BookOpen className="w-4 h-4 text-primary" />
                                      <div>
                                        <span className="font-bold text-neutral-800 block">{assessment.title || 'Modular Assessment'}</span>
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <span className="text-[10px] text-neutral-400 mt-0.5">Passing Threshold: {assessment.passing_score || assessment.pass_score}% required</span>
                                          {webcamBadge}
                                        </div>
                                      </div>
                                    </div>
                                    <button
                                      onClick={() => !disableTake && navigate(`/user/assessments/${assessment.id}/take`)}
                                      disabled={disableTake}
                                      className={`py-1.5 px-4 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5 rounded-xl transition-all ${
                                        disableTake 
                                          ? 'bg-neutral-100 text-neutral-400 border border-neutral-200 cursor-not-allowed'
                                          : 'btn-primary text-white'
                                      }`}
                                    >
                                      <PlayCircle className="w-3.5 h-3.5" />
                                      {btnText}
                                    </button>
                                  </div>
                                );
                              })()}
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

      {/* ── Reskill / Upskill Programs ────────────────────────── */}
      {Object.keys(reskillByProgram).length > 0 && (
        <div id="reskill-section" className="space-y-4">
          <div className="flex items-center gap-3 border-b border-neutral-100 pb-3">
            <div className="w-8 h-8 bg-orange-100 text-primary rounded-xl flex items-center justify-center shrink-0">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight">Reskill &amp; Upskill Programs</h2>
              <p className="text-xs text-neutral-500">Programs assigned to close your identified skill gaps.</p>
            </div>
          </div>

          {Object.values(reskillByProgram).map(({ program, skills }) => {
            if (!program) return null;

            // Compute overall status for the program card
            const overallStatus = skills.some(s => s.status === 'in_progress')
              ? 'in_progress'
              : skills.every(s => s.status === 'assessed')
              ? 'assessed'
              : skills.every(s => ['assessed', 'completed'].includes(s.status))
              ? 'completed'
              : 'scheduled';

            const cfg = reskillStatusConfig[overallStatus] || reskillStatusConfig.scheduled;
            const StatusIcon = cfg.icon;

            return (
              <div key={program.id} className="dashboard-card border-l-4 border-l-primary/40">
                {/* Program header */}
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 bg-orange-100 text-primary rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                    <RefreshCw className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-extrabold text-neutral-900 text-sm">{program.title}</h3>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider border px-2 py-0.5 rounded ${cfg.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {cfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mt-1 line-clamp-2">{program.description}</p>
                    <div className="flex gap-4 mt-2 text-[10px] text-neutral-500 font-semibold">
                      {program.trainer && (
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" /> {program.trainer.name}
                        </span>
                      )}
                      {program.start_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(program.start_date).toLocaleDateString()} – {new Date(program.end_date).toLocaleDateString()}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3 h-3" /> {program.total_hours}hrs total
                      </span>
                    </div>
                  </div>
                </div>

                {/* Skills being reskilled */}
                <div className="mt-4 pt-4 border-t border-neutral-100">
                  <span className="font-bold text-neutral-500 uppercase tracking-widest text-[10px] block mb-3">
                    Skills Being Addressed ({skills.length})
                  </span>
                  <div className="space-y-2">
                    {skills.map(rt => {
                      const sCfg = reskillStatusConfig[rt.status] || reskillStatusConfig.scheduled;
                      const SIcon = sCfg.icon;
                      return (
                        <div key={rt.id} className="flex items-center justify-between bg-neutral-50 border border-neutral-100 rounded-xl px-4 py-3">
                          <div>
                            <span className="font-bold text-neutral-800 text-xs block">
                              {rt.skill_matrix_item?.skill_name || '—'}
                            </span>
                            <span className="text-[10px] text-neutral-400">
                              {rt.skill_matrix_item?.skill_category}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-[10px]">
                            {rt.status === 'assessed' && rt.assessment_score != null && (
                              <span className={`font-extrabold ${rt.assessment_passed ? 'text-green-600' : 'text-red-500'}`}>
                                Score: {rt.assessment_score}%
                              </span>
                            )}
                            <span className={`inline-flex items-center gap-1 font-bold border px-2 py-0.5 rounded ${sCfg.color}`}>
                              <SIcon className="w-3 h-3" />
                              {sCfg.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Global empty state */}
      {enrollments.length === 0 && Object.keys(reskillByProgram).length === 0 && (
        <div className="py-12 text-center text-neutral-400 space-y-2 glass-panel rounded-3xl">
          <AlertCircle className="w-12 h-12 mx-auto text-neutral-300 animate-bounce" />
          <p className="text-sm font-semibold">No training programs found.</p>
        </div>
      )}
    </div>
  );
};

export default MyTraining;
