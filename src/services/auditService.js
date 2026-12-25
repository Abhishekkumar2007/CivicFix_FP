import { apiRequest } from './api'

export const auditService = {
  getLogs() { return apiRequest('/audit') },
}
