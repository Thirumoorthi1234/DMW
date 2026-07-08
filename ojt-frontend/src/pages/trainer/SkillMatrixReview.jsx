import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Send, AlertCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { skillMatrixAPI } from '../../api/skillMatrix';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SkillRatingInput from '../../components/common/SkillRatingInput';
import WorkflowStepper from '../../components/common/WorkflowStepper';

export const SkillMatrixReview = () => {
  const navigate = useNavigate();
  const [matrices, setMatrices] = useState([]);
  const [selectedMatrix, setSelectedMatrix] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ratings, setRatings] = useState({}); // { itemId: rating }

  const fetchMatrices = async () => {
    try {
      const res = await skillMatrixAPI.getTrainerMatrices();
      if (res.success && res.data) {
        // Show matrices that are consolidated, under review, or returned by manager
        const reviewable = res.data.filter(m => 
          ['consolidated', 'under_review'].includes(m.status) && 
          m.current_reviewer_role === 'trainer'
        );
        setMatrices(reviewable);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatrices();
  }, []);

  const handleSelectMatrix = (matrix) => {
    setSelectedMatrix(matrix);
    const initialRatings = {};
    matrix.items?.forEach(item => {
      // Default to self_rating if trainer_rating is 0
      initialRatings[item.id] = item.trainer_rating || item.self_rating || 0;
    });
    setRatings(initialRatings);
  };

  const handleRatingChange = (itemId, val) => {
    setRatings(prev => ({ ...prev, [itemId]: val }));
  };

  const handleSaveReview = async (sendToManager = false) => {
    setSaving(true);
    try {
      const itemsPayload = Object.keys(ratings).map(id => ({
        id: parseInt(id),
        trainer_rating: ratings[id]
      }));

      // Step 1: Save ratings
      const saveRes = await skillMatrixAPI.review(selectedMatrix.id, { items: itemsPayload });
      if (saveRes.success) {
        if (sendToManager) {
          // Step 2: Send to manager
          const sendRes = await skillMatrixAPI.sendToManager(selectedMatrix.id);
          if (sendRes.success) {
            toast.success('Matrix reviewed and forwarded to Functional Head (Manager).');
            setSelectedMatrix(null);
            fetchMatrices();
          }
        } else {
          toast.success('Review progress saved successfully.');
          fetchMatrices();
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 flex justify-center"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 animate-slide-up space-y-6">
      {!selectedMatrix ? (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Trainer Review</h1>
              <p className="text-xs text-neutral-500 mt-1">Assess trainee skills and forward matrix to Functional Head.</p>
            </div>
            <button onClick={() => navigate('/trainer/skill-matrix/consolidate')} className="btn-secondary text-xs">
              Back to Consolidation
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 dashboard-card space-y-4">
              <h2 className="font-bold text-neutral-800 text-sm border-b border-neutral-100 pb-3">Matrices Pending Your Review</h2>
              {matrices.length === 0 ? (
                <div className="py-12 text-center text-neutral-400">
                  <p className="text-sm font-semibold">No matrices pending trainer review.</p>
                </div>
              ) : (
                <div className="space-y-3 stagger-list">
                  {matrices.map(matrix => (
                    <div key={matrix.id} className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 flex justify-between items-center hover:bg-orange-50 transition-colors group cursor-pointer" onClick={() => handleSelectMatrix(matrix)}>
                      <div>
                        <h3 className="font-bold text-neutral-800 text-sm group-hover:text-primary transition-colors">{matrix.title}</h3>
                        <p className="text-[10px] text-neutral-500 mt-1">Status: <span className="uppercase tracking-wider font-semibold">{matrix.status.replace(/_/g, ' ')}</span></p>
                      </div>
                      <button className="btn-secondary py-1.5 px-3 text-xs">Review</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="dashboard-card bg-primary-50/30 border-primary-100 h-fit">
              <div className="flex items-center gap-2 text-primary font-bold mb-2">
                <AlertCircle className="w-5 h-5" /> Instructions
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed">
                As a trainer, your role is to review the self-assessments submitted by trainees.
                You must provide a <b>Trainer Rating</b> for each skill.
                Once complete, forward the matrix to the Functional Head (Manager) for their suggestions.
              </p>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-4">
            <button onClick={() => setSelectedMatrix(null)} className="p-2 hover:bg-neutral-100 rounded-xl transition-colors">
              <ArrowLeft className="w-5 h-5 text-neutral-500" />
            </button>
            <div>
              <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">{selectedMatrix.title}</h1>
              <p className="text-xs text-neutral-500 mt-1">Provide your assessments and forward the matrix.</p>
            </div>
          </div>

          <div className="dashboard-card">
            <WorkflowStepper currentStatus={selectedMatrix.status} />
          </div>

          {selectedMatrix.manager_remarks && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
              <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-2">Manager Feedback (Functional Head)</h3>
              <p className="text-sm text-amber-900 whitespace-pre-wrap">{selectedMatrix.manager_remarks}</p>
            </div>
          )}

          {selectedMatrix.admin_remarks && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-xl">
              <h3 className="text-xs font-bold text-red-800 uppercase tracking-wider mb-2">Admin Feedback (GM Operations)</h3>
              <p className="text-sm text-red-900 whitespace-pre-wrap">{selectedMatrix.admin_remarks}</p>
            </div>
          )}

          <div className="dashboard-card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-neutral-800 text-sm">Skill Review Form</h3>
            </div>
            
            <div className="overflow-x-auto border border-neutral-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-neutral-50 border-b border-neutral-200">
                  <tr className="text-neutral-500 uppercase tracking-widest font-semibold">
                    <th className="p-3">Trainee</th>
                    <th className="p-3">Skill</th>
                    <th className="p-3 text-center">Self Rating</th>
                    <th className="p-3 text-center w-48 bg-orange-50/50">Trainer Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedMatrix.items?.map(item => (
                    <tr key={item.id} className="border-b border-neutral-100 hover:bg-neutral-50 last:border-0">
                      <td className="p-3 font-semibold text-neutral-800">{item.user?.name}</td>
                      <td className="p-3">
                        <span className="font-bold text-neutral-800 block">{item.skill_name}</span>
                        <span className="text-[10px] text-neutral-400">{item.skill_category}</span>
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex justify-center"><SkillRatingInput value={item.self_rating} disabled /></div>
                      </td>
                      <td className="p-3 text-center bg-orange-50/30">
                        <div className="flex justify-center">
                          <SkillRatingInput 
                            value={ratings[item.id] || 0} 
                            onChange={(val) => handleRatingChange(item.id, val)} 
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-neutral-100">
              <button 
                onClick={() => handleSaveReview(false)} 
                disabled={saving}
                className="btn-secondary text-xs"
              >
                <Save className="w-4 h-4" /> Save Progress
              </button>
              <button 
                onClick={() => handleSaveReview(true)} 
                disabled={saving}
                className="btn-primary text-xs"
              >
                <Send className="w-4 h-4" /> Forward to Functional Head
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SkillMatrixReview;
