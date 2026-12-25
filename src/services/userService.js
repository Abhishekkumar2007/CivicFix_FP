import { apiRequest } from './api'

export const userService = {
  getUsers() { return apiRequest('/users') },
  getUserById(id) { return apiRequest(`/users/${encodeURIComponent(id)}`).catch((error) => error.message === 'User not found.' ? null : Promise.reject(error)) },
  updateUser(id, updates) { return apiRequest(`/users/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(updates) }) },
  async getAuthorities() { return (await apiRequest('/users')).filter((user) => user.role === 'AUTHORITY') },
}
