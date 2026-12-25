import { apiRequest } from './api'

export const notificationService = {
  getNotifications() { return apiRequest('/notifications') },
  async create() { throw new Error('Notifications are created by report and status updates.') },
  async markAsRead(id) { return apiRequest(`/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }) },
  async markAllAsRead() { return apiRequest('/notifications/read', { method: 'POST' }) },
  remove(id) { return apiRequest(`/notifications/${encodeURIComponent(id)}`, { method: 'DELETE' }) },
}
