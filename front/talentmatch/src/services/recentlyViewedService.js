import axiosContext from "./axiosContext";

// Recently Viewed API endpoints
const GetRecentlyViewed = () => axiosContext.get('/candidat/recently-viewed');

const AddToRecentlyViewed = (jobData) => axiosContext.post('/candidat/recently-viewed', jobData);

const RemoveFromRecentlyViewed = (jobId) => axiosContext.delete(`/candidat/recently-viewed/${jobId}`);

const ClearAllRecentlyViewed = () => axiosContext.delete('/candidat/recently-viewed/all');

// LocalStorage fallback functions
const getFromLocalStorage = () => {
  const viewed = localStorage.getItem("recentlyViewed");
  return viewed ? JSON.parse(viewed) : [];
};

const saveToLocalStorage = (jobs) => {
  localStorage.setItem("recentlyViewed", JSON.stringify(jobs.slice(0, 20))); // Keep last 20
};

const addToLocalStorage = (job) => {
  const existing = getFromLocalStorage();
  const filtered = existing.filter(item => item.id !== job.id && item.jobId !== job.id);
  const updated = [{ ...job, viewedAt: new Date().toISOString() }, ...filtered].slice(0, 20);
  saveToLocalStorage(updated);
  return updated;
};

const removeFromLocalStorage = (jobId) => {
  const existing = getFromLocalStorage();
  const updated = existing.filter(item => item.id !== jobId && item.jobId !== jobId);
  saveToLocalStorage(updated);
  return updated;
};

const clearLocalStorage = () => {
  localStorage.removeItem("recentlyViewed");
};

export default {
  // API methods
  GetRecentlyViewed,
  AddToRecentlyViewed,
  RemoveFromRecentlyViewed,
  ClearAllRecentlyViewed,
  
  // LocalStorage methods
  getFromLocalStorage,
  addToLocalStorage,
  removeFromLocalStorage,
  clearLocalStorage,
};