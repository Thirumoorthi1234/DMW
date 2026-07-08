import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Plus, Trash2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { skillMatrixAPI } from '../../api/skillMatrix';
import SkillRatingInput from '../../components/common/SkillRatingInput';

export const SkillSelfAssessment = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('My Skill Matrix - ' + new Date().getFullYear());
  const [skills, setSkills] = useState([
    { id: 1, skill_category: 'Technical', skill_name: '', self_rating: 1 },
  ]);

  const addSkill = () => {
    setSkills([
      ...skills,
      { id: Date.now(), skill_category: 'Technical', skill_name: '', self_rating: 1 }
    ]);
  };

  const removeSkill = (id) => {
    if (skills.length === 1) return;
    setSkills(skills.filter(s => s.id !== id));
  };

  const updateSkill = (id, field, value) => {
    setSkills(skills.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate
    if (!title.trim()) return toast.error('Please provide a title');
    for (let s of skills) {
      if (!s.skill_name.trim()) return toast.error('All skills must have a name');
    }

    setLoading(true);
    try {
      const res = await skillMatrixAPI.submitSelfAssessment({
        title,
        skills
      });
      if (res.success) {
        toast.success(res.message || 'Skill assessment submitted successfully!');
        navigate('/user/skill-matrix');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 animate-slide-up space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-neutral-100 rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5 text-neutral-500" />
        </button>
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Skill Self Assessment</h1>
          <p className="text-xs text-neutral-500 mt-1">Submit your current skill levels for trainer review and gap analysis.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="dashboard-card space-y-6">
        <div>
          <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-2">Matrix Title</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-neutral-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            placeholder="e.g. Q3 2024 Skill Matrix"
            required
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-neutral-800 text-sm">Your Skills</h3>
            <button type="button" onClick={addSkill} className="btn-secondary py-1.5 px-3 text-xs">
              <Plus className="w-3.5 h-3.5" /> Add Skill
            </button>
          </div>

          <div className="bg-neutral-50 rounded-xl border border-neutral-100 p-1">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="text-neutral-400 uppercase tracking-widest font-semibold border-b border-neutral-200">
                  <th className="p-3 w-1/4">Category</th>
                  <th className="p-3 w-2/5">Skill Name</th>
                  <th className="p-3 w-1/4">Your Rating (1-5)</th>
                  <th className="p-3 w-16 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {skills.map((skill) => (
                  <tr key={skill.id} className="border-b border-neutral-100 last:border-0 bg-white">
                    <td className="p-2">
                      <select
                        value={skill.skill_category}
                        onChange={e => updateSkill(skill.id, 'skill_category', e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      >
                        <option value="Technical">Technical</option>
                        <option value="Safety">Safety & Compliance</option>
                        <option value="Soft Skills">Soft Skills</option>
                        <option value="Process">Process Knowledge</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={skill.skill_name}
                        onChange={e => updateSkill(skill.id, 'skill_name', e.target.value)}
                        className="w-full px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="e.g. PLC Programming"
                        required
                      />
                    </td>
                    <td className="p-2 flex items-center justify-center">
                      <SkillRatingInput 
                        value={skill.self_rating} 
                        onChange={(val) => updateSkill(skill.id, 'self_rating', val)} 
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button
                        type="button"
                        onClick={() => removeSkill(skill.id)}
                        disabled={skills.length === 1}
                        className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4 mx-auto" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-neutral-100">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Submitting...' : (
              <>
                <Save className="w-4 h-4" /> Submit to Trainer
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SkillSelfAssessment;
