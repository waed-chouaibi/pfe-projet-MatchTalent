import api from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../api/endpoints';

class DashboardService {
  async getStats() {
    const response = await api.get(API_ENDPOINTS.DASHBOARD.STATS);
    return response.data;
  }

  async getUserGrowth(period = 'month') {
    const response = await api.get(API_ENDPOINTS.DASHBOARD.USER_GROWTH, { params: { period } });
    return response.data;
  }
}

export default new DashboardService();