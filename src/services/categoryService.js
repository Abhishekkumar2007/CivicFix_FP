import { apiRequest } from './api'

export const categoryService = {
  getAll() { return apiRequest('/categories') },
  create(data) { return apiRequest('/categories', { method: 'POST', body: JSON.stringify(data) }) },
  update(id, changes) { return apiRequest(`/categories/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(changes) }) },
  remove(id) { return apiRequest(`/categories/${encodeURIComponent(id)}`, { method: 'DELETE' }) },
}
