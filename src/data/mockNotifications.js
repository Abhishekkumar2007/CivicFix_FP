import { mockIssues } from './mockIssues'

export function generateMockNotifications(userId = 'user-citizen-demo') {
  const relevant = mockIssues.slice(0, 10)
  return relevant.map((issue, i) => {
    const templates = [
      `Your report ${issue.id} has been assigned to the concerned department.`,
      `Your issue ${issue.id} is now in progress.`,
      `Good news! Your issue ${issue.id} has been resolved.`,
      `Your report ${issue.id} received ${issue.upvotes} new upvotes.`,
      `Your report ${issue.id} has been verified by our moderation team.`,
    ]
    return {
      id: `notif-${i + 1}`,
      userId,
      title: templates[i % templates.length],
      issueId: issue.id,
      read: i > 4,
      createdAt: new Date(Date.now() - i * 6 * 3600000).toISOString(),
    }
  })
}

export const mockNotifications = generateMockNotifications()
