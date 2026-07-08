import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit2, Trash2, Search, Filter, Upload, X, Check, AlertCircle, RefreshCw
} from 'lucide-react';
import { adminAPI } from '../../api/admin';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';
import toast from 'react-hot-toast';

export const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0 });

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(users, 6);

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  // Form fields
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'user', 
    department_id: '', employee_id: '', phone: '', is_active: true
  });
  const [importFile, setImportFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers({
        search,
        role: roleFilter,
        is_active: 1,
        page,
        per_page: 15
      });
      if (res.success && res.data) {
        // Handle paginated responses correctly
        if (Array.isArray(res.data)) {
          setUsers(res.data);
          setMeta(res.meta || { total: res.data.length });
        } else if (res.data.data) {
          setUsers(res.data.data);
          setMeta(res.meta || { total: res.data.total });
        }
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await adminAPI.getDepartments();
      if (res.success && res.data) {
        setDepartments(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch departments:', err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, roleFilter, page]);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleOpenCreate = () => {
    setEditingUser(null);
    setFormData({
      name: '', email: '', password: '', role: 'user', 
      department_id: '', employee_id: '', phone: '', is_active: true
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '', // blank password unless modifying
      role: user.role,
      department_id: user.department_id || '',
      employee_id: user.employee_id || '',
      phone: user.phone || '',
      is_active: !!user.is_active
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      let res;
      if (editingUser) {
        const payload = { ...formData };
        if (!payload.password) delete payload.password; // do not overwrite password if empty
        res = await adminAPI.updateUser(editingUser.id, payload);
      } else {
        res = await adminAPI.createUser(formData);
      }

      if (res.success) {
        toast.success(res.message || 'Saved successfully.');
        setIsModalOpen(false);
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to save user:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (id, isActive) => {
    if (!window.confirm(`Are you sure you want to ${isActive ? 'activate' : 'deactivate'} this user?`)) return;
    try {
      const res = await adminAPI.updateUser(id, { is_active: isActive });
      if (res.success) {
        toast.success(`User ${isActive ? 'activated' : 'deactivated'} successfully.`);
        fetchUsers();
      }
    } catch (err) {
      console.error('Failed to toggle user status:', err);
      toast.error('Failed to toggle status.');
    }
  };

  const handleImportSubmit = async (e) => {
    e.preventDefault();
    if (!importFile) {
      toast.error('Please choose a valid CSV file.');
      return;
    }
    
    const fd = new FormData();
    fd.append('file', importFile);
    
    setSubmitting(true);
    try {
      const res = await adminAPI.bulkImport(fd);
      if (res.success) {
        toast.success(res.message || 'CSV Import completed successfully!');
        setIsImportOpen(false);
        setImportFile(null);
        fetchUsers();
      }
    } catch (err) {
      console.error('CSV import failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">User Management</h1>
          <p className="text-xs text-neutral-500 mt-1">Configure and audit account accesses and roles.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => setIsImportOpen(true)}
            className="btn-secondary w-full sm:w-auto text-xs uppercase tracking-wider font-bold py-3"
          >
            <Upload className="w-4 h-4" />
            Bulk Import CSV
          </button>
          <button
            onClick={handleOpenCreate}
            className="btn-primary w-full sm:w-auto text-xs uppercase tracking-wider font-bold py-3"
          >
            <Plus className="w-4 h-4" />
            Add New User
          </button>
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
            <p className="text-sm font-semibold">No user records matched your criteria.</p>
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
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        u.is_active ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-500'
                      }`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(u)}
                        className="p-1.5 text-neutral-400 hover:text-primary hover:bg-orange-50 rounded-lg transition-all"
                        title="Edit User Profile"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(u.id, false)}
                        className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Deactivate User"
                      >
                        <Trash2 className="w-4 h-4" />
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

      {/* Create / Edit Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl w-full max-w-xl p-6 shadow-2xl animate-scale-up overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <h3 className="font-extrabold text-neutral-900 text-base">
                {editingUser ? `Edit Profile: ${editingUser.name}` : 'Create New User Account'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-xl text-neutral-400 hover:text-neutral-700 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Employee ID</label>
                  <input
                    type="text"
                    value={formData.employee_id}
                    onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                    placeholder="Leave blank to auto-generate (e.g. EMP-ADM-001)"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                    placeholder="name@company.com"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">
                    Password {editingUser && '(Leave blank to retain current)'}
                  </label>
                  <input
                    type="password"
                    required={!editingUser}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                    placeholder="••••••••"
                  />
                  <p className="text-[9px] text-neutral-400 mt-1">Min 8 chars, 1 uppercase, 1 number, 1 special character.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Role Access</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    <option value="admin">Administrator</option>
                    <option value="manager">Department Manager</option>
                    <option value="trainer">Trainer / Supervisor</option>
                    <option value="user">Trainee / User</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Department Assignment</label>
                  <select
                    value={formData.department_id}
                    onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    <option value="">Unassigned</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>
                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="w-4.5 h-4.5 text-primary border-neutral-300 rounded focus:ring-primary"
                    />
                    <span className="text-xs font-bold text-neutral-700 uppercase tracking-wider">Account Active</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-6 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary text-xs font-bold py-2.5 px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary text-xs font-bold py-2.5 px-6"
                >
                  {submitting ? 'Saving Profile...' : 'Save User Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV Bulk Import Modal */}
      {isImportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <h3 className="font-extrabold text-neutral-900 text-base">Bulk Import Trainees via CSV</h3>
              <button
                onClick={() => setIsImportOpen(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-xl text-neutral-400 hover:text-neutral-700 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleImportSubmit} className="space-y-5 pt-4">
              <div className="border-2 border-dashed border-neutral-200 hover:border-primary rounded-2xl p-6 text-center transition-all bg-neutral-50 relative group">
                <input
                  type="file"
                  accept=".csv"
                  required
                  onChange={(e) => setImportFile(e.target.files[0])}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Upload className="w-8 h-8 mx-auto mb-2 text-neutral-400 group-hover:text-primary transition-colors" />
                <p className="text-xs font-bold text-neutral-700">
                  {importFile ? importFile.name : 'Select or drop OJT users CSV file'}
                </p>
                <span className="text-[10px] text-neutral-400 block mt-1">Accepts only UTF-8 standard .csv files</span>
              </div>

              {/* Sample format hint */}
              <div className="bg-neutral-100/80 rounded-xl p-3 border border-neutral-200/50 text-[10px] text-neutral-500">
                <span className="font-bold text-neutral-700 block mb-1">Required Headers:</span>
                <code>employee_id, name, email, role, phone</code>
                <span className="block mt-1">Example: <code>EMP-001, John Doe, john@ojt.com, user, 9876543210</code></span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsImportOpen(false)}
                  className="btn-secondary text-xs font-bold py-2.5 px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary text-xs font-bold py-2.5 px-6"
                >
                  {submitting ? 'Uploading CSV...' : 'Process CSV Import'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
