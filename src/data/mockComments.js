import { mockIssues } from './mockIssues'

const sampleTexts = [
  'This has been a problem for weeks now, glad it finally got reported.',
  'I drive past this every day, it really needs urgent attention.',
  'Thank you for reporting this — I have upvoted it as well.',
  'The department response has been quite slow on this one.',
  'Good to see this marked as in progress, hoping for a quick fix.',
  'This caused a minor accident near my house last week.',
  'Can confirm this is still an issue as of yesterday.',
  'Great to see CivicFix actually getting results in our area.',
  'Please prioritize this, it is right next to a school.',
  'Reported something similar last month, it got fixed within 10 days.',
]

const citizenIds = Array.from({ length: 12 }, (_, i) => `user-citizen-${i + 1}`)

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

export function generateMockComments() {
  const comments = []
  mockIssues.slice(0, 30).forEach((issue) => {
    const count = Math.min(issue.commentCount, 4)
    for (let i = 0; i < count; i++) {
      comments.push({
        id: `cmt-${issue.id}-${i}`,
        issueId: issue.id,
        authorId: pick(citizenIds),
        text: pick(sampleTexts),
        createdAt: new Date(new Date(issue.reportedAt).getTime() + (i + 1) * 43200000).toISOString(),
      })
    }
  })
  return comments
}

export const mockComments = generateMockComments()
