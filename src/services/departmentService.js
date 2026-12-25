import { apiRequest } from './api'

export const departmentService = {
  getAll() { return apiRequest('/departments') },
  create(data) { return apiRequest('/departments', { method: 'POST', body: JSON.stringify(data) }) },
  update(id, changes) { return apiRequest(`/departments/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(changes) }) },
  remove(id) { return apiRequest(`/departments/${encodeURIComponent(id)}`, { method: 'DELETE' }) },
}
