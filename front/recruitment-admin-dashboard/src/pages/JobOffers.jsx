import React, { useState, useEffect } from 'react';
import { Eye, CheckCircle, XCircle, Trash2, Search, RefreshCw, Briefcase, Building2, MapPin, DollarSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import jobsService from '../services/admin/jobs.service';

const JobOffers = () => {
  const { isSuperAdmin } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [stats, setStats] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchJobs();
    fetchStats();
  }, [page, search, statusFilter]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await jobsService.getAll(page, 10, search, statusFilter);
      setJobs(response.jobs || []);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      showNotification('error', 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await jobsService.getStats();
      setStats(response);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleApprove = async (job) => {
    try {
      await jobsService.approve(job.id);
      showNotification('success', `Job "${job.titre}" approved`);
      fetchJobs();
      fetchStats();
    } catch (error) {
      showNotification('error', 'Failed to approve job');
    }
  };

  const handleReject = async (job) => {
    const reason = prompt('Enter rejection reason:');
    if (reason !== null) {
      try {
        await jobsService.reject(job.id, reason);
        showNotification('success', `Job "${job.titre}" rejected`);
        fetchJobs();
        fetchStats();
      } catch (error) {
        showNotification('error', 'Failed to reject job');
      }
    }
  };

  const handleDelete = async (job) => {
    if (window.confirm(`Delete job "${job.titre}"?`)) {
      try {
        await jobsService.delete(job.id);
        showNotification('success', 'Job deleted successfully');
        fetchJobs();
        fetchStats();
      } catch (error) {
        showNotification('error', 'Failed to delete job');
      }
    }
  };

  const getStatusBadge = (status) => {
    const statuses = {
      active: { label: 'Active', class: 'bg-green-100 text-green-700' },
      pending: { label: 'Pending', class: 'bg-yellow-100 text-yellow-700' },
      rejected: { label: 'Rejected', class: 'bg-red-100 text-red-700' },
      closed: { label: 'Closed', class: 'bg-gray-100 text-gray-700' }
    };
    const s = statuses[status] || { label: status || 'Unknown', class: 'bg-gray-100 text-gray-700' };
    return <span className={`px-2 py-1 text-xs rounded-full ${s.class}`}>{s.label}</span>;
  };

  if (loading && jobs.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div><h2 className="text-2xl font-bold text-gray-800">Job Offers Management</h2><p className="text-gray-600 mt-1">Manage all job postings</p></div>
        <button onClick={fetchJobs} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"><RefreshCw size={18} /></button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Total Jobs</p><p className="text-2xl font-bold">{stats.totalJobs}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Active</p><p className="text-2xl font-bold text-green-600">{stats.activeJobs || stats.totalJobs}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Pending Approval</p><p className="text-2xl font-bold text-yellow-600">{stats.pendingJobs || 0}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Total Applications</p><p className="text-2xl font-bold text-blue-600">{stats.totalApplications || 0}</p></div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="flex-1 relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} /><input type="text" placeholder="Search by job title..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg" /></div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border rounded-lg"><option value="">All Status</option><option value="pending">Pending</option><option value="active">Active</option><option value="rejected">Rejected</option><option value="closed">Closed</option></select>
        <button onClick={() => { setSearch(''); setStatusFilter(''); }} className="px-4 py-2 text-gray-600 hover:text-gray-800">Clear</button>
      </div>

      {/* Jobs Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">ID</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Title</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Company</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Location</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Posted</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th></tr></thead>
            <tbody className="divide-y divide-gray-200">
              {jobs.map(job => (
                <tr key={job.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-500">{job.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{job.titre}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{job.entreprise?.nomEntreprise || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{job.localisation || 'Remote'}</td>
                  <td className="px-6 py-4">{getStatusBadge(job.statut)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(job.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4"><div className="flex space-x-2">
                    <button className="p-1 rounded-lg text-blue-600 hover:bg-blue-50"><Eye size={18} /></button>
                    {job.statut === 'pending' && <><button onClick={() => handleApprove(job)} className="p-1 rounded-lg text-green-600 hover:bg-green-50"><CheckCircle size={18} /></button><button onClick={() => handleReject(job)} className="p-1 rounded-lg text-red-600 hover:bg-red-50"><XCircle size={18} /></button></>}
                    {isSuperAdmin && <button onClick={() => handleDelete(job)} className="p-1 rounded-lg text-red-600 hover:bg-red-50"><Trash2 size={18} /></button>}
                  </div></td>
                </tr>
              ))}
              {jobs.length === 0 && <tr><td colSpan="7" className="px-6 py-8 text-center text-gray-500">No jobs found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && <div className="flex justify-center space-x-2"><button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="px-3 py-1 border rounded">Previous</button><span className="px-3 py-1">Page {page} of {totalPages}</span><button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages} className="px-3 py-1 border rounded">Next</button></div>}

      {notification && <div className={`fixed bottom-4 right-4 px-4 py-2 rounded-lg shadow-lg ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'} text-white`}>{notification.message}</div>}
    </div>
  );
};

export default JobOffers;

