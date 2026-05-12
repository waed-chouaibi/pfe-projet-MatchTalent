import React, { useState, useEffect } from 'react';
import { Eye, CheckCircle, XCircle, Trash2, Search, RefreshCw, User, Briefcase, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import applicationsService from '../services/admin/applications.service';

const Applications = () => {
  const { isSuperAdmin } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [stats, setStats] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchApplications();
    fetchStats();
  }, [page, search, statusFilter]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await applicationsService.getAll(page, 10, statusFilter, search);
      setApplications(response.applications || []);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      showNotification('error', 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await applicationsService.getStats();
      setStats(response);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleUpdateStatus = async (application, newStatus) => {
    try {
      await applicationsService.updateStatus(application.id, newStatus);
      showNotification('success', `Application status updated to ${newStatus}`);
      fetchApplications();
      fetchStats();
    } catch (error) {
      showNotification('error', 'Failed to update status');
    }
  };

  const handleDelete = async (application) => {
    if (window.confirm(`Delete this application?`)) {
      try {
        await applicationsService.delete(application.id);
        showNotification('success', 'Application deleted successfully');
        fetchApplications();
        fetchStats();
      } catch (error) {
        showNotification('error', 'Failed to delete application');
      }
    }
  };

  const getStatusBadge = (status) => {
    const statuses = {
      pending: { label: 'Pending', class: 'bg-yellow-100 text-yellow-700' },
      accepted: { label: 'Accepted', class: 'bg-green-100 text-green-700' },
      rejected: { label: 'Rejected', class: 'bg-red-100 text-red-700' },
      reviewing: { label: 'Reviewing', class: 'bg-blue-100 text-blue-700' }
    };
    const s = statuses[status] || { label: status || 'Unknown', class: 'bg-gray-100 text-gray-700' };
    return <span className={`px-2 py-1 text-xs rounded-full ${s.class}`}>{s.label}</span>;
  };

  if (loading && applications.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div><h2 className="text-2xl font-bold text-gray-800">Applications Monitoring</h2><p className="text-gray-600 mt-1">Track and manage all job applications</p></div>
        <button onClick={fetchApplications} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"><RefreshCw size={18} /></button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Total</p><p className="text-2xl font-bold">{stats.totalApplications}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Pending</p><p className="text-2xl font-bold text-yellow-600">{stats.pending || 0}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Accepted</p><p className="text-2xl font-bold text-green-600">{stats.accepted || 0}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Rejected</p><p className="text-2xl font-bold text-red-600">{stats.rejected || 0}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Match Rate</p><p className="text-2xl font-bold text-blue-600">{stats.avgMatchScore || 0}%</p></div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="flex-1 relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} /><input type="text" placeholder="Search by candidate or job..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg" /></div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border rounded-lg"><option value="">All Status</option><option value="pending">Pending</option><option value="accepted">Accepted</option><option value="rejected">Rejected</option><option value="reviewing">Reviewing</option></select>
        <button onClick={() => { setSearch(''); setStatusFilter(''); }} className="px-4 py-2 text-gray-600 hover:text-gray-800">Clear</button>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Candidate</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Job Title</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Company</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Date</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Match Score</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th></tr></thead>
            <tbody className="divide-y divide-gray-200">
              {applications.map(app => (
                <tr key={app.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4"><div className="flex items-center"><User size={16} className="text-gray-400 mr-2" /><span className="text-sm text-gray-900">{app.candidat?.nom} {app.candidat?.prenom}</span></div></td>
                  <td className="px-6 py-4 text-sm text-gray-900">{app.offreEmploi?.titre || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{app.offreEmploi?.entreprise?.nomEntreprise || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(app.dateCandidature).toLocaleDateString()}</td>
                  <td className="px-6 py-4">{getStatusBadge(app.statut)}</td>
                  <td className="px-6 py-4"><div className="flex items-center"><span className={`text-sm font-semibold ${app.matchScore >= 70 ? 'text-green-600' : app.matchScore >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>{app.matchScore || 0}%</span><div className="ml-2 w-16 bg-gray-200 rounded-full h-1.5"><div className={`h-1.5 rounded-full ${app.matchScore >= 70 ? 'bg-green-500' : app.matchScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${app.matchScore || 0}%` }} /></div></div></td>
                  <td className="px-6 py-4"><div className="flex space-x-2">
                    <button className="p-1 rounded-lg text-blue-600 hover:bg-blue-50"><Eye size={18} /></button>
                    <button onClick={() => handleUpdateStatus(app, 'accepted')} className="p-1 rounded-lg text-green-600 hover:bg-green-50"><CheckCircle size={18} /></button>
                    <button onClick={() => handleUpdateStatus(app, 'rejected')} className="p-1 rounded-lg text-red-600 hover:bg-red-50"><XCircle size={18} /></button>
                    {isSuperAdmin && <button onClick={() => handleDelete(app)} className="p-1 rounded-lg text-red-600 hover:bg-red-50"><Trash2 size={18} /></button>}
                  </div></td>
                </tr>
              ))}
              {applications.length === 0 && <tr><td colSpan="7" className="px-6 py-8 text-center text-gray-500">No applications found</td></tr>}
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

export default Applications;
