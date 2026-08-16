import { getStoredData, setStoredData } from '../utils/storage'
import { STORAGE_KEYS, ISSUE_STATUS, IMPACT_POINTS } from '../constants'
import { generateId, generateReportId, calculatePriority } from '../utils/helpers'
import { logAction } from './auditService'
import { notificationService } from './notificationService'

const delay = (ms = 300) => new Promise((res) => setTimeout(res, ms))

function readIssues() { return getStoredData(STORAGE_KEYS.ISSUES, []) }
function writeIssues(issues) { setStoredData(STORAGE_KEYS.ISSUES, issues) }

function bumpImpact(userId, points) {
  const users = getStoredData(STORAGE_KEYS.USERS, [])
  const idx = users.findIndex((u) => u.id === userId)
  if (idx === -1) return
  users[idx] = { ...users[idx], impactScore: (users[idx].impactScore || 0) + points }
  setStoredData(STORAGE_KEYS.USERS, users)
  const current = getStoredData(STORAGE_KEYS.CURRENT_USER, null)
  if (current && current.id === userId) {
    setStoredData(STORAGE_KEYS.CURRENT_USER, { ...current, impactScore: (current.impactScore || 0) + points })
  }
}

export const issueService = {
  async getIssues(filters = {}) {
    await delay()
    let issues = readIssues()
    const { category, status, priority, city, search, sortBy, dateFrom } = filters

    if (category) issues = issues.filter((i) => i.category === category)
    if (status) issues = issues.filter((i) => i.status === status)
    if (priority) issues = issues.filter((i) => i.priority === priority)
    if (city) issues = issues.filter((i) => i.city === city)
    if (dateFrom) issues = issues.filter((i) => new Date(i.reportedAt) >= new Date(dateFrom))
    if (search) {
      const q = search.toLowerCase()
      issues = issues.filter((i) =>
        i.title.toLowerCase().includes(q) ||
        i.id.toLowerCase().includes(q) ||
        i.city.toLowerCase().includes(q) ||
        i.address.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
      )
    }

    switch (sortBy) {
      case 'upvoted': issues = [...issues].sort((a, b) => b.upvotes - a.upvotes); break
      case 'priority': {
        const order = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 }
        issues = [...issues].sort((a, b) => order[b.priority] - order[a.priority]); break
      }
      case 'resolved': issues = [...issues].filter((i) => i.status === 'RESOLVED').sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)); break
      case 'oldest': issues = [...issues].sort((a, b) => new Date(a.reportedAt) - new Date(b.reportedAt)); break
      default: issues = [...issues].sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt))
    }
    return issues
  },

  async getIssueById(id) {
    await delay(200)
    const issue = readIssues().find((i) => i.id === id)
    return issue || null
  },

  async getIssuesByUser(userId) {
    await delay()
    return readIssues().filter((i) => i.reportedBy === userId).sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt))
  },

  async createIssue(data, user) {
    await delay(500)
    const issues = readIssues()
    const id = generateReportId(issues.length)
    const now = new Date().toISOString()
    const priority = calculatePriority({ severity: data.severity, upvotes: 0, createdAt: now, category: data.category })
    const newIssue = {
      id,
      title: data.title,
      description: data.description,
      category: data.category,
      severity: data.severity,
      priority,
      status: ISSUE_STATUS.PENDING,
      images: data.images && data.images.length ? data.images : ['https://images.unsplash.com/photo-1573164574230-db1d5e960238?w=800&q=80'],
      latitude: data.latitude,
      longitude: data.longitude,
      address: data.address,
      city: data.city,
      state: data.state,
      reportedBy: user.id,
      reportedByName: user.name,
      reportedAt: now,
      updatedAt: now,
      upvotes: 0,
      commentCount: 0,
      followers: 1,
      assignedAuthority: null,
      department: null,
      history: [{ status: ISSUE_STATUS.PENDING, date: now, description: 'Report submitted and awaiting verification.' }],
    }
    writeIssues([newIssue, ...issues])
    bumpImpact(user.id, IMPACT_POINTS.REPORT)
    logAction('ISSUE_CREATED', user.name, id)
    await notificationService.create({
      userId: user.id,
      title: `Your report ${id} has been submitted successfully.`,
      issueId: id,
    })
    return newIssue
  },

  async updateIssue(id, updates, actorName = 'System') {
    await delay()
    const issues = readIssues()
    const idx = issues.findIndex((i) => i.id === id)
    if (idx === -1) throw new Error('Issue not found')
    const prevStatus = issues[idx].status
    const updated = { ...issues[idx], ...updates, updatedAt: new Date().toISOString() }
    issues[idx] = updated
    writeIssues(issues)
    logAction('ISSUE_UPDATED', actorName, id)

    if (updates.status && updates.status !== prevStatus) {
      logAction('STATUS_CHANGED', actorName, `${id}: ${prevStatus} → ${updates.status}`)
      const statusMessages = {
        VERIFIED: `Your report ${id} has been verified by our team.`,
        ASSIGNED: `Issue ${id} has been assigned to the concerned department.`,
        IN_PROGRESS: `Your issue ${id} is now in progress.`,
        RESOLVED: `Good news! Your issue ${id} has been resolved.`,
        REOPENED: `Issue ${id} has been reopened.`,
        REJECTED: `Your report ${id} was rejected. See details for reason.`,
        CLOSED: `Issue ${id} has been closed.`,
      }
      if (statusMessages[updates.status]) {
        await notificationService.create({ userId: updated.reportedBy, title: statusMessages[updates.status], issueId: id })
      }
      if (updates.status === ISSUE_STATUS.RESOLVED) {
        bumpImpact(updated.reportedBy, IMPACT_POINTS.RESOLVED)
      }
    }
    return updated
  },

  async addHistoryEntry(id, entry) {
    const issues = readIssues()
    const idx = issues.findIndex((i) => i.id === id)
    if (idx === -1) return null
    issues[idx].history = [...(issues[idx].history || []), entry]
    writeIssues(issues)
    return issues[idx]
  },

  async deleteIssue(id, actorName = 'Admin') {
    await delay()
    const issues = readIssues().filter((i) => i.id !== id)
    writeIssues(issues)
    logAction('ISSUE_DELETED', actorName, id)
    return true
  },

  async upvoteIssue(id, userId) {
    await delay(150)
    const upvotes = getStoredData(STORAGE_KEYS.UPVOTES, {})
    const userUpvotes = new Set(upvotes[userId] || [])
    const issues = readIssues()
    const idx = issues.findIndex((i) => i.id === id)
    if (idx === -1) throw new Error('Issue not found')

    let action
    if (userUpvotes.has(id)) {
      userUpvotes.delete(id)
      issues[idx].upvotes = Math.max(0, issues[idx].upvotes - 1)
      action = 'removed'
    } else {
      userUpvotes.add(id)
      issues[idx].upvotes += 1
      bumpImpact(userId, IMPACT_POINTS.UPVOTE)
      action = 'added'
    }
    issues[idx].priority = calculatePriority({ severity: issues[idx].severity, upvotes: issues[idx].upvotes, createdAt: issues[idx].reportedAt, category: issues[idx].category })
    upvotes[userId] = Array.from(userUpvotes)
    setStoredData(STORAGE_KEYS.UPVOTES, upvotes)
    writeIssues(issues)
    return { issue: issues[idx], action }
  },

  async isUpvoted(id, userId) {
    const upvotes = getStoredData(STORAGE_KEYS.UPVOTES, {})
    return (upvotes[userId] || []).includes(id)
  },

  async toggleFollow(id, userId) {
    await delay(150)
    const follows = getStoredData(STORAGE_KEYS.FOLLOWS, {})
    const userFollows = new Set(follows[userId] || [])
    const issues = readIssues()
    const idx = issues.findIndex((i) => i.id === id)
    if (idx === -1) throw new Error('Issue not found')
    let action
    if (userFollows.has(id)) {
      userFollows.delete(id)
      issues[idx].followers = Math.max(0, issues[idx].followers - 1)
      action = 'unfollowed'
    } else {
      userFollows.add(id)
      issues[idx].followers += 1
      action = 'followed'
    }
    follows[userId] = Array.from(userFollows)
    setStoredData(STORAGE_KEYS.FOLLOWS, follows)
    writeIssues(issues)
    return { issue: issues[idx], action }
  },

  async isFollowing(id, userId) {
    const follows = getStoredData(STORAGE_KEYS.FOLLOWS, {})
    return (follows[userId] || []).includes(id)
  },

  async addComment(id, { userId, text }) {
    await delay(250)
    const comments = getStoredData(STORAGE_KEYS.COMMENTS, [])
    const comment = { id: generateId('cmt'), issueId: id, authorId: userId, text, createdAt: new Date().toISOString() }
    setStoredData(STORAGE_KEYS.COMMENTS, [...comments, comment])
    const issues = readIssues()
    const idx = issues.findIndex((i) => i.id === id)
    if (idx !== -1) {
      issues[idx].commentCount = (issues[idx].commentCount || 0) + 1
      writeIssues(issues)
    }
    bumpImpact(userId, IMPACT_POINTS.COMMENT)
    return comment
  },

  async getComments(id) {
    await delay(150)
    return getStoredData(STORAGE_KEYS.COMMENTS, []).filter((c) => c.issueId === id).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  },

  async deleteComment(commentId, id) {
    await delay(150)
    const comments = getStoredData(STORAGE_KEYS.COMMENTS, []).filter((c) => c.id !== commentId)
    setStoredData(STORAGE_KEYS.COMMENTS, comments)
    const issues = readIssues()
    const idx = issues.findIndex((i) => i.id === id)
    if (idx !== -1) {
      issues[idx].commentCount = Math.max(0, (issues[idx].commentCount || 1) - 1)
      writeIssues(issues)
    }
    return true
  },

  async bulkUpdate(ids, updates, actorName = 'Admin') {
    await delay(400)
    const issues = readIssues()
    const updatedList = issues.map((i) => (ids.includes(i.id) ? { ...i, ...updates, updatedAt: new Date().toISOString() } : i))
    writeIssues(updatedList)
    logAction('BULK_UPDATE', actorName, `${ids.length} issues`)
    return updatedList.filter((i) => ids.includes(i.id))
  },
}
