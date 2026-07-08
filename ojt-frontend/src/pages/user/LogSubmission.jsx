import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, FileText, Send, ArrowLeft } from 'lucide-react';
import { userAPI } from '../../api/user';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const LogSubmission = () => {
  const navigate = useNavigate();
  const [activeProg, setActiveProg] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Fields
  const [formData, setFormData] = useState({
    log_date: new Date().toISOString().split('T')[0],
    hours_rendered: 8,
    activity_details: '',
    program_id: '',
    module_id: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProgram = async () => {
      try {
        const res = await userAPI.getDashboardStats(); // Get active program details
        if (res.success && res.data?.active_program) {
          const prog = res.data.active_program;
          setActiveProg(prog);
          setModules(prog.modules || []);
          setFormData((prev) => ({
            ...prev,
            program_id: prog.id,
            module_id: prog.modules?.[0]?.id || ''
          }));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProgram();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.program_id || !formData.module_id) {
      toast.error('You must belong to an active training program and select a syllabus module.');
      return;
    }
    if (!formData.activity_details) {
      toast.error('Please describe activities performed.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await userAPI.submitLog(formData);
      if (res.success) {
        toast.success(res.message || 'Activity log submitted for review!');
        navigate('/user/logs');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Title */}
      <div>
        <button
          onClick={() => navigate('/user/logs')}
          className="inline-flex items-center gap-1 text-xs font-bold text-neutral-500 hover:text-primary transition-colors mb-3 uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Log History
        </button>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Submit Daily Log</h1>
        <p className="text-xs text-neutral-500 mt-1">Submit detailed daily hour reports and tasks accomplished.</p>
      </div>

      <div className="dashboard-card">
        {loading ? (
          <div className="py-6"><LoadingSpinner size="md" /></div>
        ) : !activeProg ? (
          <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-2xl text-center text-xs font-semibold">
            Requisite error: You must have an active OJT program alignment to submit activity log cards.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                Log Date
              </label>
              <input
                type="date"
                required
                value={formData.log_date}
                onChange={(e) => setFormData({ ...formData, log_date: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                  Hours Rendered
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max="24"
                  value={formData.hours_rendered}
                  onChange={(e) => setFormData({ ...formData, hours_rendered: e.target.value })}
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Syllabus Module</label>
                <select
                  required
                  value={formData.module_id}
                  onChange={(e) => setFormData({ ...formData, module_id: e.target.value })}
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  {modules.map((m) => (
                    <option key={m.id} value={m.id}>{m.title}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-neutral-400" />
                Tasks Performed
              </label>
              <textarea
                required
                rows="5"
                value={formData.activity_details}
                onChange={(e) => setFormData({ ...formData, activity_details: e.target.value })}
                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                placeholder="Describe your daily tasks completed, issues resolved, or milestones accomplished..."
              />
            </div>

            <div className="pt-4 border-t border-neutral-100">
              <button
                type="submit"
                disabled={submitting}
                className="w-full btn-primary py-3 text-xs uppercase font-bold tracking-wider flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Submitting Log...' : 'Submit Log Entry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default LogSubmission;
