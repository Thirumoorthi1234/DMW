import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Users, GraduationCap, ClipboardCheck, BookOpen, 
  Plus, Check, X, ArrowRight, UserCheck 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { trainerAPI } from '../../api/trainer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const TrainerDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await trainerAPI.getDashboardStats();
      if (res.success && res.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('Failed to load trainer stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleApproveLog = async (id) => {
    setReviewing(true);
    try {
      const res = await trainerAPI.approveLog(id, 'Approved via dashboard review.');
      if (res.success) {
        toast.success(res.message || 'Log approved successfully!');
        fetchStats();
      }
    } catch (err) {
      console.error('Failed to approve log:', err);
    } finally {
      setReviewing(false);
    }
  };

  const handleRejectLog = async (id) => {
    const reason = window.prompt('Provide rejection explanation comments:');
    if (!reason) return;
    
    setReviewing(true);
    try {
      const res = await trainerAPI.rejectLog(id, reason);
      if (res.success) {
        toast.success(res.message || 'Log rejected and returned to trainee.');
        fetchStats();
      }
    } catch (err) {
      console.error('Failed to reject log:', err);
    } finally {
      setReviewing(false);
    }
  };

  if (loading) {
    return <div className="p-8"><LoadingSpinner size="lg" /></div>;
  }

  const summary = stats?.summary || {
    my_programs: 0,
    trainees_count: 0,
    pending_logs: 0,
    quizzes_count: 0,
  };

  const pendingLogs = stats?.pending_logs_list || [];

  const chartData = stats?.trainee_progress || [
    { name: 'John Doe', progress: 75 },
    { name: 'Sarah Connor', progress: 45 },
    { name: 'Mark Evans', progress: 90 },
    { name: 'Chloe Fraser', progress: 30 },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Trainer Dashboard</h1>
          <p className="text-xs text-neutral-500 mt-1">Compile training programs, track attendance, and verify daily trainee logs.</p>
        </div>
        <div className="flex gap-2.5 w-full sm:w-auto">
          <Link
            to="/trainer/programs/new"
            className="btn-primary w-full sm:w-auto text-xs uppercase tracking-wider font-bold py-3 text-white"
          >
            <Plus className="w-4 h-4" />
            Create Program
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-list">
        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">My Programs</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.my_programs}</span>
          </div>
          <div className="w-12 h-12 bg-orange-100 text-primary rounded-2xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Trainees Enrolled</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.trainees_count}</span>
          </div>
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Pending Log Reviews</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.pending_logs}</span>
          </div>
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center">
            <ClipboardCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Assessments</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.quizzes_count}</span>
          </div>
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grid: Charts & Review List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 stagger-list">
        {/* Progress chart */}
        <div className="dashboard-card lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-neutral-800 text-sm">Trainees Course Completion</h3>
            <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">Trainee Progress</span>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} domain={[0, 100]} />
                <Tooltip cursor={{ fill: 'rgba(249, 115, 22, 0.03)' }} />
                <Bar dataKey="progress" fill="#F97316" radius={[4, 4, 0, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pending review quick list */}
        <div className="dashboard-card flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-neutral-800 text-sm">Trainee Daily Logs Review</h3>
            <Link
              to="/trainer/logs"
              className="text-xs font-bold text-primary hover:text-primary-600 flex items-center gap-0.5"
            >
              See all
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto max-h-[230px] pr-1 stagger-list">
            {pendingLogs.length === 0 ? (
              <div className="py-8 text-center text-neutral-400 space-y-2">
                <ClipboardCheck className="w-8 h-8 mx-auto text-neutral-200" />
                <p className="text-xs font-semibold">No trainee log entries pending verification.</p>
              </div>
            ) : (
              pendingLogs.map((log) => (
                <div key={log.id} className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-neutral-800 text-xs">{log.user?.name}</span>
                    <span className="text-[9px] text-neutral-400 font-semibold">{log.log_date ? log.log_date.split('T')[0] : ''}</span>
                  </div>
                  <p className="text-[10px] text-neutral-500 line-clamp-2 leading-relaxed">{log.activity_details}</p>
                  
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      onClick={() => handleRejectLog(log.id)}
                      disabled={reviewing}
                      className="p-1 text-red-500 hover:bg-red-50 rounded border border-red-100"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleApproveLog(log.id)}
                      disabled={reviewing}
                      className="p-1 bg-white text-green-600 hover:bg-green-50 rounded border border-green-100"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainerDashboard;
