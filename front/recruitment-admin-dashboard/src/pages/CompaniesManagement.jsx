import React, { useState, useEffect } from 'react';
import { Eye, CheckCircle, XCircle, Trash2, Search, RefreshCw, Building2, Briefcase, MapPin, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import companiesService from '../services/admin/companies.service';

const CompaniesManagement = () => {
  const { isSuperAdmin } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchCompanies();
    fetchStats();
  }, [page, search]);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const response = await companiesService.getAll(page, 10, search);
      setCompanies(response.companies || []);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      showNotification('error', 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await companiesService.getStats();
      setStats(response);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleApprove = async (company) => {
    try {
      await companiesService.approve(company.id);
      showNotification('success', `Company ${company.nomEntreprise} approved`);
      fetchCompanies();
      fetchStats();
    } catch (error) {
      showNotification('error', 'Failed to approve company');
    }
  };

  const handleReject = async (company) => {
    const reason = prompt('Enter rejection reason:');
    if (reason !== null) {
      try {
        await companiesService.reject(company.id, reason);
        showNotification('success', `Company ${company.nomEntreprise} rejected`);
        fetchCompanies();
        fetchStats();
      } catch (error) {
        showNotification('error', 'Failed to reject company');
      }
    }
  };

  const handleDelete = async (company) => {
    if (window.confirm(`Delete company ${company.nomEntreprise}? This will also delete all their job offers.`)) {
      try {
        await companiesService.delete(company.id);
        showNotification('success', 'Company deleted successfully');
        fetchCompanies();
        fetchStats();
      } catch (error) {
        showNotification('error', 'Failed to delete company');
      }
    }
  };

  if (loading && companies.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div><h2 className="text-2xl font-bold text-gray-800">Companies Management</h2><p className="text-gray-600 mt-1">Manage all registered companies</p></div>
        <button onClick={fetchCompanies} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"><RefreshCw size={18} /></button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Total Companies</p><p className="text-2xl font-bold">{stats.totalCompanies}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Active</p><p className="text-2xl font-bold text-green-600">{stats.activeCompanies || stats.totalCompanies}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Total Jobs</p><p className="text-2xl font-bold text-blue-600">{stats.totalJobs || 0}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Avg Jobs/Company</p><p className="text-2xl font-bold text-purple-600">{stats.avgJobsPerCompany || 0}</p></div>
        </div>
      )}

      {/* Search */}
      <div className="relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} /><input type="text" placeholder="Search by company name..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg" /></div>

      {/* Companies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {companies.map(company => (
          <div key={company.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-3">
                <div className="h-12 w-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center"><Building2 className="text-white" size={24} /></div>
                <div><h3 className="font-semibold text-gray-800">{company.nomEntreprise}</h3><p className="text-sm text-gray-500">{company.secteurActivite || 'Not specified'}</p></div>
              </div>
              <div className="flex space-x-1">
                <button onClick={() => handleApprove(company)} className="p-1 rounded text-green-600 hover:bg-green-50"><CheckCircle size={18} /></button>
                <button onClick={() => handleReject(company)} className="p-1 rounded text-red-600 hover:bg-red-50"><XCircle size={18} /></button>
                {isSuperAdmin && <button onClick={() => handleDelete(company)} className="p-1 rounded text-red-600 hover:bg-red-50"><Trash2 size={18} /></button>}
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center text-sm text-gray-600"><Mail size={14} className="mr-2" />{company.email}</div>
              <div className="flex items-center text-sm text-gray-600"><MapPin size={14} className="mr-2" />{company.ville || 'Location not specified'}</div>
              <div className="flex items-center text-sm text-gray-600"><Briefcase size={14} className="mr-2" />{company.jobCount || 0} jobs posted</div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && <div className="flex justify-center space-x-2"><button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="px-3 py-1 border rounded">Previous</button><span className="px-3 py-1">Page {page} of {totalPages}</span><button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages} className="px-3 py-1 border rounded">Next</button></div>}

      {notification && <div className={`fixed bottom-4 right-4 px-4 py-2 rounded-lg shadow-lg ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'} text-white`}>{notification.message}</div>}
    </div>
  );
};

export default CompaniesManagement;
