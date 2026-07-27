import { useEffect, useState } from 'react';
import api from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { 
  FiUsers, FiShield, FiAlertTriangle, FiPlus, FiTrash2, FiCheck, FiX, FiInfo 
} from 'react-icons/fi';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, users, skills, reports, categories
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);

  // Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'analytics') {
        const res = await api.get('/admin/analytics');
        setAnalytics(res.data.analytics);
      } else if (activeTab === 'users') {
        const res = await api.get('/admin/users');
        setUsers(res.data.users);
      } else if (activeTab === 'skills') {
        const res = await api.get('/admin/skills');
        setSkills(res.data.skills);
      } else if (activeTab === 'reports') {
        const res = await api.get('/admin/reports');
        setReports(res.data.reports);
      } else if (activeTab === 'categories') {
        const res = await api.get('/skills/categories');
        setCategories(res.data.categories);
      }
    } catch (err) {
      toast.error('Failed to load administrative logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [activeTab]);

  // Moderation Handlers
  const handleSuspendUser = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/suspend`);
      toast.success(res.data.message);
      loadAdminData();
    } catch (err) {
      toast.error('Failed to toggle user suspension');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Delete this user account permanently? All matching skills and bookings will be wiped.')) {
      try {
        const res = await api.delete(`/admin/users/${userId}`);
        toast.success(res.data.message);
        loadAdminData();
      } catch (err) {
        toast.error('Failed to delete user');
      }
    }
  };

  const handleApproveSkill = async (skillId) => {
    try {
      const res = await api.put(`/admin/skills/${skillId}/approve`);
      toast.success(res.data.message);
      loadAdminData();
    } catch (err) {
      toast.error('Failed to approve skill');
    }
  };

  const handleRejectSkill = async (skillId) => {
    try {
      const res = await api.put(`/admin/skills/${skillId}/reject`);
      toast.success(res.data.message);
      loadAdminData();
    } catch (err) {
      toast.error('Failed to decline skill');
    }
  };

  const handleResolveReport = async (reportId) => {
    try {
      const res = await api.put(`/admin/reports/${reportId}/resolve`);
      toast.success(res.data.message);
      loadAdminData();
    } catch (err) {
      toast.error('Failed to resolve report');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName) return;

    try {
      await api.post('/admin/categories', { name: newCatName, description: newCatDesc });
      toast.success('Category created successfully!');
      setNewCatName('');
      setNewCatDesc('');
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create category');
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (window.confirm('Delete this category?')) {
      try {
        await api.delete(`/admin/categories/${catId}`);
        toast.success('Category removed');
        loadAdminData();
      } catch (err) {
        toast.error('Failed to delete category');
      }
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Admin Control Panel</h2>
        <p className="text-sm text-slate-400 mt-1">Platform governance, moderation, and overview analytics.</p>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center border-b border-slate-100 dark:border-dark-800 overflow-x-auto pb-1 shrink-0">
        {[
          { id: 'analytics', label: 'Platform Stats' },
          { id: 'users', label: 'Manage Users' },
          { id: 'skills', label: 'Approve Skills' },
          { id: 'reports', label: 'Moderation Reports' },
          { id: 'categories', label: 'Manage Categories' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors -mb-[2px] ${activeTab === tab.id ? 'border-brand-650 text-brand-650' : 'border-transparent text-slate-400 hover:text-slate-655'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner size="lg" />
      ) : (
        <div className="space-y-6">
          
          {/* ANALYTICS TAB */}
          {activeTab === 'analytics' && analytics && (
            <div className="space-y-8">
              {/* Analytics counts grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="p-6 rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-sm">
                  <p className="text-slate-400 text-xs font-semibold uppercase">Total Users</p>
                  <p className="text-2xl font-extrabold text-slate-800 dark:text-white mt-2">{analytics.users?.total}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Students: {analytics.users?.students} | Teachers: {analytics.users?.teachers}</p>
                </div>
                <div className="p-6 rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-sm">
                  <p className="text-slate-400 text-xs font-semibold uppercase">Active Skills</p>
                  <p className="text-2xl font-extrabold text-slate-800 dark:text-white mt-2">{analytics.skills?.approved}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Pending approval: {analytics.skills?.pending}</p>
                </div>
                <div className="p-6 rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-sm">
                  <p className="text-slate-400 text-xs font-semibold uppercase">Sessions Completed</p>
                  <p className="text-2xl font-extrabold text-slate-800 dark:text-white mt-2">{analytics.bookings?.completed}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Cancelled: {analytics.bookings?.cancelled}</p>
                </div>
                <div className="p-6 rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-sm">
                  <p className="text-slate-400 text-xs font-semibold uppercase">Open Reports</p>
                  <p className="text-2xl font-extrabold text-red-500 mt-2">{analytics.reports?.pending}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Requiring immediate attention</p>
                </div>
              </div>

              {/* Custom Category Chart */}
              <div className="p-8 rounded-3xl border border-slate-100 dark:border-dark-850 bg-white dark:bg-dark-900 shadow-sm space-y-6">
                <h4 className="font-bold text-slate-800 dark:text-white">Active Skills by Category</h4>
                
                <div className="space-y-4">
                  {analytics.categories?.map((cat, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-350 capitalize">
                        <span>{cat.category}</span>
                        <span>{cat.count} listings</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-dark-800 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-brand-600 h-full rounded-full" 
                          style={{ width: `${Math.min(100, (cat.count / Math.max(1, analytics.skills?.approved)) * 100)}%` }} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MANAGE USERS TAB */}
          {activeTab === 'users' && (
            <div className="border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 rounded-3xl overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-950 text-slate-400 font-semibold">
                    <th className="p-4">User</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} className="border-b border-slate-50 dark:border-dark-850 hover:bg-slate-50/30">
                      <td className="p-4 font-bold text-slate-700 dark:text-slate-200">
                        {u.name} <span className="text-slate-400 font-normal">(@{u.username})</span>
                      </td>
                      <td className="p-4 text-slate-500">{u.email}</td>
                      <td className="p-4 capitalize">{u.role}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${u.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleSuspendUser(u._id)}
                          className={`px-3 py-1.5 rounded-lg font-semibold text-[10px] transition-colors ${u.status === 'suspended' ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100'}`}
                        >
                          {u.status === 'suspended' ? 'Unsuspend' : 'Suspend'}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="px-3 py-1.5 bg-red-50 text-red-655 hover:bg-red-100 rounded-lg font-semibold text-[10px] transition-colors"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* APPROVE SKILLS TAB */}
          {activeTab === 'skills' && (
            <div className="border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 rounded-3xl overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-950 text-slate-400 font-semibold">
                    <th className="p-4">Skill Title</th>
                    <th className="p-4">Instructor</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {skills.map((s) => (
                    <tr key={s._id} className="border-b border-slate-50 dark:border-dark-850 hover:bg-slate-50/30">
                      <td className="p-4 font-bold text-slate-700 dark:text-slate-200">{s.title}</td>
                      <td className="p-4 text-slate-500">{s.creator?.name}</td>
                      <td className="p-4 capitalize">{s.category?.name}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          s.status === 'approved' ? 'bg-green-100 text-green-700' :
                          s.status === 'pending' ? 'bg-yellow-100 text-yellow-750' :
                          'bg-red-100 text-red-750'
                        }`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        {s.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApproveSkill(s._id)}
                              className="px-3 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg font-semibold text-[10px] transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleRejectSkill(s._id)}
                              className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-semibold text-[10px] transition-colors"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* MODERATION REPORTS TAB */}
          {activeTab === 'reports' && (
            <div className="border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 rounded-3xl overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-950 text-slate-400 font-semibold">
                    <th className="p-4">Reporter</th>
                    <th className="p-4">Target Details</th>
                    <th className="p-4">Reason</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r) => (
                    <tr key={r._id} className="border-b border-slate-50 dark:border-dark-850 hover:bg-slate-50/30">
                      <td className="p-4 font-bold text-slate-700 dark:text-slate-200">
                        {r.reporter?.name}
                      </td>
                      <td className="p-4 text-slate-500 leading-relaxed">
                        {r.targetUser && <span>User: {r.targetUser.name} <br /></span>}
                        {r.targetSkill && <span>Skill: {r.targetSkill.title}</span>}
                      </td>
                      <td className="p-4">
                        <span className="font-semibold text-slate-800 dark:text-slate-300">{r.reason}</span>
                        <p className="text-[10px] text-slate-400 mt-0.5">{r.description}</p>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${r.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-red-105 text-red-700'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {r.status === 'pending' && (
                          <button
                            onClick={() => handleResolveReport(r._id)}
                            className="px-3 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg font-semibold text-[10px] transition-colors"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* MANAGE CATEGORIES TAB */}
          {activeTab === 'categories' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Left Column: Create Form */}
              <div className="md:col-span-1 p-6 border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 rounded-3xl space-y-4">
                <h4 className="font-bold text-slate-800 dark:text-white">Create Category</h4>
                
                <form onSubmit={handleCreateCategory} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Category Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Graphic Design"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-dark-955 border-slate-200 dark:border-dark-800 text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Description</label>
                    <textarea
                      rows={3}
                      placeholder="Summary descriptions..."
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl bg-slate-50 dark:bg-dark-955 border-slate-200 dark:border-dark-800 text-xs focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1 shadow"
                  >
                    <FiPlus /> Add Category
                  </button>
                </form>
              </div>

              {/* Right Column: Listing Table */}
              <div className="md:col-span-2 border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 rounded-3xl overflow-y-auto p-6 max-h-[450px]">
                <h4 className="font-bold text-slate-850 dark:text-white mb-4">Existing Categories</h4>
                
                <div className="space-y-3">
                  {categories.map((cat) => (
                    <div 
                      key={cat._id}
                      className="p-4 border border-slate-50 dark:border-dark-850 rounded-2xl flex items-center justify-between gap-4 bg-slate-50/20"
                    >
                      <div>
                        <p className="font-bold text-xs text-slate-800 dark:text-slate-200 capitalize">{cat.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{cat.description || 'No description provided'}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteCategory(cat._id)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg shrink-0"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default Admin;
export { Admin };
