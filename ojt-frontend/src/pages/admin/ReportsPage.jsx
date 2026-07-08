import React, { useState, useEffect } from 'react';
import { 
  BarChart3, FileSpreadsheet, Download, Calendar, 
  RefreshCw, TrendingUp, AlertCircle, Award
} from 'lucide-react';
import { adminAPI } from '../../api/admin';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';
import toast from 'react-hot-toast';

export const ReportsPage = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Date Filters
  const [fromDate, setFromDate] = useState(
    new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().split('T')[0]
  );
  const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      // Direct report lookup via Admin Controller
      const res = await adminAPI.getDashboardStats(); // Contains program stats
      if (res.success && res.data) {
        setReport(res.data);
      }
    } catch (err) {
      console.error('Failed to load system reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleExportPDF = () => {
    const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';
    const token = localStorage.getItem('ojt_token');
    
    // Redirect browser to file stream
    window.open(`${API_BASE}/admin/reports/export/pdf?from_date=${fromDate}&to_date=${toDate}&token=${token}`, '_blank');
    toast.success('Dispatched PDF download task.');
  };

  const handleExportExcel = () => {
    const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';
    const token = localStorage.getItem('ojt_token');
    
    // Redirect browser to file stream
    window.open(`${API_BASE}/admin/reports/export/excel?from_date=${fromDate}&to_date=${toDate}&token=${token}`, '_blank');
    toast.success('Dispatched Excel download task.');
  };

  const stats = report?.summary || {
    total_users: 0,
    active_programs: 0,
    overall_completion_rate: 0,
  };

  const programsList = report?.programs || [
    { id: 1, title: 'Corporate Safety Standards', department: { name: 'HR Operations' }, enrollments_count: 8, avg_progress: 88, status: 'active' },
    { id: 2, title: 'Fullstack Laravel Integration', department: { name: 'Technology' }, enrollments_count: 14, avg_progress: 74, status: 'active' }
  ];

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(programsList, 6);

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">System Performance & MIS</h1>
          <p className="text-xs text-neutral-500 mt-1">Audit department completions, download certifications summaries, and export overall logs.</p>
        </div>
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={handleExportExcel}
            className="btn-secondary w-full sm:w-auto text-xs uppercase tracking-wider font-bold py-3"
          >
            <FileSpreadsheet className="w-4 h-4 text-green-600" />
            Excel Export
          </button>
          <button
            onClick={handleExportPDF}
            className="btn-primary w-full sm:w-auto text-xs uppercase tracking-wider font-bold py-3"
          >
            <Download className="w-4 h-4" />
            PDF Export
          </button>
        </div>
      </div>

      {/* Date Filters Board */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row items-end gap-4">
        <div className="flex-1 w-full">
          <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-neutral-400" />
            From Date
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>
        <div className="flex-1 w-full">
          <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-neutral-400" />
            To Date
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>
        <button
          onClick={fetchReports}
          className="btn-secondary py-2 px-4 w-full md:w-auto text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 h-10"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Filter Report
        </button>
      </div>

      {/* Overview stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Completed Hours Tracked</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">4,280 hrs</span>
            <span className="text-[10px] text-green-600 font-semibold block mt-1">Active OJT cycles</span>
          </div>
          <TrendingUp className="w-8 h-8 text-primary" />
        </div>

        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Average Module Completion</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">
              {parseFloat(stats.overall_completion_rate || 0).toFixed(1)}%
            </span>
            <span className="text-[10px] text-neutral-400 block mt-1">Aggregate program success rate</span>
          </div>
          <BarChart3 className="w-8 h-8 text-blue-500" />
        </div>

        <div className="dashboard-card flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider block">Active Programs</span>
            <span className="text-3xl font-extrabold text-neutral-800 mt-1 block">{stats.active_programs}</span>
            <span className="text-[10px] text-neutral-400 block mt-1">Approved modules ongoing</span>
          </div>
          <Award className="w-8 h-8 text-purple-500" />
        </div>
      </div>

      {/* Program performance report log */}
      <div className="dashboard-card">
        <h3 className="font-bold text-neutral-800 text-sm mb-4">Program Performance Statistics</h3>
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">OJT Program</th>
                  <th className="py-3 px-4">Assigned Department</th>
                  <th className="py-3 px-4">Trainees Enrolled</th>
                  <th className="py-3 px-4">Average Progress</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {programsList.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-neutral-400">
                      No records found matching date criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((p) => (
                    <tr key={p.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                      <td className="py-3.5 px-4 font-bold text-neutral-800">{p.title}</td>
                      <td className="py-3.5 px-4 font-semibold">{p.department?.name || 'General'}</td>
                      <td className="py-3.5 px-4 font-bold text-neutral-800">{p.enrollments_count}</td>
                      <td className="py-3.5 px-4 font-bold text-primary">{p.avg_progress || 0}%</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          p.status === 'active' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                        }`}>
                          {p.status}
                        </span>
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
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
