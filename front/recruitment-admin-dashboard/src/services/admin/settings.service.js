import api from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../api/endpoints';

class SettingsService {
  async get() {
    const response = await api.get(API_ENDPOINTS.SETTINGS.GET);
    return response.data;
  }

  async update(settings) {
    const response = await api.put(API_ENDPOINTS.SETTINGS.UPDATE, settings);
    return response.data;
  }

  async getAI() {
    const response = await api.get(API_ENDPOINTS.SETTINGS.GET_AI);
    return response.data;
  }

  async updateAI(aiSettings) {
    const response = await api.put(API_ENDPOINTS.SETTINGS.UPDATE_AI, aiSettings);
    return response.data;
  }
}

export default new SettingsService();