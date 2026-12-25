import { apiRequest } from './api'

const views = {
  getOverview: 'overview',
  getIssuesByCategory: 'category',
  getIssuesByStatus: 'status',
  getIssuesByPriority: 'priority',
  getIssuesByCity: 'city',
  getMonthlyTrend: 'monthly',
  getAuthorityPerformance: 'authority-performance',
}

export const analyticsService = Object.fromEntries(
  Object.entries(views).map(([method, view]) => [method, () => apiRequest(`/analytics/${view}`)]),
)
