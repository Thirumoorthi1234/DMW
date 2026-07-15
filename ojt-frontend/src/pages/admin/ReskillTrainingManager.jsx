import React, { useState, useEffect } from 'react';
import { Calendar, Play, CheckSquare, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { skillMatrixAPI } from '../../api/skillMatrix';
import api from '../../api/axios'; // Direct axios for programs
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const ReskillTrainingManager = () => {
  const [matrices, setMatrices] = useState([]);
  const [selectedMatrix, setSelectedMatrix] = useState('');
  const [gapItems, setGapItems] = useState([]);
  const [programs, setPrograms] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [scheduling, setScheduling] = useState(false);
  
  // Mapping of gap item ID to selected program ID
  const [assignments, setAssignments] = useState({});

  useEffect(() => {
    const initData = async () => {
      try {
        const [matRes, progRes] = await Promise.all([
          skillMatrixAPI.getAllMatrices(),
          api.get('/admin/programs')
        ]);
        
        if (matRes?.success && matRes?.data) {
          setMatrices(matRes.data.filter(m => m.gap_analysis_completed_at !== null && m.status !== 'completed'));
        }
        if (progRes?.success && progRes?.data) {
          setPrograms(progRes.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, []);

  useEffect(() => {
    if (selectedMatrix) {
      loadGaps(selectedMatrix);
    } else {
      setGapItems([]);
    }
  }, [selectedMatrix]);

  const loadGaps = async (matrixId) => {
    try {
      const res = await skillMatrixAPI.listGapEmployees(matrixId);
      if (res.success) {
        setGapItems(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssign = (itemId, programId) => {
    setAssignments(prev => ({ ...prev, [itemId]: programId }));
  };

  const handleSchedule = async () => {
    const trainingsToSchedule = Object.keys(assignments).map(itemId => {
      const item = gapItems.find(i => i.id.toString() === itemId);
      return {
        user_id: item.user_id,
        skill_matrix_item_id: parseInt(itemId),
        program_id: parseInt(assignments[itemId])
      };
    }).filter(t => t.program_id);

    if (trainingsToSchedule.length === 0) return toast.error('Please assign at least one program.');

    setScheduling(true);
    try {
      const res = await skillMatrixAPI.scheduleReskill(selectedMatrix, { trainings: trainingsToSchedule });
      if (res.success) {
        toast.success('Reskill trainings scheduled successfully.');
        setAssignments({});
        loadGaps(selectedMatrix); // reload
      }
    } catch (err) {
      console.error(err);
    } finally {
      setScheduling(false);
    }
  };

  const handleUpdateMatrix = async () => {
    if(!selectedMatrix) return;
    try {
      const res = await skillMatrixAPI.updateMatrixAfterTraining(selectedMatrix);
      if(res.success) {
        toast.success('Skill Matrix updated and marked as complete!');
        // Remove from list
        setMatrices(matrices.filter(m => m.id.toString() !== selectedMatrix.toString()));
        setSelectedMatrix('');
      }
    } catch(err) {
      console.error(err);
    }
  };

  if (loading) return <div className="p-8 flex justify-center"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 animate-slide-up space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Reskill Training</h1>
          <p className="text-xs text-neutral-500 mt-1">Schedule and launch training programs to close identified skill gaps.</p>
        </div>
        <div className="w-64">
          <select 
            className="w-full px-4 py-2 bg-white border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            value={selectedMatrix}
            onChange={(e) => setSelectedMatrix(e.target.value)}
          >
            <option value="">Select Matrix to Schedule</option>
            {matrices.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </div>
      </div>

      {selectedMatrix && (
        <div className="space-y-6 animate-fade-in">
          <div className="dashboard-card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-neutral-800 text-sm">Schedule Reskill Programs</h3>
              <button 
                onClick={handleSchedule} 
                disabled={scheduling || Object.keys(assignments).length === 0}
                className="btn-primary text-xs py-1.5"
              >
                <Calendar className="w-3.5 h-3.5 mr-1" /> Commit Schedule
              </button>
            </div>
            
            <div className="overflow-x-auto border border-neutral-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-neutral-50 border-b border-neutral-200">
                  <tr className="text-neutral-500 uppercase tracking-widest font-semibold">
                    <th className="p-3 w-1/4">Employee</th>
                    <th className="p-3 w-1/4">Skill Gap</th>
                    <th className="p-3 w-1/2 text-center bg-orange-50/50">Assign Program</th>
                  </tr>
                </thead>
                <tbody>
                  {gapItems.map(item => (
                    <tr key={item.id} className="border-b border-neutral-100 hover:bg-neutral-50 last:border-0 bg-white">
                      <td className="p-3 font-semibold text-neutral-800">{item.user?.name}</td>
                      <td className="p-3 font-bold text-red-600">{item.skill_name} <span className="text-[10px] text-neutral-400 font-normal ml-1">(Gap: {-item.gap_score})</span></td>
                      <td className="p-3 bg-orange-50/30">
                        <select 
                          className="w-full px-3 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs focus:outline-none focus:border-primary"
                          value={assignments[item.id] || ''}
                          onChange={(e) => handleAssign(item.id, e.target.value)}
                        >
                          <option value="">-- Select Reskill Program --</option>
                          {programs.map(p => (
                            <option key={p.id} value={p.id}>{p.title}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {gapItems.length === 0 && (
                    <tr><td colSpan="3" className="p-6 text-center text-neutral-400">No unscheduled gaps.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="dashboard-card bg-primary-50/30 border-primary-100 flex flex-col items-center justify-center text-center p-8">
             <RefreshCw className="w-12 h-12 text-primary opacity-50 mb-4" />
             <h3 className="font-extrabold text-neutral-900 text-lg mb-2">Final Step: Update Skill Matrix</h3>
             <p className="text-xs text-neutral-600 max-w-md mx-auto mb-6">
               Once training has been launched and assessments are complete, click below to update the skill matrix and formally close the loop.
             </p>
             <button onClick={handleUpdateMatrix} className="btn-primary">
               Update Skill Matrix & Complete Workflow
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReskillTrainingManager;
