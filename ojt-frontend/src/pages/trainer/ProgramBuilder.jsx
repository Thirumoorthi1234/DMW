import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Calendar, FileText, ArrowRight, ArrowLeft, Check, GraduationCap } from 'lucide-react';
import { trainerAPI } from '../../api/trainer';
import { adminAPI } from '../../api/admin';
import toast from 'react-hot-toast';

export const ProgramBuilder = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [step, setStep] = useState(1);
  const [departments, setDepartments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [isEdit, setIsEdit] = useState(false);

  // Step 1: Basic details
  const [progDetails, setProgDetails] = useState({
    title: '', description: '', start_date: '', end_date: '', department_id: ''
  });

  // Step 2: Syllabus modules
  const [modulesList, setModulesList] = useState([]);
  const [newModule, setNewModule] = useState({ title: '', description: '' });

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const res = await adminAPI.getDepartments();
        if (res.success && res.data) {
          setDepartments(res.data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchDepts();

    if (id) {
      setIsEdit(true);
      const fetchProgram = async () => {
        try {
          const res = await trainerAPI.getProgram(id);
          if (res.success && res.data) {
            const p = res.data;
            setProgDetails({
              title: p.title || '',
              description: p.description || '',
              start_date: p.start_date ? p.start_date.substring(0, 10) : '',
              end_date: p.end_date ? p.end_date.substring(0, 10) : '',
              department_id: p.department_id || ''
            });
            if (p.modules) {
              setModulesList(p.modules.map(m => ({
                id: m.id,
                tempId: m.id || Date.now() + Math.random(),
                title: m.title,
                description: m.description || ''
              })));
            }
          }
        } catch (err) {
          console.error(err);
          toast.error("Failed to load program details");
        }
      };
      fetchProgram();
    }
  }, [id]);

  const handleNextStep = () => {
    if (step === 1) {
      if (!progDetails.title || !progDetails.description || !progDetails.start_date || !progDetails.end_date || !progDetails.department_id) {
        toast.error('Please complete all standard fields.');
        return;
      }
    }
    setStep((s) => s + 1);
  };

  const handlePrevStep = () => {
    setStep((s) => s - 1);
  };

  const handleAddModule = () => {
    if (!newModule.title || !newModule.description) {
      toast.error('Please complete module title and description.');
      return;
    }
    setModulesList([...modulesList, { ...newModule, tempId: Date.now() }]);
    setNewModule({ title: '', description: '' });
    toast.success('Module added to compilation list.');
  };

  const handleRemoveModule = (tempId) => {
    setModulesList(modulesList.filter((m) => m.tempId !== tempId));
  };

  const handleSubmitAll = async () => {
    if (modulesList.length === 0) {
      toast.error('Please compile at least one syllabus module.');
      return;
    }
    
    setSubmitting(true);
    try {
      const payload = {
        ...progDetails,
        modules: modulesList.map((m) => ({ id: m.id, title: m.title, description: m.description }))
      };
      
      let res;
      if (isEdit) {
        res = await trainerAPI.updateProgram(id, payload);
      } else {
        res = await trainerAPI.createProgram(payload);
      }

      if (res.success) {
        toast.success(res.message || `OJT Program ${isEdit ? 'updated' : 'created'} successfully!`);
        navigate('/trainer/programs');
      }
    } catch (err) {
      console.error('Failed to compile OJT:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">{isEdit ? 'Edit OJT Program' : 'OJT Syllabus Compiler'}</h1>
        <p className="text-xs text-neutral-500 mt-1">Multi-step structured builder to compose new training tracks.</p>
      </div>

      {/* Progress Tabs */}
      <div className="flex items-center justify-between bg-neutral-100 p-2.5 rounded-2xl border border-neutral-200/50">
        <div className={`flex-1 text-center py-2 rounded-xl text-xs font-bold ${step === 1 ? 'bg-primary text-white shadow-premium' : 'text-neutral-400'}`}>
          1. Program Profile
        </div>
        <div className="w-8 border-t border-neutral-300" />
        <div className={`flex-1 text-center py-2 rounded-xl text-xs font-bold ${step === 2 ? 'bg-primary text-white shadow-premium' : 'text-neutral-400'}`}>
          2. Syllabus Modules
        </div>
        <div className="w-8 border-t border-neutral-300" />
        <div className={`flex-1 text-center py-2 rounded-xl text-xs font-bold ${step === 3 ? 'bg-primary text-white shadow-premium' : 'text-neutral-400'}`}>
          3. Final Summary
        </div>
      </div>

      {/* Step 1 Profile */}
      {step === 1 && (
        <div className="dashboard-card space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Program Title</label>
            <input
              type="text"
              value={progDetails.title}
              onChange={(e) => setProgDetails({ ...progDetails, title: e.target.value })}
              className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              placeholder="e.g. Technology Graduate On-the-Job Cycle"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Program Description</label>
            <textarea
              rows="4"
              value={progDetails.description}
              onChange={(e) => setProgDetails({ ...progDetails, description: e.target.value })}
              className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none animate-pulse-slow"
              placeholder="Provide a brief summary of training objectives, topics covered, and targeted competencies..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Start Date</label>
              <input
                type="date"
                value={progDetails.start_date}
                onChange={(e) => setProgDetails({ ...progDetails, start_date: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">End Date</label>
              <input
                type="date"
                value={progDetails.end_date}
                onChange={(e) => setProgDetails({ ...progDetails, end_date: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Target Department</label>
            <select
              value={progDetails.department_id}
              onChange={(e) => setProgDetails({ ...progDetails, department_id: e.target.value })}
              className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            >
              <option value="">Choose department alignment</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-end pt-4 border-t border-neutral-100">
            <button
              onClick={handleNextStep}
              className="btn-primary text-xs font-bold py-2.5 px-6"
            >
              Next Step: Modules
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2 Modules Builder */}
      {step === 2 && (
        <div className="space-y-5">
          {/* Builder Form */}
          <div className="dashboard-card space-y-4">
            <span className="font-bold text-neutral-700 uppercase tracking-widest text-[10px] block">Compose Syllabus Module</span>
            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Module Title</label>
              <input
                type="text"
                value={newModule.title}
                onChange={(e) => setNewModule({ ...newModule, title: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                placeholder="e.g. Unit 1: Backend Architecture Setup"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Module Description</label>
              <textarea
                rows="3"
                value={newModule.description}
                onChange={(e) => setNewModule({ ...newModule, description: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                placeholder="Details of specific learning components, scheduled assessments, and required logs..."
              />
            </div>

            <button
              type="button"
              onClick={handleAddModule}
              className="btn-secondary w-full text-xs font-bold py-2.5 flex items-center justify-center gap-1.5 border border-primary/20 hover:border-primary text-primary bg-orange-50/10 hover:bg-orange-50/20"
            >
              <Plus className="w-4 h-4" />
              Add Module to Syllabus List
            </button>
          </div>

          {/* Compiled List */}
          <div className="dashboard-card space-y-3">
            <span className="font-bold text-neutral-700 uppercase tracking-widest text-[10px] block">Compiled Modules Syllabus ({modulesList.length})</span>
            {modulesList.length === 0 ? (
              <p className="text-xs text-neutral-400 italic text-center py-4">No modules added to syllabus compilation yet.</p>
            ) : (
              <div className="space-y-3">
                {modulesList.map((m, idx) => (
                  <div key={m.tempId} className="p-3 bg-neutral-50 rounded-2xl border border-neutral-100 flex items-start justify-between gap-3 hover:bg-orange-50/20 transition-colors">
                    <div className="flex gap-2">
                      <span className="w-5 h-5 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">{idx + 1}</span>
                      <div>
                        <h4 className="font-bold text-neutral-800 text-xs">{m.title}</h4>
                        <p className="text-[10px] text-neutral-400 leading-relaxed mt-0.5">{m.description}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveModule(m.tempId)}
                      className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg shrink-0 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-6 border-t border-neutral-100">
              <button
                onClick={handlePrevStep}
                className="btn-secondary text-xs font-bold py-2.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <button
                onClick={handleNextStep}
                className="btn-primary text-xs font-bold py-2.5 px-6"
              >
                Review Summary
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3 Summary */}
      {step === 3 && (
        <div className="dashboard-card space-y-6">
          <div className="text-center space-y-2 py-4">
            <GraduationCap className="w-12 h-12 text-primary mx-auto bg-orange-50 p-2 rounded-2xl border border-orange-100" />
            <h3 className="font-extrabold text-neutral-900 text-sm uppercase tracking-wider">Review Compiled Syllabus</h3>
            <p className="text-xs text-neutral-400">Please review all compiled curriculum details prior to saving in drafts.</p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-100 space-y-3">
              <div className="flex justify-between border-b border-neutral-200/50 pb-2">
                <span className="font-bold text-neutral-400 uppercase tracking-widest text-[10px]">OJT Title</span>
                <span className="font-bold text-neutral-800">{progDetails.title}</span>
              </div>
              <div className="flex justify-between border-b border-neutral-200/50 pb-2">
                <span className="font-bold text-neutral-400 uppercase tracking-widest text-[10px]">Department</span>
                <span className="font-bold text-neutral-800">
                  {departments.find((d) => d.id == progDetails.department_id)?.name || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between border-b border-neutral-200/50 pb-2">
                <span className="font-bold text-neutral-400 uppercase tracking-widest text-[10px]">Duration</span>
                <span className="font-bold text-neutral-800">
                  {progDetails.start_date} to {progDetails.end_date}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <span className="font-bold text-neutral-700 uppercase tracking-widest text-[10px] block">Curriculum Syllabus Modules ({modulesList.length})</span>
              {modulesList.map((m, idx) => (
                <div key={m.tempId} className="p-3 border border-neutral-200 rounded-xl flex gap-3">
                  <span className="w-5 h-5 bg-neutral-100 text-neutral-600 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">{idx + 1}</span>
                  <div>
                    <h4 className="font-bold text-neutral-800 text-xs">{m.title}</h4>
                    <p className="text-[10px] text-neutral-400 leading-relaxed mt-0.5">{m.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-neutral-100">
            <button
              onClick={handlePrevStep}
              className="btn-secondary text-xs font-bold py-2.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Edit syllabus
            </button>
            <button
              onClick={handleSubmitAll}
              disabled={submitting}
              className="btn-primary text-xs font-bold py-2.5 px-6"
            >
              <Check className="w-4 h-4" />
              {submitting ? (isEdit ? 'Updating Program...' : 'Creating Program...') : (isEdit ? 'Update Program' : 'Complete & Save Program')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgramBuilder;
