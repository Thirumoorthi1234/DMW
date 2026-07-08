import React, { useState, useEffect } from 'react';
import { GraduationCap, Users, Calendar, AlertCircle } from 'lucide-react';
import { adminAPI } from '../../api/admin';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const ProgramsOverview = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchPrograms = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getPrograms();
      if (res.success && res.data) {
        setPrograms(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch programs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrograms();
  }, []);

  const filteredPrograms = programs.filter((p) => {
    if (!statusFilter) return true;
    return p.status === statusFilter;
  });

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700 border-green-200';
      case 'pending': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'rejected': return 'bg-red-100 text-red-700 border-red-200';
      case 'draft':
      default:
        return 'bg-neutral-100 text-neutral-500 border-neutral-200';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">OJT Programs Directory</h1>
        <p className="text-xs text-neutral-500 mt-1">Audit across all ongoing, pending approval, and draft modules.</p>
      </div>

      {/* Filter Tabs Row */}
      <div className="flex border-b border-neutral-200 gap-2">
        <button
          onClick={() => setStatusFilter('')}
          className={`py-2.5 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${
            statusFilter === '' ? 'border-primary text-primary' : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          All Programs ({programs.length})
        </button>
        <button
          onClick={() => setStatusFilter('active')}
          className={`py-2.5 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${
            statusFilter === 'active' ? 'border-primary text-primary' : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Active ({programs.filter(p => p.status === 'active').length})
        </button>
        <button
          onClick={() => setStatusFilter('pending')}
          className={`py-2.5 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${
            statusFilter === 'pending' ? 'border-primary text-primary' : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Pending Approval ({programs.filter(p => p.status === 'pending').length})
        </button>
        <button
          onClick={() => setStatusFilter('draft')}
          className={`py-2.5 px-4 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${
            statusFilter === 'draft' ? 'border-primary text-primary' : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Drafts ({programs.filter(p => p.status === 'draft').length})
        </button>
      </div>

      {/* Program Grid */}
      {loading ? (
        <div className="py-12 flex justify-center"><LoadingSpinner size="lg" /></div>
      ) : filteredPrograms.length === 0 ? (
        <div className="py-12 text-center text-neutral-400 space-y-2 glass-panel rounded-2xl">
          <AlertCircle className="w-8 h-8 mx-auto text-neutral-300 animate-bounce" />
          <p className="text-sm font-semibold">No training programs in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPrograms.map((p) => (
            <div key={p.id} className="dashboard-card flex flex-col justify-between">
              {/* Header */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`px-2 py-0.5 border rounded text-[10px] font-bold uppercase tracking-wider ${getStatusBadgeColor(p.status)}`}>
                    {p.status}
                  </span>
                  <span className="text-[10px] text-neutral-400 font-semibold">{p.department?.name || 'General'}</span>
                </div>
                <h3 className="font-bold text-neutral-900 text-sm line-clamp-1 mb-1">{p.title}</h3>
                <p className="text-xs text-neutral-400 line-clamp-2 mb-4 leading-relaxed">{p.description}</p>
              </div>

              {/* Meta Stats */}
              <div className="space-y-2 pt-3 border-t border-neutral-100/50">
                <div className="flex items-center gap-2 text-[10px] text-neutral-500 font-semibold">
                  <Users className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Trainer: {p.trainer ? p.trainer.name : 'Not Assigned'}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-neutral-500 font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                  <span>
                    {new Date(p.start_date).toLocaleDateString()} to {new Date(p.end_date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold text-neutral-700 uppercase tracking-wider pt-2">
                  <span>Enrolled Trainees:</span>
                  <span className="text-primary text-xs font-extrabold">{p.enrollments_count || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProgramsOverview;
