import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, BookOpen, AlertCircle, ArrowRight, Check } from 'lucide-react';
import { skillMatrixAPI } from '../../api/skillMatrix';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import WorkflowStepper from '../../components/common/WorkflowStepper';
import SkillRatingInput from '../../components/common/SkillRatingInput';

export const MySkillMatrix = () => {
  const navigate = useNavigate();
  const [matrices, setMatrices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatrices = async () => {
      try {
        const res = await skillMatrixAPI.getMySkillMatrix();
        if (res.success && res.data) {
          setMatrices(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatrices();
  }, []);

  if (loading) return <div className="p-8 flex justify-center"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 animate-slide-up space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">My Skill Matrix</h1>
          <p className="text-xs text-neutral-500 mt-1">Track your skill assessments and required reskill training.</p>
        </div>
        <button onClick={() => navigate('/user/skill-matrix/new')} className="btn-primary text-xs py-2.5">
          <Plus className="w-4 h-4" /> New Assessment
        </button>
      </div>

      {matrices.length === 0 ? (
        <div className="dashboard-card py-16 flex flex-col items-center justify-center text-center">
          <BookOpen className="w-12 h-12 text-neutral-300 mb-4" />
          <h3 className="font-bold text-neutral-800">No Skill Matrices Found</h3>
          <p className="text-xs text-neutral-500 mt-1 mb-4">You haven't submitted any skill self-assessments yet.</p>
          <button onClick={() => navigate('/user/skill-matrix/new')} className="btn-secondary text-xs">
            Start First Assessment
          </button>
        </div>
      ) : (
        <div className="space-y-6 stagger-list">
          {matrices.map(matrix => (
            <div key={matrix.id} className="dashboard-card space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                <div>
                  <h2 className="font-extrabold text-lg text-neutral-900">{matrix.title}</h2>
                  <p className="text-xs text-neutral-400 mt-1">Submitted: {new Date(matrix.created_at).toLocaleDateString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  matrix.status === 'completed' ? 'bg-green-100 text-green-700 border border-green-200' :
                  matrix.status === 'draft' ? 'bg-neutral-100 text-neutral-600 border border-neutral-200' :
                  'bg-orange-100 text-primary border border-orange-200'
                }`}>
                  {matrix.status.replace(/_/g, ' ')}
                </span>
              </div>

              {/* Workflow Stepper */}
              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100">
                <WorkflowStepper currentStatus={matrix.status} />
              </div>

              {/* Skills Table */}
              <div>
                <h3 className="font-bold text-neutral-800 text-sm mb-3">Assessed Skills</h3>
                <div className="overflow-x-auto border border-neutral-200 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-neutral-50 border-b border-neutral-200">
                      <tr className="text-neutral-500 uppercase tracking-widest font-semibold">
                        <th className="p-3">Skill</th>
                        <th className="p-3 text-center">Your Rating</th>
                        <th className="p-3 text-center">Trainer Rating</th>
                        <th className="p-3 text-center">Target Rating</th>
                        <th className="p-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {matrix.items?.map(item => (
                        <tr key={item.id} className="border-b border-neutral-100 hover:bg-neutral-50 last:border-0 bg-white">
                          <td className="p-3">
                            <span className="font-bold text-neutral-800 block">{item.skill_name}</span>
                            <span className="text-[10px] text-neutral-400">{item.skill_category}</span>
                          </td>
                          <td className="p-3 text-center">
                            <div className="flex justify-center"><SkillRatingInput value={item.self_rating} disabled /></div>
                          </td>
                          <td className="p-3 text-center">
                            <div className="flex justify-center"><SkillRatingInput value={item.trainer_rating} disabled /></div>
                          </td>
                          <td className="p-3 text-center font-bold text-neutral-700">
                            {item.required_rating > 0 ? item.required_rating : '-'}
                          </td>
                          <td className="p-3 text-center">
                            {item.is_gap_flagged ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-1 rounded border border-red-100 uppercase">
                                <AlertCircle className="w-3 h-3" /> Gap Flagged
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded border border-green-100 uppercase">
                                <Check className="w-3 h-3" /> Proficient
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Reskill Trainings assigned to this matrix/user — grouped by program */}
              {matrix.reskill_trainings?.length > 0 && (() => {
                // Deduplicate: one card per unique program
                const byProgram = matrix.reskill_trainings.reduce((acc, rt) => {
                  const key = rt.program_id ?? rt.program?.id ?? rt.id;
                  if (!acc[key]) acc[key] = { program: rt.program, skills: [] };
                  acc[key].skills.push(rt);
                  return acc;
                }, {});

                const programs = Object.values(byProgram);

                return (
                  <div className="pt-4 border-t border-neutral-100">
                    <h3 className="font-bold text-neutral-800 text-sm mb-3">Assigned Reskill Programs</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {programs.map(({ program, skills }) => {
                        // Compute overall status for this program
                        const overallStatus = skills.some(s => s.status === 'in_progress')
                          ? 'in_progress'
                          : skills.every(s => s.status === 'assessed')
                          ? 'assessed'
                          : skills.every(s => ['assessed', 'completed'].includes(s.status))
                          ? 'completed'
                          : 'scheduled';

                        const programId = program?.id ?? skills[0]?.program_id;
                        return (
                          <div key={programId} className="p-4 bg-orange-50/50 border border-orange-100 rounded-xl flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start gap-2">
                                <span className="font-bold text-neutral-800 text-sm leading-snug">{program?.title || 'Unknown Program'}</span>
                                <span className="text-[9px] font-bold uppercase tracking-wider text-primary bg-orange-100 px-2 py-0.5 rounded shrink-0">
                                  {overallStatus.replace(/_/g, ' ')}
                                </span>
                              </div>
                              <p className="text-[11px] text-neutral-500 mt-1 line-clamp-2">{program?.description}</p>
                              <p className="text-[10px] text-neutral-400 mt-2 font-semibold">
                                {skills.length} skill{skills.length !== 1 ? 's' : ''} being addressed
                              </p>
                            </div>
                            <button onClick={() => navigate('/user/my-training#reskill')} className="mt-4 text-xs font-bold text-primary flex items-center gap-1 hover:text-primary-600 transition-colors">
                              Go to Course <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySkillMatrix;
