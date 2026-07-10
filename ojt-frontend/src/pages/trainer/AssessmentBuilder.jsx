import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, BookOpen, CheckCircle, ArrowRight, HelpCircle, Save } from 'lucide-react';
import { trainerAPI } from '../../api/trainer';
import toast from 'react-hot-toast';

export const AssessmentBuilder = () => {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [modules, setModules] = useState([]);
  
  // Basic Form
  const [formData, setFormData] = useState({
    title: '', program_id: '', module_id: '', passing_score: 70
  });

  // Questions Compiler
  const [questions, setQuestions] = useState([]);
  const [newQ, setNewQ] = useState({
    question_text: '',
    question_type: 'multiple_choice',
    option_a: '', option_b: '', option_c: '', option_d: '',
    correct_answer: 'A',
    points: 10
  });

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProgs = async () => {
      try {
        const res = await trainerAPI.getPrograms();
        if (res.success && res.data) {
          setPrograms(res.data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchProgs();
  }, []);

  const handleProgramChange = (pid) => {
    const selected = programs.find((p) => p.id == pid);
    setFormData({ ...formData, program_id: pid, module_id: '' });
    setModules(selected ? (selected.modules || []) : []);
  };

  const handleAddQuestion = () => {
    if (!newQ.question_text) {
      toast.error('Question text is required.');
      return;
    }
    if (newQ.question_type === 'multiple_choice') {
      if (!newQ.option_a || !newQ.option_b) {
        toast.error('Multiple choice requires at least option A and option B.');
        return;
      }
    }

    setQuestions([...questions, { ...newQ, tempId: Date.now() }]);
    setNewQ({
      question_text: '',
      question_type: 'multiple_choice',
      option_a: '', option_b: '', option_c: '', option_d: '',
      correct_answer: 'A',
      points: 10
    });
    toast.success('Question added to compiled assessment.');
  };

  const handleRemoveQuestion = (tempId) => {
    setQuestions(questions.filter((q) => q.tempId !== tempId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.program_id || !formData.module_id) {
      toast.error('Please complete assessment header details.');
      return;
    }
    if (questions.length === 0) {
      toast.error('Please compile at least one quiz question.');
      return;
    }

    setSubmitting(true);
    try {
      const max_score = questions.reduce((sum, q) => sum + parseInt(q.points || 0), 0);
      const pass_score = Math.ceil((max_score * formData.passing_score) / 100);

      const payload = {
        title: formData.title,
        module_id: formData.module_id,
        max_score,
        pass_score,
        webcam_required: formData.webcam_required || false,
        questions: questions.map((q, index) => ({
          question_text: q.question_text,
          question_type: q.question_type,
          options: q.question_type === 'multiple_choice' ? {
            A: q.option_a, B: q.option_b, C: q.option_c, D: q.option_d
          } : null,
          correct_answer: q.correct_answer,
          points: q.points,
          order_no: index + 1
        }))
      };

      const res = await trainerAPI.createAssessment(payload);
      if (res.success) {
        toast.success(res.message || 'Assessment Quiz created successfully!');
        navigate('/trainer/dashboard');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Assessment Compiler</h1>
        <p className="text-xs text-neutral-500 mt-1">Compose structured modules end-of-unit review quizzes.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form: Basic details & compiler */}
        <div className="lg:col-span-2 space-y-6">
          {/* Form Header */}
          <div className="dashboard-card space-y-4">
            <span className="font-bold text-neutral-700 uppercase tracking-widest text-[10px] block">Quiz Parameters</span>
            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Quiz Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                placeholder="e.g. Unit 1: Architecture Review Quiz"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">OJT Program</label>
                <select
                  required
                  value={formData.program_id}
                  onChange={(e) => handleProgramChange(e.target.value)}
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="">Select track</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>{p.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Syllabus Module</label>
                <select
                  required
                  value={formData.module_id}
                  onChange={(e) => setFormData({ ...formData, module_id: e.target.value })}
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="">Select unit</option>
                  {modules.map((m) => (
                    <option key={m.id} value={m.id}>{m.title}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Passing Threshold (%)</label>
              <input
                type="number"
                required
                min="50"
                max="100"
                value={formData.passing_score}
                onChange={(e) => setFormData({ ...formData, passing_score: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="webcam_required"
                checked={formData.webcam_required || false}
                onChange={(e) => setFormData({ ...formData, webcam_required: e.target.checked })}
                className="rounded border-neutral-300 text-primary focus:ring-primary h-4 w-4"
              />
              <label htmlFor="webcam_required" className="text-xs font-bold text-neutral-700 select-none">
                Require Webcam Monitoring (Needs Admin Approval)
              </label>
            </div>
          </div>

          {/* Questions Builder */}
          <div className="dashboard-card space-y-4">
            <span className="font-bold text-neutral-700 uppercase tracking-widest text-[10px] block">Compose Question Card</span>
            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Question Text</label>
              <textarea
                rows="2.5"
                value={newQ.question_text}
                onChange={(e) => setNewQ({ ...newQ, question_text: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                placeholder="Type question query..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Answer Format</label>
                <select
                  value={newQ.question_type}
                  onChange={(e) => {
                    const newType = e.target.value;
                    setNewQ({
                      ...newQ,
                      question_type: newType,
                      correct_answer: newType === 'true_false' ? 'True' : 'A',
                    });
                  }}
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="multiple_choice">Multiple Choice</option>
                  <option value="true_false">True / False</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Weight Score (Points)</label>
                <input
                  type="number"
                  value={newQ.points}
                  onChange={(e) => setNewQ({ ...newQ, points: parseInt(e.target.value) || 10 })}
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </div>

            {newQ.question_type === 'multiple_choice' ? (
              <div className="space-y-2.5">
                <span className="font-bold text-neutral-500 uppercase tracking-widest text-[9px] block">Option choices</span>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newQ.option_a}
                    onChange={(e) => setNewQ({ ...newQ, option_a: e.target.value })}
                    className="p-2 bg-white border border-neutral-200 rounded-lg text-xs"
                    placeholder="Option A"
                  />
                  <input
                    type="text"
                    value={newQ.option_b}
                    onChange={(e) => setNewQ({ ...newQ, option_b: e.target.value })}
                    className="p-2 bg-white border border-neutral-200 rounded-lg text-xs"
                    placeholder="Option B"
                  />
                  <input
                    type="text"
                    value={newQ.option_c}
                    onChange={(e) => setNewQ({ ...newQ, option_c: e.target.value })}
                    className="p-2 bg-white border border-neutral-200 rounded-lg text-xs"
                    placeholder="Option C"
                  />
                  <input
                    type="text"
                    value={newQ.option_d}
                    onChange={(e) => setNewQ({ ...newQ, option_d: e.target.value })}
                    className="p-2 bg-white border border-neutral-200 rounded-lg text-xs"
                    placeholder="Option D"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Correct Option</label>
                  <select
                    value={newQ.correct_answer}
                    onChange={(e) => setNewQ({ ...newQ, correct_answer: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Correct Answer</label>
                <select
                  value={newQ.correct_answer}
                  onChange={(e) => setNewQ({ ...newQ, correct_answer: e.target.value })}
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="True">True</option>
                  <option value="False">False</option>
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={handleAddQuestion}
              className="btn-secondary w-full text-xs font-bold py-2.5 flex items-center justify-center gap-1 bg-orange-50/10 text-primary border border-orange-200"
            >
              <Plus className="w-4 h-4" />
              Compile Question
            </button>
          </div>
        </div>

        {/* Right Preview Side Deck */}
        <div className="dashboard-card flex flex-col justify-between h-fit">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <HelpCircle className="w-5 h-5 text-primary" />
              <h3 className="font-bold text-neutral-800 text-sm">Compiled Quiz Preview</h3>
            </div>

            <div className="space-y-3.5 overflow-y-auto max-h-[350px] pr-1">
              {questions.length === 0 ? (
                <p className="text-xs text-neutral-400 italic text-center py-8">Compiled questions deck is currently empty.</p>
              ) : (
                questions.map((q, index) => (
                  <div key={q.tempId} className="p-3 bg-neutral-50 rounded-2xl border border-neutral-100 flex items-start justify-between gap-3 hover:bg-orange-50/10 transition-all">
                    <div>
                      <span className="font-extrabold text-neutral-900 text-xs block">
                        Q{index + 1}. {q.question_text}
                      </span>
                      <span className="text-[9px] text-neutral-400 font-semibold block mt-1">
                        Format: {q.question_type} | Correct: {q.correct_answer} | Points: {q.points}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(q.tempId)}
                      className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-5 border-t border-neutral-100">
            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-primary py-3.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              {submitting ? 'Creating Assessment...' : 'Publish Assessment Quiz'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AssessmentBuilder;
