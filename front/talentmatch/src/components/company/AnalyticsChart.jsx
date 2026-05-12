// src/components/company/AnalyticsChart.jsx
import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/select';

const formatPeriodLabel = (period, value) => {
  if (period === '12m' || period === '90d') {
    // Format as month name (e.g., "Jan 2024")
    const date = new Date(value);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }
  // Format as short date (e.g., "Jan 15")
  const date = new Date(value);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const AnalyticsChart = ({ data, period, onPeriodChange, title = "Analytics Overview" }) => {
  const periodOptions = [
    { value: '7d', label: 'Last 7 Days' },
    { value: '30d', label: 'Last 30 Days' },
    { value: '90d', label: 'Last 90 Days' },
    { value: '12m', label: 'Last 12 Months' }
  ];

  const maxValue = useMemo(() => {
    if (!data.length) return 100;
    return Math.max(
      ...data.flatMap(d => [d.jobs, d.applicants, d.views, d.matchScore])
    );
  }, [data]);

  const getBarHeight = (value) => {
    return maxValue > 0 ? (value / maxValue) * 100 : 0;
  };

  const datasets = [
    { key: 'jobs', label: 'Jobs Posted', color: '#3B82F6', bgColor: 'bg-blue-500' },
    { key: 'applicants', label: 'Applicants', color: '#10B981', bgColor: 'bg-green-500' },
    { key: 'views', label: 'Profile Views', color: '#8B5CF6', bgColor: 'bg-purple-500' },
    { key: 'matchScore', label: 'Match Score (%)', color: '#F59E0B', bgColor: 'bg-orange-500' }
  ];

  return (
    <Card className="border border-gray-100 shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold text-gray-900">{title}</CardTitle>
        <select
          value={period}
          onChange={(e) => onPeriodChange(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          {periodOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-gray-500">
            No data available
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[600px]">
              {/* Legend */}
              <div className="flex flex-wrap gap-4 mb-6 pb-2 border-b border-gray-100">
                {datasets.map(ds => (
                  <div key={ds.key} className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${ds.bgColor}`} />
                    <span className="text-xs text-gray-600">{ds.label}</span>
                  </div>
                ))}
              </div>

              {/* Chart Bars */}
              <div className="flex items-end justify-between gap-2 h-64">
                {data.map((item, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full space-y-1">
                      {datasets.map(ds => {
                        const value = item[ds.key];
                        const barHeight = getBarHeight(value);
                        return (
                          <div
                            key={ds.key}
                            className={`${ds.bgColor} rounded-t transition-all duration-300 hover:opacity-80`}
                            style={{ height: `${Math.max(barHeight * 0.6, 4)}px` }}
                            title={`${ds.label}: ${value}`}
                          >
                            <div className="text-center text-[10px] text-white font-medium opacity-0 hover:opacity-100 transition-opacity">
                              {value}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="text-[10px] text-gray-500 rotate-45 origin-top-left">
                      {formatPeriodLabel(period, item.period)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};