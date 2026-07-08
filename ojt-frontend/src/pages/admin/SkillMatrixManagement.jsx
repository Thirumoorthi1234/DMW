import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Settings, FileCheck, Play, Save, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { skillMatrixAPI } from '../../api/skillMatrix';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import WorkflowStepper from '../../components/common/WorkflowStepper';

export const SkillMatrixManagement = () => {
  const navigate = useNavigate();
  const [matrices, setMatrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatrix, setSelectedMatrix] = useState(null);
  
  // Modals/Forms state
  const [remarks, setRemarks] = useState('');
  const [frameworkNotes, setFrameworkNotes] = useState('');

  const fetchMatrices = async () => {
    try {
      const res = await skillMatrixAPI.getAllMatrices();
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

  const handleAction = async (actionFn, successMsg, id, payload = null) => {
    try {
      const res = await actionFn(id, payload);
      if (res.success) {
        toast.success(successMsg);
        setSelectedMatrix(null);
        fetchMatrices();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="p-8 flex justify-center"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 animate-slide-up space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Skill Matrix Management</h1>
          <p className="text-xs text-neutral-500 mt-1">Administer the complete skill matrix workflow across all plants/departments.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Pending Approval', count: matrices.filter(m => m.status === 'sent_to_admin').length, color: 'text-amber-600', bg: 'bg-amber-100' },
          { label: 'Framework Pending', count: matrices.filter(m => m.status === 'admin_approved').length, color: 'text-blue-600', bg: 'bg-blue-100' },
          { label: 'Active Circulated', count: matrices.filter(m => ['framework_set', 'circulated', 'sample_verified'].includes(m.status)).length, color: 'text-primary', bg: 'bg-orange-100' },
          { label: 'Completed', count: matrices.filter(m => m.status === 'completed').length, color: 'text-green-600', bg: 'bg-green-100' },
        ].map((stat, i) => (
          <div key={i} className="dashboard-card flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">{stat.label}</p>
              <p className={`text-2xl font-extrabold ${stat.color} mt-1`}>{stat.count}</p>
            </div>
            <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
              <Settings className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-card space-y-4">
        <div className="overflow-x-auto border border-neutral-200 rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr className="text-neutral-500 uppercase tracking-widest font-semibold">
                <th className="p-3">Matrix Title</th>
                <th className="p-3">Department</th>
                <th className="p-3">Status</th>
                <th className="p-3">Last Updated</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {matrices.map(matrix => (
                <tr key={matrix.id} className="border-b border-neutral-100 hover:bg-neutral-50 last:border-0 bg-white">
                  <td className="p-3 font-bold text-neutral-800">{matrix.title}</td>
                  <td className="p-3 text-neutral-600">{matrix.department?.name || 'All'}</td>
                  <td className="p-3">
                    <span className="px-2 py-1 bg-neutral-100 text-neutral-700 rounded text-[10px] font-bold uppercase tracking-wider">
                      {matrix.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="p-3 text-neutral-500">{new Date(matrix.updated_at).toLocaleDateString()}</td>
                  <td className="p-3 text-center">
                    <button onClick={() => setSelectedMatrix(matrix)} className="text-primary font-bold hover:underline">Manage</button>
                  </td>
                </tr>
              ))}
              {matrices.length === 0 && (
                <tr><td colSpan="5" className="p-6 text-center text-neutral-400">No skill matrices found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Management Modal */}
      {selectedMatrix && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-scale-up flex flex-col">
            <div className="p-6 border-b border-neutral-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-xl font-extrabold text-neutral-900">{selectedMatrix.title}</h2>
                <p className="text-xs text-neutral-500">Manage workflow state</p>
              </div>
              <button onClick={() => setSelectedMatrix(null)} className="text-neutral-400 hover:text-neutral-600 p-2">✕</button>
            </div>

            <div className="p-6 flex-1 space-y-6">
              <WorkflowStepper currentStatus={selectedMatrix.status} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                {/* 1. Approval Step */}
                {selectedMatrix.status === 'sent_to_admin' && (
                  <div className="dashboard-card bg-orange-50/50 border-primary-200">
                    <h3 className="font-bold text-neutral-800 text-sm mb-2 flex items-center gap-2"><CheckCircle className="w-4 h-4 text-primary" /> 1. Director Operations Approval</h3>
                    <textarea 
                      className="w-full text-xs p-3 border border-neutral-200 rounded-xl mb-3" 
                      placeholder="Admin remarks..."
                      value={remarks}
                      onChange={e => setRemarks(e.target.value)}
                    ></textarea>
                    <button onClick={() => handleAction(skillMatrixAPI.adminApprove, 'Matrix Approved', selectedMatrix.id, { admin_remarks: remarks })} className="btn-primary w-full text-xs py-2">Approve Matrix</button>
                  </div>
                )}

                {/* 2. Set Framework Step */}
                {selectedMatrix.status === 'admin_approved' && (
                  <div className="dashboard-card bg-blue-50/50 border-blue-200">
                    <h3 className="font-bold text-neutral-800 text-sm mb-2 flex items-center gap-2"><Settings className="w-4 h-4 text-blue-600" /> 2. Set Skill Matrix Framework</h3>
                    <textarea 
                      className="w-full text-xs p-3 border border-blue-200 rounded-xl mb-3" 
                      placeholder="Define framework requirements..."
                      value={frameworkNotes}
                      onChange={e => setFrameworkNotes(e.target.value)}
                    ></textarea>
                    <button onClick={() => handleAction(skillMatrixAPI.setFramework, 'Framework Set', selectedMatrix.id, { framework_notes: frameworkNotes })} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors">Set Framework</button>
                  </div>
                )}

                {/* 3. Circulate */}
                {selectedMatrix.status === 'framework_set' && (
                  <div className="dashboard-card flex flex-col justify-between items-center text-center">
                    <div className="mb-4">
                      <h3 className="font-bold text-neutral-800 text-sm mb-1">3. Circulate to Plants</h3>
                      <p className="text-xs text-neutral-500">Send the framework to plants for gap analysis completion.</p>
                    </div>
                    <button onClick={() => handleAction(skillMatrixAPI.circulate, 'Circulated to Plants', selectedMatrix.id)} className="btn-primary w-full text-xs py-2"><Send className="w-4 h-4 inline mr-1" /> Circulate</button>
                  </div>
                )}

                {/* 4. Verify Sample */}
                {selectedMatrix.status === 'circulated' && (
                  <div className="dashboard-card flex flex-col justify-between items-center text-center">
                    <div className="mb-4">
                      <h3 className="font-bold text-neutral-800 text-sm mb-1">4. Sample Verification</h3>
                      <p className="text-xs text-neutral-500">Perform random sample checks on the skill data.</p>
                    </div>
                    <button onClick={() => handleAction(skillMatrixAPI.verifySample, 'Sample Verified', selectedMatrix.id)} className="btn-secondary w-full text-xs py-2"><FileCheck className="w-4 h-4 inline mr-1" /> Verify Sample</button>
                  </div>
                )}

                {/* 5. Complete or Trigger Gap Analysis */}
                {selectedMatrix.status === 'sample_verified' && (
                  <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-4">
                    <div className="dashboard-card border-green-200 bg-green-50/30 text-center">
                      <h3 className="font-bold text-green-800 text-sm mb-2">Option A: Complete</h3>
                      <p className="text-[10px] text-green-600 mb-4">No gaps found, or reskilling not required right now.</p>
                      <button onClick={() => handleAction(skillMatrixAPI.completeMatrix, 'Matrix Completed', selectedMatrix.id)} className="w-full py-2 bg-green-600 text-white rounded-xl text-xs font-bold hover:bg-green-700">Complete Matrix</button>
                    </div>
                    <div className="dashboard-card border-orange-200 bg-orange-50/30 text-center">
                      <h3 className="font-bold text-primary text-sm mb-2">Option B: Skill Gap Analysis</h3>
                      <p className="text-[10px] text-orange-600 mb-4">Run gap analysis and proceed to reskill scheduling.</p>
                      <button onClick={() => {
                        handleAction(skillMatrixAPI.runGapAnalysis, 'Gap Analysis Started', selectedMatrix.id);
                        setTimeout(() => navigate('/admin/gap-analysis'), 1000);
                      }} className="btn-primary w-full text-xs py-2"><Play className="w-4 h-4 inline mr-1" /> Run Gap Analysis</button>
                    </div>
                  </div>
                )}

                {/* Summary info */}
                <div className="col-span-1 md:col-span-2 bg-neutral-50 rounded-xl p-4 border border-neutral-100 text-xs">
                  <h4 className="font-bold text-neutral-700 mb-2">Matrix History Logs</h4>
                  <ul className="space-y-2 text-neutral-600">
                    {selectedMatrix.manager_remarks && <li><span className="font-semibold text-neutral-800">Manager:</span> {selectedMatrix.manager_remarks}</li>}
                    {selectedMatrix.admin_remarks && <li><span className="font-semibold text-neutral-800">Admin:</span> {selectedMatrix.admin_remarks}</li>}
                    {selectedMatrix.framework_notes && <li><span className="font-semibold text-neutral-800">Framework:</span> {selectedMatrix.framework_notes}</li>}
                    {!selectedMatrix.manager_remarks && !selectedMatrix.admin_remarks && <li>No remarks recorded yet.</li>}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillMatrixManagement;
