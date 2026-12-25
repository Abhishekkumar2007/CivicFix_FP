import { apiRequest } from './api'

export const settingsService = {
  get() { return apiRequest('/settings') },
  update(changes) { return apiRequest('/settings', { method: 'PATCH', body: JSON.stringify(changes) }) },
}
