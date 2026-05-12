// src/services/admin/notification.service.js
import api from '../../api/axiosConfig';
import { API_ENDPOINTS } from '../../api/endpoints';

class NotificationService {
  /**
   * Get all notifications
   * @param {boolean} unreadOnly - Get only unread
   * @returns {Promise<Array>} Notifications list
   */
  async getAllNotifications(unreadOnly = false) {
    try {
      const response = await api.get(API_ENDPOINTS.NOTIFICATION.GET_ALL, {
        params: { unreadOnly }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Mark notification as read
   * @param {number} id - Notification ID
   * @returns {Promise<Object>} Update result
   */
  async markAsRead(id) {
    try {
      const response = await api.patch(API_ENDPOINTS.NOTIFICATION.MARK_READ(id));
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Mark all notifications as read
   * @returns {Promise<Object>} Update result
   */
  async markAllAsRead() {
    try {
      const response = await api.patch(API_ENDPOINTS.NOTIFICATION.MARK_ALL_READ);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Delete notification
   * @param {number} id - Notification ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteNotification(id) {
    try {
      const response = await api.delete(API_ENDPOINTS.NOTIFICATION.DELETE(id));
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Send notification to users
   * @param {Object} notificationData - Notification data
   * @returns {Promise<Object>} Sent notification
   */
  async sendNotification(notificationData) {
    try {
      const response = await api.post('/notification/send', notificationData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  /**
   * Get unread count
   * @returns {Promise<number>} Unread count
   */
  async getUnreadCount() {
    try {
      const response = await api.get('/notification/unread/count');
      return response.data.count;
    } catch (error) {
      throw this.handleError(error);
    }
  }
  
  handleError(error) {
    if (error.response) {
      const message = error.response.data.message || 'An error occurred';
      return new Error(message);
    }
    return new Error(error.message || 'Network error');
  }
}

export default new NotificationService();