import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ShieldAlert, X } from 'lucide-react';
import { adminAPI } from '../../api/admin';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useClientPagination, TablePagination } from '../../components/common/TablePagination';
import toast from 'react-hot-toast';

export const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isOpen, setIsOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({ name: '', manager_id: '' });
  const [submitting, setSubmitting] = useState(false);

  // Pagination hook
  const { currentPage, setCurrentPage, totalPages, paginatedItems } = useClientPagination(departments, 6);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getDepartments();
      if (res.success && res.data) {
        setDepartments(res.data);
      }
    } catch (err) {
      console.error('Failed to load departments:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchManagers = async () => {
    try {
      const res = await adminAPI.getUsers({ role: 'manager' });
      if (res.success && res.data) {
        const list = Array.isArray(res.data) ? res.data : (res.data.data || []);
        setManagers(list);
      }
    } catch (err) {
      console.error('Failed to load managers:', err);
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchManagers();
  }, []);

  const handleOpenCreate = () => {
    setEditingDept(null);
    setFormData({ name: '', manager_id: '' });
    setIsOpen(true);
  };

  const handleOpenEdit = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      manager_id: dept.manager_id || ''
    });
    setIsOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department? All associated programs and tracking records will lose their department alignment.')) return;
    try {
      const res = await adminAPI.deleteDepartment(id);
      if (res.success) {
        toast.success(res.message || 'Department deleted successfully.');
        fetchDepartments();
      }
    } catch (err) {
      console.error('Failed to delete department:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let res;
      if (editingDept) {
        res = await adminAPI.updateDepartment(editingDept.id, formData);
      } else {
        res = await adminAPI.createDepartment(formData);
      }

      if (res.success) {
        toast.success(res.message || 'Saved successfully.');
        setIsOpen(false);
        fetchDepartments();
      }
    } catch (err) {
      console.error('Failed to save department:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 animate-slide-up">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-neutral-900 tracking-tight">Departments</h1>
          <p className="text-xs text-neutral-500 mt-1">Configure company divisions and assign department managers.</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="btn-primary w-full sm:w-auto text-xs uppercase tracking-wider font-bold py-3"
        >
          <Plus className="w-4 h-4" />
          Add New Department
        </button>
      </div>

      <div className="dashboard-card">
        {loading ? (
          <div className="py-12"><LoadingSpinner size="lg" /></div>
        ) : departments.length === 0 ? (
          <div className="py-12 text-center text-neutral-400 space-y-2">
            <ShieldAlert className="w-8 h-8 mx-auto text-neutral-300" />
            <p className="text-sm font-semibold">No department records created yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-100 text-neutral-400 uppercase tracking-widest font-bold">
                  <th className="py-3 px-4">Department ID</th>
                  <th className="py-3 px-4">Department Name</th>
                  <th className="py-3 px-4">Assigned Manager</th>
                  <th className="py-3 px-4">Total Programs</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((d) => (
                  <tr key={d.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors text-neutral-700">
                    <td className="py-3.5 px-4 font-mono font-semibold text-neutral-900"># {d.id}</td>
                    <td className="py-3.5 px-4 font-bold text-neutral-800">{d.name}</td>
                    <td className="py-3.5 px-4 font-semibold">
                      {d.manager ? d.manager.name : <span className="text-red-400 italic">Unassigned</span>}
                    </td>
                    <td className="py-3.5 px-4 font-semibold">{d.programs_count || 0} Programs</td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(d)}
                        className="p-1.5 text-neutral-400 hover:text-primary hover:bg-orange-50 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(d.id)}
                        className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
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

      {/* Modal dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl animate-scale-up">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
              <h3 className="font-extrabold text-neutral-900 text-base">
                {editingDept ? 'Update Department Settings' : 'Create New Department'}
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-neutral-100 rounded-xl text-neutral-400 hover:text-neutral-700 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div>
                <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Department Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                  placeholder="e.g. Technology"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-700 uppercase tracking-widest mb-1.5">Assigned Manager</label>
                <select
                  value={formData.manager_id}
                  onChange={(e) => setFormData({ ...formData, manager_id: e.target.value })}
                  className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {managers.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-6 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="btn-secondary text-xs font-bold py-2.5 px-4"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary text-xs font-bold py-2.5 px-6"
                >
                  {submitting ? 'Saving...' : 'Save Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};


export default DepartmentManagement;

