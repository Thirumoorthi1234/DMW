import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, AlertCircle, ArrowLeft, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { skillMatrixAPI } from '../../api/skillMatrix';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SkillRatingInput from '../../components/common/SkillRatingInput';
import WorkflowStepper from '../../components/common/WorkflowStepper';
import SkillGapHeatmap from '../../components/common/SkillGapHeatmap';

export const SkillMatrixFeedback = () => {
  const navigate = useNavigate();
  const [matrices, setMatrices] = useState([]);
  const [selectedMatrix, setSelectedMatrix] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [remarks, setRemarks] = useState('');

  const fetchMatrices = async () => {
    try {
      // Assuming manager gets matrices via getAllMatrices but filtered on backend, 
      // or we just filter here for simplicity for now since admin endpoint returns all.
      // In a real app we'd have a specific manager endpoint. Let's use getTrainerMatrices 
      // for now, assuming manager is in the same department, or an admin endpoint.
      // Actually, since there's no specific manager GET endpoint, we'll use getAllMatrices and filter.
      const res = await skillMatrixAPI.getManagerMatrices();
      if (res.success && res.data) {
        const reviewable = res.data.filter(m => 
          m.status === 'sent_to_manager' && 
          m.current_reviewer_role === 'manager'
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

  const handleSelectMatrix = async (matrix) => {
    try {
      const res = await skillMatrixAPI.managerGetMatrixDetails(matrix.id);
      if (res.success) {
        setSelectedMatrix(res.data);
        setRemarks(res.data.manager_remarks || '');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveReview = async () => {
    if (!remarks.trim()) return toast.error('Please provide review remarks.');
    setSaving(true);
    try {
      const res = await skillMatrixAPI.managerReview(selectedMatrix.id, { manager_remarks: remarks });
      if (res.success) {
        toast.success('Review remarks saved.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleForwardToAdmin = async () => {
    if (!remarks.trim()) return toast.error('Please save your remarks before forwarding.');
    setSaving(true);
    try {
      // Ensure remarks are saved first
      await skillMatrixAPI.managerReview(selectedMatrix.id, { manager_remarks: remarks });
      
      const res = await skillMatrixAPI.sendToAdmin(selectedMatrix.id);
      if (res.success) {
        toast.success('Matrix forwarded to GM Operations (Admin).');
        setSelectedMatrix(null);
        fetchMatrices();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleReturnToTrainer = async () => {
    if (!remarks.trim()) return toast.error('Please provide reasons for returning the matrix in remarks.');
    setSaving(true);
    try {
      await skillMatrixAPI.managerReview(selectedMatrix.id, { manager_remarks: remarks });
      
      const res = await skillMatrixAPI.returnToTrainer(selectedMatrix.id);
      if (res.success) {
        toast.success('Matrix returned to Trainer for revision.');
        setSelectedMatrix(null);
        fetchMatrices();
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
              <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Manager Feedback</h1>
              <p className="text-xs text-neutral-500 mt-1">Review department skill matrices from trainers.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 dashboard-card space-y-4">
              <h2 className="font-bold text-neutral-800 text-sm border-b border-neutral-100 pb-3">Matrices Pending Your Review</h2>
              {matrices.length === 0 ? (
                <div className="py-12 text-center text-neutral-400">
                  <p className="text-sm font-semibold">No matrices pending manager review.</p>
                </div>
              ) : (
                <div className="space-y-3 stagger-list">
                  {matrices.map(matrix => (
                    <div key={matrix.id} className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 flex justify-between items-center hover:bg-orange-50 transition-colors group cursor-pointer" onClick={() => handleSelectMatrix(matrix)}>
                      <div>
                        <h3 className="font-bold text-neutral-800 text-sm group-hover:text-primary transition-colors">{matrix.title}</h3>
                        <p className="text-[10px] text-neutral-500 mt-1">From Trainer: {matrix.trainer?.name}</p>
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
                As a Functional Head (Manager), review the trainer's skill consolidation.
                Provide suggestions in the remarks box. You can either return it to the Trainer for revision,
                or forward it to GM Operations (Admin) for final approval.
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
              <p className="text-xs text-neutral-500 mt-1">Department: {selectedMatrix.department?.name} | Trainer: {selectedMatrix.trainer?.name}</p>
            </div>
          </div>

          <div className="dashboard-card">
            <WorkflowStepper currentStatus={selectedMatrix.status} />
          </div>

          <div className="dashboard-card">
            <h3 className="font-bold text-neutral-800 text-sm mb-4">Department Skill Heatmap</h3>
            <SkillGapHeatmap items={selectedMatrix.items} />
          </div>

          <div className="dashboard-card space-y-4">
            <h3 className="font-bold text-neutral-800 text-sm">Manager Remarks & Suggestions</h3>
            <textarea
              className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent min-h-[120px]"
              placeholder="Provide your feedback, suggestions, or reasons for returning here..."
              value={remarks}
              onChange={e => setRemarks(e.target.value)}
            ></textarea>

            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-neutral-100">
              <button 
                onClick={handleSaveReview} 
                disabled={saving}
                className="btn-secondary text-xs"
              >
                Save Remarks
              </button>
              <button 
                onClick={handleReturnToTrainer} 
                disabled={saving}
                className="px-4 py-2 bg-amber-50 text-amber-700 font-bold border border-amber-200 hover:bg-amber-100 transition-colors rounded-xl text-xs flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" /> Return to Trainer
              </button>
              <button 
                onClick={handleForwardToAdmin} 
                disabled={saving}
                className="btn-primary text-xs"
              >
                <Send className="w-4 h-4" /> Forward to GM Operations
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SkillMatrixFeedback;
