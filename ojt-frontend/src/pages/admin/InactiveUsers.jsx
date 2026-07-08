import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, CheckCircle, AlertCircle, RefreshCw
} from 'lucide-react';
import { adminAPI } from '../../api/admin';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';
import toast from 'react-hot-toast';

export const InactiveUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(users, 15);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers({
        search,
        role: roleFilter,
        is_active: 0,
        page,
        per_page: 50 // Fetch more and let client paginate
      });
      if (res.success && res.data) {
        if (Array.isArray(res.data)) {
          setUsers(res.data);
        } else if (res.data.data) {
          setUsers(res.data.data);
        }
      }
    } catch (err) {
      console.error('Failed to load inactive users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, roleFilter, page]);

  const handleToggleStatus = async (id, isActive) => {
    if (!window.confirm('Are you sure you want to activate this user?')) return;
    try {
      const res = await adminAPI.updateUser(id, { is_active: isActive });
      if (res.success) {
        toast.success('User activated successfully.');
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to toggle user status:', err);
      toast.error('Failed to activate user.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Inactive Users</h1>
          <p className="text-xs text-neutral-500 mt-1">Review and reactivate deactivated accounts.</p>
        </div>
      </div>

      {/* Filters Board */}
      <div className="glass-panel p-4 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search by name, email, or employee ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:border-transparent focus:outline-none transition-all"
          />
        </div>

        <div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full px-3 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none transition-all"
          >
            <option value="">All Roles</option>
            <option value="admin">Administrators</option>
            <option value="manager">Managers</option>
            <option value="trainer">Trainers / Supervisors</option>
            <option value="user">Trainees / Users</option>
          </select>
        </div>

        <button
          onClick={() => { setSearch(''); setRoleFilter(''); setPage(1); }}
          className="btn-secondary py-2.5 text-xs flex items-center justify-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Clear Filters
        </button>
      </div>

      {/* Users Database Table */}
      <div className="dashboard-card">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : users.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 space-y-2">
            <AlertCircle className="w-8 h-8 mx-auto text-neutral-300" />
            <p className="text-sm font-semibold">No inactive user records found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">Employee ID</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role Access</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((u) => (
                  <tr key={u.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                    <td className="py-3.5 px-4 font-mono font-semibold text-neutral-900">{u.employee_id || 'N/A'}</td>
                    <td className="py-3.5 px-4 font-bold text-neutral-800">{u.name}</td>
                    <td className="py-3.5 px-4">{u.email}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                        u.role === 'admin' ? 'bg-red-50 text-red-600 border-red-100' :
                        u.role === 'manager' ? 'bg-purple-50 text-purple-600 border-purple-100' :
                        u.role === 'trainer' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                        'bg-orange-50 text-primary border-orange-100'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">{u.department?.name || 'Unassigned'}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-neutral-100 text-neutral-500">
                        Inactive
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleToggleStatus(u.id, true)}
                        className="btn-secondary py-1 px-3 text-[10px] text-green-600 hover:bg-green-50 hover:border-green-200"
                        title="Activate User"
                      >
                        <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                        Activate
                      </button>
                    </td>
                  </tr>
                ))}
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

export default InactiveUsers;
