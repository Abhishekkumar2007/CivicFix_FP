import { getStoredData } from '../utils/storage'
import { STORAGE_KEYS, CATEGORIES } from '../constants'

const delay = (ms = 250) => new Promise((res) => setTimeout(res, ms))

function monthLabel(d) { return new Date(d).toLocaleDateString('en-IN', { month: 'short' }) }

export const analyticsService = {
  async getOverview() {
    await delay()
    const issues = getStoredData(STORAGE_KEYS.ISSUES, [])
    const total = issues.length
    const resolved = issues.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status)).length
    const open = issues.filter((i) => !['RESOLVED', 'CLOSED', 'REJECTED'].includes(i.status)).length
    const critical = issues.filter((i) => i.priority === 'CRITICAL' && !['RESOLVED', 'CLOSED'].includes(i.status)).length
    const resolutionRate = total ? Math.round((resolved / total) * 100) : 0

    const resolvedWithTime = issues.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status))
    const avgResolutionDays = resolvedWithTime.length
      ? Math.round(resolvedWithTime.reduce((sum, i) => sum + (new Date(i.updatedAt) - new Date(i.reportedAt)) / 86400000, 0) / resolvedWithTime.length)
      : 0

    return { total, resolved, open, critical, resolutionRate, avgResolutionDays }
  },

  async getIssuesByCategory() {
    await delay()
    const issues = getStoredData(STORAGE_KEYS.ISSUES, [])
    return CATEGORIES.map((c) => ({
      name: c.name,
      value: issues.filter((i) => i.category === c.id).length,
    })).filter((c) => c.value > 0)
  },

  async getIssuesByStatus() {
    await delay()
    const issues = getStoredData(STORAGE_KEYS.ISSUES, [])
    const statuses = ['PENDING', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REOPENED', 'REJECTED', 'CLOSED']
    return statuses.map((s) => ({ name: s.replace('_', ' '), value: issues.filter((i) => i.status === s).length })).filter((s) => s.value > 0)
  },

  async getIssuesByPriority() {
    await delay()
    const issues = getStoredData(STORAGE_KEYS.ISSUES, [])
    return ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((p) => ({ name: p, value: issues.filter((i) => i.priority === p).length }))
  },

  async getIssuesByCity() {
    await delay()
    const issues = getStoredData(STORAGE_KEYS.ISSUES, [])
    const cities = [...new Set(issues.map((i) => i.city))]
    return cities.map((c) => ({ name: c, value: issues.filter((i) => i.city === c).length })).sort((a, b) => b.value - a.value)
  },

  async getMonthlyTrend() {
    await delay()
    const issues = getStoredData(STORAGE_KEYS.ISSUES, [])
    const months = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date()
      d.setMonth(d.getMonth() - i)
      months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: monthLabel(d) })
    }
    return months.map(({ key, label }) => {
      const [y, m] = key.split('-').map(Number)
      const reported = issues.filter((i) => { const d = new Date(i.reportedAt); return d.getFullYear() === y && d.getMonth() === m }).length
      const resolved = issues.filter((i) => { if (!['RESOLVED', 'CLOSED'].includes(i.status)) return false; const d = new Date(i.updatedAt); return d.getFullYear() === y && d.getMonth() === m }).length
      return { month: label, reported, resolved }
    })
  },

  async getAuthorityPerformance() {
    await delay()
    const issues = getStoredData(STORAGE_KEYS.ISSUES, [])
    const users = getStoredData(STORAGE_KEYS.USERS, [])
    const authorities = users.filter((u) => u.role === 'AUTHORITY')
    return authorities.map((a) => {
      const assigned = issues.filter((i) => i.assignedAuthority === a.id)
      const completed = assigned.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status)).length
      const pending = assigned.length - completed
      const rate = assigned.length ? Math.round((completed / assigned.length) * 100) : 0
      return { id: a.id, name: a.name, department: a.department, assigned: assigned.length, completed, pending, resolutionRate: rate }
    })
  },
}
