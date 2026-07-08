import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart2, Users, Calendar } from 'lucide-react';
import { skillMatrixAPI } from '../../api/skillMatrix';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SkillGapHeatmap from '../../components/common/SkillGapHeatmap';

export const SkillGapAnalysis = () => {
  const navigate = useNavigate();
  const [matrices, setMatrices] = useState([]);
  const [selectedMatrix, setSelectedMatrix] = useState(null);
  const [matrixDetails, setMatrixDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatrices = async () => {
      try {
        const res = await skillMatrixAPI.getAllMatrices();
        if (res.success && res.data) {
          // Show matrices where gap analysis has been triggered
          setMatrices(res.data.filter(m => m.gap_analysis_completed_at !== null));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatrices();
  }, []);

  const loadDetails = async (id) => {
    try {
      const res = await skillMatrixAPI.getMatrixDetails(id);
      if (res.success) {
        setMatrixDetails(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (selectedMatrix) loadDetails(selectedMatrix);
  }, [selectedMatrix]);

  if (loading) return <div className="p-8 flex justify-center"><LoadingSpinner size="lg" /></div>;

  const gapItems = matrixDetails?.items?.filter(i => i.is_gap_flagged) || [];
  const uniqueEmployeesWithGaps = [...new Set(gapItems.map(i => i.user_id))].length;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 animate-slide-up space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Skill Gap Analysis</h1>
          <p className="text-xs text-neutral-500 mt-1">Review identified skill gaps and schedule reskill training.</p>
        </div>
        <div className="w-64">
          <select 
            className="w-full px-4 py-2 bg-white border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            value={selectedMatrix || ''}
            onChange={(e) => setSelectedMatrix(e.target.value)}
          >
            <option value="">Select a Matrix to Analyze</option>
            {matrices.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </div>
      </div>

      {!selectedMatrix || !matrixDetails ? (
        <div className="dashboard-card py-16 flex flex-col items-center justify-center text-center">
          <BarChart2 className="w-12 h-12 text-neutral-300 mb-4" />
          <h3 className="font-bold text-neutral-800">Select a Matrix</h3>
          <p className="text-xs text-neutral-500 mt-1">Choose a skill matrix from the dropdown to view gap analysis results.</p>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="dashboard-card bg-orange-50/50 border-primary-100 flex items-center gap-4">
              <div className="p-3 bg-white rounded-xl shadow-sm text-primary"><Users className="w-6 h-6" /></div>
              <div>
                <p className="text-[10px] font-bold text-primary uppercase tracking-wider">Employees w/ Gaps</p>
                <p className="text-2xl font-extrabold text-neutral-900">{uniqueEmployeesWithGaps}</p>
              </div>
            </div>
            <div className="dashboard-card bg-red-50/50 border-red-100 flex items-center gap-4">
              <div className="p-3 bg-white rounded-xl shadow-sm text-red-500"><BarChart2 className="w-6 h-6" /></div>
              <div>
                <p className="text-[10px] font-bold text-red-500 uppercase tracking-wider">Total Skill Gaps</p>
                <p className="text-2xl font-extrabold text-neutral-900">{gapItems.length}</p>
              </div>
            </div>
            <div className="dashboard-card flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">Next Step</p>
                <button 
                  onClick={() => navigate('/admin/reskill-training')}
                  className="btn-primary text-xs py-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 mr-1" /> Schedule Reskill
                </button>
              </div>
            </div>
          </div>

          <div className="dashboard-card overflow-hidden">
            <h3 className="font-bold text-neutral-800 text-sm mb-4">Department Gap Heatmap</h3>
            <SkillGapHeatmap items={matrixDetails.items} />
          </div>

          <div className="dashboard-card">
            <h3 className="font-bold text-neutral-800 text-sm mb-4">Employees Listed for Reskilling</h3>
            <div className="overflow-x-auto border border-neutral-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-neutral-50 border-b border-neutral-200">
                  <tr className="text-neutral-500 uppercase tracking-widest font-semibold">
                    <th className="p-3">Employee</th>
                    <th className="p-3">Skill Area</th>
                    <th className="p-3 text-center">Current Rating</th>
                    <th className="p-3 text-center">Required Rating</th>
                    <th className="p-3 text-center">Gap Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {gapItems.map(item => (
                    <tr key={item.id} className="border-b border-neutral-100 hover:bg-neutral-50 last:border-0 bg-white">
                      <td className="p-3 font-semibold text-neutral-800">{item.user?.name}</td>
                      <td className="p-3 font-bold text-neutral-700">{item.skill_name}</td>
                      <td className="p-3 text-center text-red-600 font-bold">{item.trainer_rating}</td>
                      <td className="p-3 text-center text-green-600 font-bold">{item.required_rating}</td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                          item.gap_score >= 2 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {item.gap_score >= 2 ? 'Critical' : 'Moderate'} ({-item.gap_score})
                        </span>
                      </td>
                    </tr>
                  ))}
                  {gapItems.length === 0 && (
                    <tr><td colSpan="5" className="p-6 text-center text-neutral-400">No skill gaps identified in this matrix.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillGapAnalysis;
