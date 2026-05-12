import React, { useState, useEffect } from 'react';
import { Users, Building2, Briefcase, FileText, TrendingUp, TrendingDown } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../context/AuthContext';
import dashboardService from '../services/admin/dashboard.service';
import statisticsService from '../services/admin/statistics.service';

const StatCard = ({ title, value, icon: Icon, trend, color }) => (
  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 mb-1">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value?.toLocaleString() || 0}</p>
        {trend !== undefined && (
          <div className="flex items-center mt-2">
            {trend >= 0 ? <TrendingUp className="w-4 h-4 text-green-500 mr-1" /> : <TrendingDown className="w-4 h-4 text-red-500 mr-1" />}
            <span className={`text-sm ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {Math.abs(trend)}% from last month
            </span>
          </div>
        )}
      </div>
      <div className={`p-3 rounded-full bg-${color}-100`}>
        <Icon className={`w-6 h-6 text-${color}-600`} />
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [growthData, setGrowthData] = useState([]);
  const [userDistribution, setUserDistribution] = useState([]);
  const [recentActivity, setRecentActivity] = useState({ users: [], companies: [], jobs: [] });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [dashboardStats, growthStats, userStats] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getUserGrowth('month'),
        statisticsService.getUserStats(),
      ]);
      
      setStats(dashboardStats);
      setGrowthData(growthStats || []);
      setRecentActivity(dashboardStats?.recentActivity || { users: [], companies: [], jobs: [] });
      
      if (userStats?.usersByRole) {
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
        const distribution = userStats.usersByRole.map((item, index) => ({
          name: item.role === 'candidat' ? 'Candidates' : item.role === 'entreprise' ? 'Companies' : item.role === 'administrateur' ? 'Admins' : item.role,
          value: parseInt(item.count),
          color: colors[index % colors.length]
        }));
        setUserDistribution(distribution);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-gray-600 mt-1">Welcome back, {user?.email || 'Admin'}!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Users" value={stats?.overview?.totalUsers} icon={Users} trend={stats?.growth?.userGrowth} color="blue" />
        <StatCard title="Companies" value={stats?.overview?.totalCompanies} icon={Building2} color="green" />
        <StatCard title="Job Offers" value={stats?.overview?.totalJobs} icon={Briefcase} color="purple" />
        <StatCard title="Applications" value={stats?.overview?.totalApplications} icon={FileText} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">User Growth</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={growthData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">User Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={userDistribution} cx="50%" cy="50%" labelLine={false} label={entry => `${entry.name}: ${entry.value}`} outerRadius={100} dataKey="value">
                {userDistribution.map((entry, index) => (<Cell key={index} fill={entry.color} />))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {recentActivity.users?.slice(0, 3).map((user, idx) => (
            <div key={idx} className="flex justify-between items-center py-2 border-b">
              <div><p className="font-medium">{user.nom} {user.prenom}</p><p className="text-sm text-gray-500">New user registered</p></div>
              <span className="text-sm text-gray-400">{new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
          {recentActivity.companies?.slice(0, 3).map((company, idx) => (
            <div key={idx} className="flex justify-between items-center py-2 border-b">
              <div><p className="font-medium">{company.name}</p><p className="text-sm text-gray-500">New company registered</p></div>
              <span className="text-sm text-gray-400">{new Date(company.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

