// src/hooks/useCompanyData.js
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import api from '../services/api';

export const useCompanyData = () => {
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCandidates = async () => {
    try {
      const response = await api.GetCompanyCandidates();
      return response.data?.data || response.data || [];
    } catch (err) {
      console.error('Error fetching candidates:', err);
      return [];
    }
  };

  const fetchJobs = async () => {
    try {
      const response = await api.GetCompanyJobs();
      return response.data?.data || response.data || [];
    } catch (err) {
      console.error('Error fetching jobs:', err);
      return [];
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [candidatesData, jobsData] = await Promise.all([
        fetchCandidates(),
        fetchJobs()
      ]);
      setCandidates(candidatesData);
      setJobs(jobsData);
      setLoading(false);
    };
    loadData();
  }, []);

  return { candidates, jobs, loading };
};