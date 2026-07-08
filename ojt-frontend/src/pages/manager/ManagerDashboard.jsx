import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Users, GraduationCap, Clock, Award, ClipboardCheck, ArrowRight, TrendingUp 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { managerAPI } from '../../api/manager';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const ManagerDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await managerAPI.getDashboardStats();
        if (res.success && res.data) {
          setStats(res.data);
        }
      } catch (err) {
        console.error('Failed to load manager stats:', err);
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
    total_trainees: 0,
    active_programs: 0,
    pending_approvals: 0,
    certificates_signed: 0,
  };

  const approvals = stats?.pending_approvals_list || [];

  const teamProgressData = stats?.team_progress || [
    { name: 'Alice Smith', progress: 85 },
    { name: 'Bob Johnson', progress: 60 },
    { name: 'Charlie Lee', progress: 95 },
    { name: 'David Kim', progress: 40 },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Manager Dashboard</h1>
        <p className="text-xs text-neutral-500 mt-1">Supervise department trainees progress and process approvals.</p>
      </div>

      {/* Stats Board */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-list">
        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Dept Trainees</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.total_trainees}</span>
          </div>
          <div className="w-12 h-12 bg-orange-100 text-primary rounded-2xl flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Dept Programs</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.active_programs}</span>
          </div>
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Awaiting Review</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.pending_approvals}</span>
          </div>
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Certs Signed</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{summary.certificates_signed}</span>
          </div>
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grid: Chart & Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 stagger-list">
        {/* Progress chart */}
        <div className="dashboard-card lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-neutral-800 text-sm">Trainees Performance</h3>
            <span className="text-[10px] text-green-600 font-bold flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              Completion Rate
            </span>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamProgressData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} domain={[0, 100]} />
                <Tooltip cursor={{ fill: 'rgba(249, 115, 22, 0.03)' }} />
                <Bar dataKey="progress" fill="#F97316" radius={[4, 4, 0, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Approvals Quick Queue */}
        <div className="dashboard-card flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-neutral-800 text-sm">Review Queue</h3>
            <Link
              to="/manager/approvals"
              className="text-xs font-bold text-primary hover:text-primary-600 flex items-center gap-0.5"
            >
              See all
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto max-h-[230px] pr-1 stagger-list">
            {approvals.length === 0 ? (
              <div className="py-8 text-center text-neutral-400 space-y-2">
                <ClipboardCheck className="w-8 h-8 mx-auto text-neutral-200" />
                <p className="text-xs font-semibold">Your approval inbox is currently empty.</p>
              </div>
            ) : (
              approvals.map((app) => (
                <div key={app.id} className="p-3 bg-neutral-50 rounded-xl border border-neutral-100 flex justify-between items-center hover:bg-orange-50/55 transition-colors">
                  <div>
                    <span className="font-bold text-neutral-800 text-xs block line-clamp-1">{app.title}</span>
                    <span className="text-[10px] text-neutral-400 mt-1 block">By Trainer: {app.trainer?.name}</span>
                  </div>
                  <button
                    onClick={() => navigate('/manager/approvals')}
                    className="p-1.5 bg-white text-neutral-500 hover:text-primary hover:bg-orange-50 border border-neutral-200/60 rounded-lg transition-colors"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;
