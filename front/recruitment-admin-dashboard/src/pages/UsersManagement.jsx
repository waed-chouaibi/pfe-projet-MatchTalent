import React, { useState, useEffect } from 'react';
import { Eye, Ban, Trash2, UserCheck, Search, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import usersService from '../services/admin/users.service';

const UsersManagement = () => {
  const { isSuperAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [stats, setStats] = useState(null);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, [page, search, roleFilter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await usersService.getAll(page, 10, search, roleFilter);
      setUsers(response.users || []);
      setTotalPages(response.totalPages || 1);
      setTotalUsers(response.total || 0);
    } catch (error) {
      showNotification('error', 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await usersService.getStats();
      setStats(response);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleBlock = async (user) => {
    if (window.confirm(`Block user ${user.email}?`)) {
      try {
        await usersService.block(user.id, 'Violation of platform rules');
        showNotification('success', 'User blocked successfully');
        fetchUsers();
        fetchStats();
      } catch (error) {
        showNotification('error', 'Failed to block user');
      }
    }
  };

  const handleUnblock = async (user) => {
    try {
      await usersService.unblock(user.id);
      showNotification('success', 'User unblocked successfully');
      fetchUsers();
      fetchStats();
    } catch (error) {
      showNotification('error', 'Failed to unblock user');
    }
  };

  const handleDelete = async (user) => {
    if (window.confirm(`Delete user ${user.email}? This action cannot be undone.`)) {
      try {
        await usersService.delete(user.id);
        showNotification('success', 'User deleted successfully');
        fetchUsers();
        fetchStats();
      } catch (error) {
        showNotification('error', 'Failed to delete user');
      }
    }
  };

  const getRoleBadge = (role) => {
    const roles = {
      candidat: { label: 'Candidate', class: 'bg-blue-100 text-blue-700' },
      entreprise: { label: 'Company', class: 'bg-green-100 text-green-700' },
      administrateur: { label: 'Admin', class: 'bg-purple-100 text-purple-700' }
    };
    const r = roles[role] || { label: role, class: 'bg-gray-100 text-gray-700' };
    return <span className={`px-2 py-1 text-xs rounded-full ${r.class}`}>{r.label}</span>;
  };

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Users Management</h2>
          <p className="text-gray-600 mt-1">Total Users: {totalUsers}</p>
        </div>
        <button onClick={fetchUsers} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Total</p><p className="text-2xl font-bold">{stats.totalUsers}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Candidates</p><p className="text-2xl font-bold text-blue-600">{stats.candidates}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Companies</p><p className="text-2xl font-bold text-green-600">{stats.companies}</p></div>
          <div className="bg-white rounded-xl shadow-sm p-4"><p className="text-sm text-gray-500">Admins</p><p className="text-2xl font-bold text-purple-600">{stats.admins}</p></div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="Search by email or name..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg" />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-3 py-2 border rounded-lg">
          <option value="">All Roles</option>
          <option value="candidat">Candidates</option>
          <option value="entreprise">Companies</option>
          <option value="administrateur">Admins</option>
        </select>
        <button onClick={() => { setSearch(''); setRoleFilter(''); }} className="px-4 py-2 text-gray-600 hover:text-gray-800">Clear</button>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">ID</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Name</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Email</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Role</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Registered</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-500">{user.id}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.nom} {user.prenom}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                  <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                  <td className="px-6 py-4"><span className={`px-2 py-1 text-xs rounded-full ${user.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{user.isActive !== false ? 'Active' : 'Blocked'}</span></td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(user.dateInscription).toLocaleDateString()}</td>
                  <td className="px-6 py-4"><div className="flex space-x-2">
                    <button className="p-1 rounded-lg text-blue-600 hover:bg-blue-50"><Eye size={18} /></button>
                    {user.isActive !== false ? <button onClick={() => handleBlock(user)} className="p-1 rounded-lg text-orange-600 hover:bg-orange-50"><Ban size={18} /></button> : <button onClick={() => handleUnblock(user)} className="p-1 rounded-lg text-green-600 hover:bg-green-50"><UserCheck size={18} /></button>}
                    {isSuperAdmin && <button onClick={() => handleDelete(user)} className="p-1 rounded-lg text-red-600 hover:bg-red-50"><Trash2 size={18} /></button>}
                  </div></td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan="7" className="px-6 py-8 text-center text-gray-500">No users found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && <div className="flex justify-center space-x-2"><button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="px-3 py-1 border rounded disabled:opacity-50">Previous</button><span className="px-3 py-1">Page {page} of {totalPages}</span><button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages} className="px-3 py-1 border rounded disabled:opacity-50">Next</button></div>}

      {/* Notification */}
      {notification && <div className={`fixed bottom-4 right-4 px-4 py-2 rounded-lg shadow-lg ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'} text-white`}>{notification.message}</div>}
    </div>
  );
};

export default UsersManagement;

