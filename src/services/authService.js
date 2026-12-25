import { apiRequest } from './api'

export const authService = {
  async login(email, password) {
    const result = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
    return result.user
  },
  async register({ name, email, password, city }) {
    const result = await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, city }) })
    return result.user
  },
  async logout() {
    await apiRequest('/auth/logout', { method: 'POST' })
    return true
  },
  async getCurrentUser() {
    const result = await apiRequest('/auth/me')
    return result.user
  },
  async updateCurrentUser(updates) {
    const result = await apiRequest('/auth/profile', { method: 'PATCH', body: JSON.stringify(updates) })
    return result.user
  },
}
