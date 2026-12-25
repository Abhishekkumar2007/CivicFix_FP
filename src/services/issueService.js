import { apiRequest } from './api'

export const issueService = {
  async getIssues(filters = {}) {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(filters)) if (value && key !== 'sortBy' && key !== 'dateFrom') params.set(key, value)
    let issues = await apiRequest(`/issues${params.size ? `?${params}` : ''}`)
    if (filters.dateFrom) issues = issues.filter((issue) => new Date(issue.reportedAt) >= new Date(filters.dateFrom))
    const order = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 }
    if (filters.sortBy === 'upvoted') issues.sort((a, b) => b.upvotes - a.upvotes)
    else if (filters.sortBy === 'priority') issues.sort((a, b) => order[b.priority] - order[a.priority])
    else if (filters.sortBy === 'oldest') issues.sort((a, b) => new Date(a.reportedAt) - new Date(b.reportedAt))
    else if (filters.sortBy === 'resolved') issues = issues.filter((issue) => issue.status === 'RESOLVED').sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    return issues
  },
  getIssueById(id) { return apiRequest(`/issues/${encodeURIComponent(id)}`).catch((error) => error.message === 'Issue not found.' ? null : Promise.reject(error)) },
  getIssuesByUser() { return apiRequest('/issues/mine') },
  createIssue(data) { return apiRequest('/issues', { method: 'POST', body: JSON.stringify(data) }) },
  updateIssue(id, updates) { return apiRequest(`/issues/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(updates) }) },
  async addHistoryEntry(issueId, entry) {
    const issue = await apiRequest(`/issues/${encodeURIComponent(issueId)}`)
    return apiRequest(`/issues/${encodeURIComponent(issueId)}`, { method: 'PATCH', body: JSON.stringify({ status: entry.status, note: entry.description }) })
  },
  deleteIssue(id) { return apiRequest(`/issues/${encodeURIComponent(id)}`, { method: 'DELETE' }) },
  async bulkUpdate(ids, updates) { return Promise.all(ids.map((id) => this.updateIssue(id, updates))) },
  async upvoteIssue(id) { return apiRequest(`/issues/${encodeURIComponent(id)}/upvote`, { method: 'POST' }) },
  async isUpvoted(id) { const issue = await this.getIssueById(id); return !!issue?.isUpvoted },
  async toggleFollow(id) { return apiRequest(`/issues/${encodeURIComponent(id)}/follow`, { method: 'POST' }) },
  async isFollowing(id) { const issue = await this.getIssueById(id); return !!issue?.isFollowing },
  addComment(issueId, { text }) { return apiRequest(`/issues/${encodeURIComponent(issueId)}/comments`, { method: 'POST', body: JSON.stringify({ text }) }) },
  getComments(issueId) { return apiRequest(`/issues/${encodeURIComponent(issueId)}/comments`) },
  deleteComment(commentId, issueId) { return apiRequest(`/issues/${encodeURIComponent(issueId)}/comments/${encodeURIComponent(commentId)}`, { method: 'DELETE' }) },
}
