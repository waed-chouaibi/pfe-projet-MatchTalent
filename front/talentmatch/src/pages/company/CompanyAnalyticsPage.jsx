// src/pages/company/CompanyAnalyticsPage.jsx - REFACTORED
import React, { useMemo } from 'react';
import { Briefcase, Users, Eye, TrendingUp, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAnalytics } from '../../hooks/useAnalytics';
import { StatCard } from '../../components/company/StatCard';
import { AnalyticsChart } from '../../components/company/AnalyticsChart';
import { LoadingState } from '../../components/company/LoadingState';

const CompanyAnalyticsPage = () => {
  const { stats, chartData, period, loading, changePeriod, refresh } = useAnalytics();

  const statCards = useMemo(() => [
    {
      title: 'Total Jobs Posted',
      value: stats.totalJobs,
      icon: <Briefcase className="w-5 h-5" />,
      color: 'blue',
      growth: stats.growthRates?.jobs,
      suffix: ''
    },
    {
      title: 'Total Applicants',
      value: stats.totalApplicants,
      icon: <Users className="w-5 h-5" />,
      color: 'green',
      growth: stats.growthRates?.applicants,
      suffix: ''
    },
    {
      title: 'Profile Views',
      value: stats.totalViews,
      icon: <Eye className="w-5 h-5" />,
      color: 'purple',
      growth: stats.growthRates?.views,
      suffix: ''
    },
    {
      title: 'Avg. AI Match Rate',
      value: stats.averageMatchRate,
      icon: <TrendingUp className="w-5 h-5" />,
      color: 'orange',
      growth: stats.growthRates?.matchRate,
      suffix: '%'
    }
  ], [stats]);

  if (loading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500 mt-1">Track your hiring performance and insights</p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            refresh();
            toast.success('Analytics refreshed');
          }}
          className="border-gray-200"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, idx) => (
          <StatCard key={idx} {...card} />
        ))}
      </div>

      {/* Charts */}
      <AnalyticsChart
        data={chartData}
        period={period}
        onPeriodChange={changePeriod}
        title="Performance Overview"
      />

      {/* Additional Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-2xl p-6 border border-primary/20">
          <h3 className="font-semibold text-gray-900 mb-2">AI Match Insights</h3>
          <p className="text-sm text-gray-600 mb-4">
            Your average AI match score is <strong className="text-primary">{stats.averageMatchRate}%</strong>
            {stats.averageMatchRate >= 70 
              ? " - Excellent! Your job descriptions are well-aligned with candidate profiles."
              : stats.averageMatchRate >= 50
              ? " - Good. Consider optimizing your job descriptions for better matches."
              : " - Needs improvement. Review your job requirements and candidate targeting."}
          </p>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-primary to-primary/70 h-2 rounded-full transition-all duration-500"
              style={{ width: `${stats.averageMatchRate}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-2">Quick Tips</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Post jobs consistently to increase visibility
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Respond to applicants within 48 hours for better engagement
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Use AI-powered job descriptions to attract better matches
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary">•</span>
              Review candidate analytics to refine your hiring strategy
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CompanyAnalyticsPage;