import React, { useState } from 'react';
import { Flag, CheckCircle, XCircle, AlertTriangle, MessageCircle, ThumbsUp, ThumbsDown } from 'lucide-react';

const Moderation = () => {
  const [reports, setReports] = useState([
    { id: 1, type: 'Fake Job Offer', title: 'Too good to be true salary', company: 'Suspicious Corp', reported_by: 'User123', date: '2024-01-20', severity: 'High', status: 'Pending' },
    { id: 2, type: 'Inappropriate Profile', title: 'Offensive content', company: 'Bad Actor Inc', reported_by: 'User456', date: '2024-01-19', severity: 'High', status: 'Pending' },
    { id: 3, type: 'Fake Job Offer', title: 'Suspicious requirements', company: 'Questionable LLC', reported_by: 'User789', date: '2024-01-18', severity: 'Medium', status: 'Pending' },
    { id: 4, type: 'Inappropriate Profile', title: 'Misleading information', company: 'Fake Company', reported_by: 'User101', date: '2024-01-17', severity: 'Low', status: 'Resolved' },
  ]);

  const [filterType, setFilterType] = useState('All');
  const [filterSeverity, setFilterSeverity] = useState('All');

  const types = ['All', 'Fake Job Offer', 'Inappropriate Profile'];
  const severities = ['All', 'High', 'Medium', 'Low'];

  const filteredReports = reports.filter(report => {
    const typeMatch = filterType === 'All' || report.type === filterType;
    const severityMatch = filterSeverity === 'All' || report.severity === filterSeverity;
    return typeMatch && severityMatch;
  });

  const handleApprove = (id) => {
    setReports(reports.map(report => 
      report.id === id ? { ...report, status: 'Approved' } : report
    ));
    alert('Content approved and kept on platform');
  };

  const handleBan = (id) => {
    if (window.confirm('Are you sure you want to ban this user/company?')) {
      setReports(reports.map(report => 
        report.id === id ? { ...report, status: 'Banned' } : report
      ));
      alert('User/Company has been banned from the platform');
    }
  };

  const handleFlag = (id) => {
    setReports(reports.map(report => 
      report.id === id ? { ...report, status: 'Flagged' } : report
    ));
    alert('Content has been flagged for review');
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-orange-600 bg-orange-100';
      default: return 'text-yellow-600 bg-yellow-100';
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Approved': return 'text-green-600 bg-green-100';
      case 'Banned': return 'text-red-600 bg-red-100';
      case 'Flagged': return 'text-orange-600 bg-orange-100';
      case 'Resolved': return 'text-blue-600 bg-blue-100';
      default: return 'text-yellow-600 bg-yellow-100';
    }
  };

  const stats = {
    total: reports.length,
    pending: reports.filter(r => r.status === 'Pending').length,
    resolved: reports.filter(r => r.status === 'Resolved' || r.status === 'Approved' || r.status === 'Banned').length,
    highSeverity: reports.filter(r => r.severity === 'High' && r.status === 'Pending').length,
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Content Moderation</h2>
        <p className="text-gray-600 mt-1">Review and manage reported content</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4 bg-gradient-to-r from-red-50 to-orange-50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Reports</p>
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
            </div>
            <Flag className="text-red-500" size={24} />
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Review</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
            <AlertTriangle className="text-yellow-500" size={24} />
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Resolved</p>
              <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
            </div>
            <CheckCircle className="text-green-500" size={24} />
          </div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">High Severity</p>
              <p className="text-2xl font-bold text-red-600">{stats.highSeverity}</p>
            </div>
            <MessageCircle className="text-red-500" size={24} />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center">
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        >
          {types.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        <select
          value={filterSeverity}
          onChange={(e) => setFilterSeverity(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
        >
          {severities.map(severity => (
            <option key={severity} value={severity}>Severity: {severity}</option>
          ))}
        </select>
      </div>

      {/* Reports List */}
      <div className="space-y-4">
        {filteredReports.map(report => (
          <div key={report.id} className="card p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-3">
                  <span className={`px-2 py-1 text-xs rounded-full ${getSeverityColor(report.severity)}`}>
                    {report.severity} Severity
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(report.status)}`}>
                    {report.status}
                  </span>
                  <span className="text-xs text-gray-500">{report.date}</span>
                </div>
                
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{report.title}</h3>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Type:</strong> {report.type} | 
                  <strong> Company/User:</strong> {report.company} | 
                  <strong> Reported by:</strong> {report.reported_by}
                </p>
                
                {report.status === 'Pending' && (
                  <div className="flex space-x-3 mt-4">
                    <button
                      onClick={() => handleApprove(report.id)}
                      className="flex items-center space-x-2 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                    >
                      <ThumbsUp size={16} />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleBan(report.id)}
                      className="flex items-center space-x-2 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                    >
                      <ThumbsDown size={16} />
                      <span>Ban User/Company</span>
                    </button>
                    <button
                      onClick={() => handleFlag(report.id)}
                      className="flex items-center space-x-2 px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors"
                    >
                      <Flag size={16} />
                      <span>Flag Content</span>
                    </button>
                  </div>
                )}
              </div>
              
              <div className="text-right">
                <p className="text-xs text-gray-400">Report ID: #{report.id}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredReports.length === 0 && (
        <div className="text-center py-12">
          <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
          <p className="text-gray-500">No pending reports to moderate</p>
        </div>
      )}
    </div>
  );
};

export default Moderation;
