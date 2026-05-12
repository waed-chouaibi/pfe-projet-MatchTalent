// src/hooks/useAnalytics.js
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import api from '../services/api';

export const useAnalytics = () => {
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalApplicants: 0,
    totalViews: 0,
    averageMatchRate: 0,
    growthRates: {
      jobs: 0,
      applicants: 0,
      views: 0,
      matchRate: 0
    }
  });
  const [chartData, setChartData] = useState([]);
  const [period, setPeriod] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    try {
      const response = await api.GetCompanyStats();
      const data = response.data?.data || response.data || {};
      setStats({
        totalJobs: data.totalJobs || 0,
        totalApplicants: data.totalApplicants || 0,
        totalViews: data.totalViews || 0,
        averageMatchRate: data.averageMatchRate || 0,
        growthRates: data.growthRates || {
          jobs: 0,
          applicants: 0,
          views: 0,
          matchRate: 0
        }
      });
    } catch (err) {
      setError(err.message);
      toast.error('Failed to load statistics');
    }
  }, []);

  const fetchChartData = useCallback(async (selectedPeriod) => {
    try {
      const response = await api.GetCompanyChartData(selectedPeriod);
      const data = response.data?.data || response.data || [];
      setChartData(data);
    } catch (err) {
      console.error('Error fetching chart data:', err);
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchStats(), fetchChartData(period)]);
    setLoading(false);
  }, [fetchStats, fetchChartData, period]);

  const changePeriod = useCallback((newPeriod) => {
    setPeriod(newPeriod);
    fetchChartData(newPeriod);
  }, [fetchChartData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return {
    stats,
    chartData,
    period,
    loading,
    error,
    changePeriod,
    refresh: loadData
  };
};