// src/hooks/useInterviews.js
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import api from '../services/api';

export const useInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [filteredInterviews, setFilteredInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all',
    sortBy: 'date',
    sortOrder: 'asc'
  });

  const fetchInterviews = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.GetCompanyInterviews();
      const data = response.data?.data || response.data || [];
      setInterviews(data);
      applyFilters(data, filters);
    } catch (err) {
      setError(err.message);
      toast.error('Failed to load interviews');
    } finally {
      setLoading(false);
    }
  }, []);

  const applyFilters = useCallback((data, currentFilters) => {
    let filtered = [...data];

    // Status filter
    if (currentFilters.status !== 'all') {
      filtered = filtered.filter(i => i.status === currentFilters.status);
    }

    // Sorting
    filtered.sort((a, b) => {
      let aVal, bVal;
      switch (currentFilters.sortBy) {
        case 'date':
          aVal = new Date(a.date);
          bVal = new Date(b.date);
          break;
        case 'candidate':
          aVal = a.candidateName;
          bVal = b.candidateName;
          break;
        default:
          aVal = new Date(a.date);
          bVal = new Date(b.date);
      }
      if (currentFilters.sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      }
      return aVal < bVal ? 1 : -1;
    });

    setFilteredInterviews(filtered);
  }, []);

  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => {
      const updated = { ...prev, ...newFilters };
      applyFilters(interviews, updated);
      return updated;
    });
  }, [interviews, applyFilters]);

  const createInterview = useCallback(async (data) => {
    try {
      const response = await api.CreateInterview(data);
      if (response.data?.success) {
        toast.success('Interview scheduled successfully!');
        await fetchInterviews();
        return true;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule interview');
      return false;
    }
  }, [fetchInterviews]);

  const updateInterviewStatus = useCallback(async (id, status) => {
    try {
      await api.UpdateInterviewStatus(id, status);
      toast.success(`Interview ${status} successfully`);
      await fetchInterviews();
      return true;
    } catch (err) {
      toast.error('Failed to update interview status');
      return false;
    }
  }, [fetchInterviews]);

  const rescheduleInterview = useCallback(async (id, date, time) => {
    try {
      await api.RescheduleInterview(id, date, time);
      toast.success('Interview rescheduled successfully');
      await fetchInterviews();
      return true;
    } catch (err) {
      toast.error('Failed to reschedule interview');
      return false;
    }
  }, [fetchInterviews]);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  return {
    interviews: filteredInterviews,
    allInterviews: interviews,
    loading,
    error,
    filters,
    updateFilters,
    createInterview,
    updateInterviewStatus,
    rescheduleInterview,
    refetch: fetchInterviews
  };
};