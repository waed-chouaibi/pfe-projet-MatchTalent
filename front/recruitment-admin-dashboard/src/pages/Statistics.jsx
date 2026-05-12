// src/pages/Statistics.jsx - COMPLETE CORRECTED VERSION

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Award, Building2, Brain, Users, Briefcase, FileText } from 'lucide-react';
import statisticsService from '../services/admin/statistics.service';

const Statistics = () => {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [userStats, setUserStats] = useState(null);
  const [jobStats, setJobStats] = useState(null);
  const [applicationStats, setApplicationStats] = useState(null);

  useEffect(() => {
    fetchAllStats();
  }, []);

  const fetchAllStats = async () => {
    try {
      setLoading(true);
      
      console.log('📊 Fetching statistics...');
      
      const [overviewData, users, jobs, applications] = await Promise.all([
        statisticsService.getOverview(),
        statisticsService.getUserStats(),
        statisticsService.getJobStats(),
        statisticsService.getApplicationStats(),
      ]);

      console.log('📊 Overview data:', overviewData);
      console.log('📊 User stats:', users);
      console.log('📊 Job stats:', jobs);
      console.log('📊 Application stats:', applications);
      
      setOverview(overviewData);
      setUserStats(users);
      setJobStats(jobs);
      setApplicationStats(applications);
    } catch (error) {
      console.error('Error fetching statistics:', error);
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

  // Convert string counts to numbers for all chart data
  const usersByRoleData = (userStats?.usersByRole || []).map(item => ({
    role: item.role === 'candidat' ? 'Candidates' : 
          item.role === 'entreprise' ? 'Companies' : 
          item.role === 'administrateur' ? 'Admins' : item.role,
    count: Number(item.count)
  }));

  const jobsByStatusData = (jobStats?.jobsByStatus || []).map(item => ({
    status: item.status,
    count: Number(item.count)
  }));

  const jobsByIndustryData = (jobStats?.jobsByIndustry || []).map(item => ({
    industry: item.industry || 'Unknown',
    count: Number(item.count)
  }));

  const jobsByContractTypeData = (jobStats?.jobsByContractType || []).map(item => ({
    contractType: item.contractType || 'Unknown',
    count: Number(item.count)
  }));

  const jobsByCityData = (jobStats?.jobsByCity || []).map(item => ({
    city: item.city || 'Unknown',
    count: Number(item.count)
  }));

  const applicationsByStatusData = (applicationStats?.applicationsByStatus || []).map(item => ({
    status: item.status,
    count: Number(item.count)
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Advanced Analytics</h2>
        <p className="text-gray-600 mt-1">Deep insights into platform performance and trends</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-blue-600">{overview?.totalUsers || 0}</p>
            </div>
            <Users className="text-blue-500" size={32} />
          </div>
        </div>
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Companies</p>
              <p className="text-2xl font-bold text-green-600">{overview?.totalCompanies || 0}</p>
            </div>
            <Building2 className="text-green-500" size={32} />
          </div>
        </div>
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Jobs</p>
              <p className="text-2xl font-bold text-purple-600">{overview?.totalJobs || 0}</p>
            </div>
            <Briefcase className="text-purple-500" size={32} />
          </div>
        </div>
        <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Applications</p>
              <p className="text-2xl font-bold text-orange-600">{overview?.totalApplications || 0}</p>
            </div>
            <FileText className="text-orange-500" size={32} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Users by Role - Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Users by Role</h3>
          {usersByRoleData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie 
                  data={usersByRoleData} 
                  cx="50%" 
                  cy="50%" 
                  labelLine={false} 
                  label={entry => `${entry.role}: ${entry.count}`} 
                  outerRadius={100} 
                  dataKey="count" 
                  nameKey="role"
                >
                  {usersByRoleData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No user data available
            </div>
          )}
        </div>

        {/* Jobs by Status - Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Jobs by Status</h3>
          {jobsByStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={jobsByStatusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No job status data available
            </div>
          )}
        </div>

        {/* Jobs by Industry - Horizontal Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Jobs by Industry</h3>
          {jobsByIndustryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={jobsByIndustryData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="industry" width={100} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No industry data available
            </div>
          )}
        </div>

        {/* Applications by Status - Pie Chart */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Applications by Status</h3>
          {applicationsByStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie 
                  data={applicationsByStatusData} 
                  cx="50%" 
                  cy="50%" 
                  labelLine={false} 
                  label={entry => `${entry.status}: ${entry.count}`} 
                  outerRadius={100} 
                  dataKey="count" 
                  nameKey="status"
                >
                  {applicationsByStatusData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No application data available
            </div>
          )}
        </div>
      </div>

      {/* Trends Section */}
      {overview?.trends && (
        <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">30-Day Trends</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600">New Users</p>
              <p className="text-2xl font-bold text-blue-600">{overview.trends.newUsersLast30Days || 0}</p>
              <p className="text-xs text-green-600 mt-1">
                ↑ {overview.totalUsers > 0 ? Math.round((overview.trends.newUsersLast30Days / overview.totalUsers) * 100) : 0}% of total
              </p>
            </div>
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600">New Jobs</p>
              <p className="text-2xl font-bold text-green-600">{overview.trends.newJobsLast30Days || 0}</p>
            </div>
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600">New Applications</p>
              <p className="text-2xl font-bold text-purple-600">{overview.trends.newApplicationsLast30Days || 0}</p>
            </div>
          </div>
        </div>
      )}

      {/* Additional Charts - Jobs by Contract Type */}
      {jobsByContractTypeData.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Jobs by Contract Type</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={jobsByContractTypeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="contractType" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Jobs by City */}
      {jobsByCityData.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">Top Cities by Job Count</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={jobsByCityData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis type="category" dataKey="city" width={100} />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default Statistics;