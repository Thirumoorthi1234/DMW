import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, CheckCircle, Search, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { skillMatrixAPI } from '../../api/skillMatrix';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const SkillMatrixConsolidation = () => {
  const navigate = useNavigate();
  const [matrices, setMatrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [consolidating, setConsolidating] = useState(false);

  const fetchMatrices = async () => {
    try {
      const res = await skillMatrixAPI.getTrainerMatrices();
      if (res.success && res.data) {
        setMatrices(res.data);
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

  const handleConsolidate = async (id) => {
    setConsolidating(true);
    try {
      const res = await skillMatrixAPI.consolidate(id);
      if (res.success) {
        toast.success(res.message || 'Matrix consolidated successfully.');
        fetchMatrices();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setConsolidating(false);
    }
  };

  if (loading) return <div className="p-8 flex justify-center"><LoadingSpinner size="lg" /></div>;

  // Filter for matrices that are in 'submitted' state
  const submittedMatrices = matrices.filter(m => m.status === 'submitted');
  const consolidatedCount = matrices.filter(m => m.status !== 'draft' && m.status !== 'submitted').length;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 animate-slide-up space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Matrix Consolidation</h1>
          <p className="text-xs text-neutral-500 mt-1">Review trainee self-assessments and consolidate them into department matrices.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate('/trainer/skill-matrix/review')} className="btn-secondary text-xs">
            Go to Reviews <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="dashboard-card flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 text-primary flex items-center justify-center">
            <RefreshCw className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Pending Consolidation</p>
            <p className="text-2xl font-extrabold text-neutral-800">{submittedMatrices.length}</p>
          </div>
        </div>
        <div className="dashboard-card flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Consolidated Matrices</p>
            <p className="text-2xl font-extrabold text-neutral-800">{consolidatedCount}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-card space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
          <h2 className="font-bold text-neutral-800 text-sm">Trainee Submissions</h2>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input 
              type="text" 
              placeholder="Search title..." 
              className="pl-9 pr-4 py-2 border border-neutral-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-primary w-48"
            />
          </div>
        </div>

        {submittedMatrices.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mb-3 border border-neutral-100">
              <CheckCircle className="w-8 h-8 text-neutral-300" />
            </div>
            <h3 className="font-bold text-neutral-700">All Caught Up!</h3>
            <p className="text-xs text-neutral-400 mt-1">There are no pending submissions from trainees to consolidate.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-list">
            {submittedMatrices.map(matrix => (
              <div key={matrix.id} className="p-4 bg-white border border-neutral-200 rounded-xl hover:border-primary-200 hover:shadow-md transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-neutral-800">{matrix.title}</h3>
                    <span className="text-[9px] font-bold uppercase tracking-wider bg-orange-100 text-primary px-2 py-0.5 rounded">
                      Submitted
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-1">Submitted Date: {new Date(matrix.created_at).toLocaleDateString()}</p>
                  
                  <div className="mt-3 bg-neutral-50 p-2.5 rounded-lg border border-neutral-100">
                    <p className="text-[10px] font-semibold text-neutral-600 mb-1 flex justify-between">
                      <span>Total Skills Mapped:</span>
                      <span className="font-bold text-neutral-800">{matrix.items?.length || 0}</span>
                    </p>
                    <div className="flex -space-x-2 overflow-hidden mt-2">
                       {/* Unique users in this matrix */}
                       {[...new Set(matrix.items?.map(i => i.user_id))].slice(0, 5).map((uId, i) => (
                         <div key={uId} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-primary-100 text-primary flex items-center justify-center text-[8px] font-bold z-10">
                           U{i+1}
                         </div>
                       ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button 
                    onClick={() => handleConsolidate(matrix.id)}
                    disabled={consolidating}
                    className="btn-primary flex-1 py-2 text-xs"
                  >
                    Consolidate & Verify
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SkillMatrixConsolidation;
