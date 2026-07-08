import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  GraduationCap, Clock, ClipboardCheck, Award, 
  Plus, Check, ArrowRight, FileText, AlertCircle 
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { userAPI } from '../../api/user';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const UserDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await userAPI.getDashboardStats();
        if (res.success && res.data) {
          setStats(res.data);
        }
      } catch (err) {
        console.error('Failed to load user stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="p-8"><LoadingSpinner size="lg" /></div>;
  }

  const summary = stats?.summary || {
    hours_rendered: 0,
    completion_rate: 0,
    passed_quizzes: 0,
    certificates_issued: 0,
  };

  const activeProg = stats?.active_program || null;
  const recentLogs = stats?.recent_logs || [];

  const trendData = stats?.progress_trend || [
    { name: 'Week 1', progress: 10 },
    { name: 'Week 2', progress: 25 },
    { name: 'Week 3', progress: 45 },
    { name: 'Week 4', progress: 60 },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Trainee Dashboard</h1>
          <p className="text-xs text-neutral-500 mt-1">Submit activity logs, take modular assessments, and download completion credentials.</p>
        </div>
        <button
          onClick={() => navigate('/user/logs/new')}
          className="btn-primary w-full sm:w-auto text-xs uppercase tracking-wider font-bold py-3"
        >
          <Plus className="w-4 h-4" />
          Submit Daily Log
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-list">
        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Hours Rendered</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.hours_rendered} hrs</span>
          </div>
          <div className="w-12 h-12 bg-orange-100 text-primary rounded-2xl flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Completion Rate</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.completion_rate}%</span>
          </div>
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Passed Quizzes</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.passed_quizzes}</span>
          </div>
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center">
            <ClipboardCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">My Credentials</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.certificates_issued}</span>
          </div>
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 stagger-list">
        {/* Active Program Card */}
        <div className="dashboard-card lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-neutral-800 text-sm">Active OJT Track</h3>
              <span className="text-[10px] text-primary font-bold uppercase tracking-wider bg-orange-50 border border-orange-100 px-2 py-0.5 rounded">
                Ongoing
              </span>
            </div>

            {activeProg ? (
              <div className="space-y-4 text-xs">
                <div>
                  <h4 className="font-extrabold text-neutral-900 text-sm">{activeProg.title}</h4>
                  <p className="text-neutral-400 leading-relaxed mt-1 text-[11px]">{activeProg.description}</p>
                </div>

                <div className="w-full bg-neutral-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${summary.completion_rate}%` }} />
                </div>

                {/* Modules summary list */}
                <div className="space-y-2 pt-2 stagger-list">
                  <span className="font-bold text-neutral-700 uppercase tracking-widest text-[9px] block">Syllabus Modules Checklist</span>
                  {activeProg.modules?.slice(0, 3).map((mod, index) => (
                    <div key={mod.id} className="p-2.5 bg-neutral-50 rounded-xl border border-neutral-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold text-[9px]">{index + 1}</span>
                        <span className="font-semibold text-neutral-700">{mod.title}</span>
                      </div>
                      <Check className="w-4 h-4 text-green-500" />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-6 bg-orange-50/20 text-orange-600 border border-orange-100 rounded-2xl text-center flex flex-col items-center justify-center gap-2 py-10">
                <AlertCircle className="w-8 h-8 animate-bounce text-orange-400" />
                <span className="font-semibold text-xs">You are not enrolled in an active training track currently.</span>
              </div>
            )}
          </div>

          {activeProg && (
            <div className="pt-4 border-t border-neutral-100 flex justify-end">
              <Link
                to="/user/my-training"
                className="text-xs font-bold text-primary hover:text-primary-600 flex items-center gap-0.5 uppercase tracking-wider"
              >
                Go to curriculum
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Progress Trend Graph */}
        <div className="dashboard-card flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-neutral-800 text-sm">Progress Timeline</h3>
            <span className="text-[10px] text-neutral-400 font-semibold">Weekly</span>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="progress" stroke="#F97316" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
