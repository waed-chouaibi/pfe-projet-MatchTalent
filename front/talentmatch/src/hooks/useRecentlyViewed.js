import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import api from '../services/api';

const useRecentlyViewed = () => {
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadRecentlyViewed = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const candidatId = localStorage.getItem('candidatId');
      if (candidatId) {
        const response = await api.GetCandidatRecentlyViewed(candidatId);
        if (response.data && response.data.data) {
          setRecentlyViewed(response.data.data);
          // Backup to localStorage
          localStorage.setItem('recentlyViewed', JSON.stringify(response.data.data));
        }
      } else {
        // Fallback to localStorage
        const localData = localStorage.getItem('recentlyViewed');
        if (localData) {
          setRecentlyViewed(JSON.parse(localData));
        }
      }
    } catch (err) {
      console.error('Error loading recently viewed:', err);
      // Fallback to localStorage
      const localData = localStorage.getItem('recentlyViewed');
      if (localData) {
        setRecentlyViewed(JSON.parse(localData));
      }
      setError('Using locally stored data');
    } finally {
      setLoading(false);
    }
  }, []);

  const addToRecentlyViewed = useCallback(async (job) => {
    if (!job || !job.id) return;

    const jobData = {
      jobId: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      type: job.type,
      salary: job.salary,
      logo: job.logo || (job.company ? job.company.charAt(0) : 'J'),
      viewedAt: new Date().toISOString()
    };

    try {
      const candidatId = localStorage.getItem('candidatId');
      if (candidatId) {
        await api.AddToRecentlyViewed(jobData);
      }
      
      // Also update localStorage
      const existing = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
      const filtered = existing.filter(item => item.id !== job.id && item.jobId !== job.id);
      const updated = [{ ...job, viewedAt: new Date().toISOString() }, ...filtered].slice(0, 20);
      localStorage.setItem('recentlyViewed', JSON.stringify(updated));
      setRecentlyViewed(updated);
      
    } catch (err) {
      console.error('Error adding to recently viewed:', err);
      // Fallback to localStorage only
      const existing = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
      const filtered = existing.filter(item => item.id !== job.id && item.jobId !== job.id);
      const updated = [{ ...job, viewedAt: new Date().toISOString() }, ...filtered].slice(0, 20);
      localStorage.setItem('recentlyViewed', JSON.stringify(updated));
      setRecentlyViewed(updated);
    }
  }, []);

  const removeFromRecentlyViewed = useCallback(async (jobId) => {
    try {
      const candidatId = localStorage.getItem('candidatId');
      if (candidatId) {
        await api.RemoveFromRecentlyViewed(jobId);
      }
      
      // Update state and localStorage
      setRecentlyViewed(prev => {
        const updated = prev.filter(item => item.jobId !== jobId && item.id !== jobId);
        localStorage.setItem('recentlyViewed', JSON.stringify(updated));
        return updated;
      });
      toast.success('Removed from recently viewed');
      
    } catch (err) {
      console.error('Error removing from recently viewed:', err);
      // Fallback to localStorage
      setRecentlyViewed(prev => {
        const updated = prev.filter(item => item.jobId !== jobId && item.id !== jobId);
        localStorage.setItem('recentlyViewed', JSON.stringify(updated));
        return updated;
      });
      toast.success('Removed from recently viewed');
    }
  }, []);

  const clearAllRecentlyViewed = useCallback(async () => {
    try {
      const candidatId = localStorage.getItem('candidatId');
      if (candidatId) {
        await api.ClearAllRecentlyViewed();
      }
      
      setRecentlyViewed([]);
      localStorage.removeItem('recentlyViewed');
      toast.success('Cleared all recently viewed jobs');
      
    } catch (err) {
      console.error('Error clearing recently viewed:', err);
      // Fallback to localStorage
      setRecentlyViewed([]);
      localStorage.removeItem('recentlyViewed');
      toast.success('Cleared all recently viewed jobs');
    }
  }, []);

  useEffect(() => {
    loadRecentlyViewed();
  }, [loadRecentlyViewed]);

  return {
    recentlyViewed,
    loading,
    error,
    addToRecentlyViewed,
    removeFromRecentlyViewed,
    clearAllRecentlyViewed,
    refresh: loadRecentlyViewed
  };
};

export default useRecentlyViewed;