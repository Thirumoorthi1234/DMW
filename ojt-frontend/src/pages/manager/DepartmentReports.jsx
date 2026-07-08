import React, { useState, useEffect } from 'react';
import { BarChart3, FileSpreadsheet, Download, Calendar, RefreshCw, Award } from 'lucide-react';
import { managerAPI } from '../../api/manager';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';
import toast from 'react-hot-toast';

export const DepartmentReports = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Date Filters
  const [fromDate, setFromDate] = useState(
    new Date(new Date().setMonth(new Date().getMonth() - 3)).toISOString().split('T')[0]
  );
  const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);

  const programsList = report?.programs || [];

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(programsList, 6);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await managerAPI.getDepartmentReports({ from_date: fromDate, to_date: toDate });
      if (res.success && res.data) {
        setReport(res.data);
      }
    } catch (err) {
      console.error('Failed to load department reports:', err);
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
    window.open(`${API_BASE}/admin/reports/export/pdf?from_date=${fromDate}&to_date=${toDate}&token=${token}`, '_blank');
    toast.success('Dispatched department report PDF download.');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Department Reports</h1>
          <p className="text-xs text-neutral-500 mt-1">Generate performance metrics and progress charts for assigned departments.</p>
        </div>
        <button
          onClick={handleExportPDF}
          className="btn-primary w-full sm:w-auto text-xs uppercase tracking-wider font-bold py-3"
        >
          <Download className="w-4 h-4" />
          Export PDF Summary
        </button>
      </div>

      {/* Filters Board */}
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

      {/* Summary grid */}
      <div className="dashboard-card">
        <h3 className="font-bold text-neutral-800 text-sm mb-4">Department Program Performance</h3>
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">OJT Course</th>
                  <th className="py-3 px-4">Trainer / Compiler</th>
                  <th className="py-3 px-4">Enrolls</th>
                  <th className="py-3 px-4">Completed Cycles</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {programsList.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-neutral-400">
                      No program records logged for this period.
                    </td>
                  </tr>
                ) : (
                  paginatedItems.map((p) => (
                    <tr key={p.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                      <td className="py-3.5 px-4 font-bold text-neutral-800">{p.title}</td>
                      <td className="py-3.5 px-4 font-semibold">{p.trainer?.name}</td>
                      <td className="py-3.5 px-4 font-bold">{p.enrollments_count || 0}</td>
                      <td className="py-3.5 px-4 font-bold text-primary">{p.completed_count || 0}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 border rounded text-[10px] font-bold uppercase tracking-wider ${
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

export default DepartmentReports;
