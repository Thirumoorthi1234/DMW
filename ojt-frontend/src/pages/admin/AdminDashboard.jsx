import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Users, GraduationCap, Clock, CheckCircle2, 
  UserPlus, FolderPlus, FileSpreadsheet, Download, Activity, ArrowUpRight 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { adminAPI } from '../../api/admin';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';
import toast from 'react-hot-toast';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await adminAPI.getDashboardStats();
        if (res.success && res.data) {
          setStats(res.data);
        }
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const recentLogs = stats?.recent_logs || [];

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(recentLogs, 6);

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Fallbacks if data is empty or DB holds clean slate
  const defaultSummary = stats?.stats || {
    total_users: 0,
    active_programs: 0,
    pending_approvals: 0,
    completion_rate: 0,
  };

  const roles = stats?.stats?.users_by_role || {};
  const traineeCount = roles.user || roles.trainee || 0;
  const adminCount = roles.admin || 0;
  const managerCount = roles.manager || 0;
  const trainerCount = roles.trainer || 0;

  const roleDistribution = [
    { name: 'Admins', value: adminCount || 1 },
    { name: 'Managers', value: managerCount || 2 },
    { name: 'Trainers', value: trainerCount || 3 },
    { name: 'Trainees', value: traineeCount || 5 },
  ];

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const enrollmentData = (stats?.monthly_enrollments && stats.monthly_enrollments.length > 0)
    ? stats.monthly_enrollments.map(item => ({
        name: monthNames[(item.month - 1) % 12],
        enrollments: item.count
      }))
    : [
        { name: 'Jan', enrollments: 12 },
        { name: 'Feb', enrollments: 19 },
        { name: 'Mar', enrollments: 32 },
        { name: 'Apr', enrollments: 25 },
        { name: 'May', enrollments: 45 },
        { name: 'Jun', enrollments: 55 },
      ];

  const COLORS = ['#EF4444', '#A855F7', '#3B82F6', '#F97316'];

  const completionTrend = (stats?.dept_completion && stats.dept_completion.length > 0)
    ? stats.dept_completion.map(item => ({
        name: item.department?.name || 'General',
        completion: Math.round(item.avg_completion || 0)
      }))
    : [
        { name: 'HR', completion: 65 },
        { name: 'Engineering', completion: 82 },
        { name: 'Design', completion: 74 },
        { name: 'Marketing', completion: 60 },
      ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-xs text-neutral-500 mt-1">Unified site administration, audit logs, and analytics metrics.</p>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-list">
        {/* Total Users */}
        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Total Users</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1.5 block">{defaultSummary.total_users}</span>
            <span className="text-[10px] text-neutral-400 mt-1.5 block">Trainees: {traineeCount}</span>
          </div>
          <div className="w-12 h-12 bg-orange-100 text-primary rounded-2xl flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Active Programs */}
        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Active Programs</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1.5 block">{defaultSummary.active_programs}</span>
            <span className="text-[10px] text-neutral-400 mt-1.5 block">Ongoing learning modules</span>
          </div>
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Pending Approvals</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1.5 block">{defaultSummary.pending_approvals}</span>
            <span className="text-[10px] text-neutral-400 mt-1.5 block">Awaiting sign-off action</span>
          </div>
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Overall Completion */}
        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Overall Progress</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1.5 block">
              {parseFloat(defaultSummary.completion_rate || 0).toFixed(1)}%
            </span>
            <span className="text-[10px] text-neutral-400 mt-1.5 block">Average completion rate</span>
          </div>
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Dashboard Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 stagger-list">
        {/* Monthly Enrollments Chart */}
        <div className="dashboard-card lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-neutral-800 text-sm">Monthly Enrollments</h3>
            <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">Last 6 Months</span>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={enrollmentData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip cursor={{ fill: 'rgba(249, 115, 22, 0.04)' }} />
                <Bar dataKey="enrollments" fill="#F97316" radius={[4, 4, 0, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Roles Allocation Chart */}
        <div className="dashboard-card flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-neutral-800 text-sm">User Roles allocation</h3>
            <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">Access Level</span>
          </div>
          <div className="h-[180px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {roleDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Chart Legends */}
          <div className="grid grid-cols-2 gap-2 text-[10px] pt-4 border-t border-neutral-100">
            {roleDistribution.map((entry, idx) => (
              <div key={entry.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                <span className="text-neutral-500 font-semibold truncate">
                  {entry.name}: {entry.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Completion & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 stagger-list">
        {/* Department Wise Chart */}
        <div className="dashboard-card lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-neutral-800 text-sm">Department Wise completion</h3>
            <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">Average %</span>
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={completionTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="completion" stroke="#F97316" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="dashboard-card flex flex-col justify-between">
          <h3 className="font-bold text-neutral-800 text-sm mb-4">Quick Administration Actions</h3>
          <div className="space-y-3 flex-1 flex flex-col justify-center">
            <button
              onClick={() => navigate('/admin/users')}
              className="w-full flex items-center justify-between p-3.5 bg-neutral-50 hover:bg-orange-50 border border-neutral-100 rounded-xl text-neutral-700 hover:text-primary transition-all duration-200 group text-xs font-bold"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg text-neutral-400 group-hover:text-primary transition-colors">
                  <UserPlus className="w-4 h-4" />
                </div>
                Create New User
              </div>
              <ArrowUpRight className="w-4 h-4 text-neutral-300 group-hover:text-primary transition-colors" />
            </button>

            <button
              onClick={() => navigate('/admin/departments')}
              className="w-full flex items-center justify-between p-3.5 bg-neutral-50 hover:bg-orange-50 border border-neutral-100 rounded-xl text-neutral-700 hover:text-primary transition-all duration-200 group text-xs font-bold"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg text-neutral-400 group-hover:text-primary transition-colors">
                  <FolderPlus className="w-4 h-4" />
                </div>
                Create Department
              </div>
              <ArrowUpRight className="w-4 h-4 text-neutral-300 group-hover:text-primary transition-colors" />
            </button>

            <button
              onClick={() => navigate('/admin/programs')}
              className="w-full flex items-center justify-between p-3.5 bg-neutral-50 hover:bg-orange-50 border border-neutral-100 rounded-xl text-neutral-700 hover:text-primary transition-all duration-200 group text-xs font-bold"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg text-neutral-400 group-hover:text-primary transition-colors">
                  <GraduationCap className="w-4 h-4" />
                </div>
                View All Programs
              </div>
              <ArrowUpRight className="w-4 h-4 text-neutral-300 group-hover:text-primary transition-colors" />
            </button>

            <button
              onClick={() => navigate('/admin/reports')}
              className="w-full flex items-center justify-between p-3.5 bg-neutral-50 hover:bg-orange-50 border border-neutral-100 rounded-xl text-neutral-700 hover:text-primary transition-all duration-200 group text-xs font-bold"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg text-neutral-400 group-hover:text-primary transition-colors">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                System Reports & Exports
              </div>
              <ArrowUpRight className="w-4 h-4 text-neutral-300 group-hover:text-primary transition-colors" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Audit Activities */}
      <div className="dashboard-card">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-neutral-800 text-sm">System Operations Audit Log</h3>
          </div>
          <Link
            to="/admin/activity-logs"
            className="text-xs font-bold text-primary hover:text-primary-600 transition-colors uppercase tracking-wider"
          >
            Show all logs
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-semibold">
                <th className="py-3 px-4">Operator</th>
                <th className="py-3 px-4">Operation Description</th>
                <th className="py-3 px-4">Access IP</th>
                <th className="py-3 px-4">Log Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {recentLogs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-neutral-400">
                    No recent activities recorded.
                  </td>
                </tr>
              ) : (
                paginatedItems.map((log) => (
                  <tr key={log.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                    <td className="py-3.5 px-4 font-semibold text-neutral-900">
                      {log.user ? log.user.name : 'System Scheduler'}
                    </td>
                    <td className="py-3.5 px-4 leading-relaxed">{log.description}</td>
                    <td className="py-3.5 px-4 font-mono text-neutral-500">{log.ip_address || '127.0.0.1'}</td>
                    <td className="py-3.5 px-4 text-neutral-400">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onChangePage={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
