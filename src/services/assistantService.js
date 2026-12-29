import { apiRequest } from './api'

export const assistantService = {
  chat(messages) {
    return apiRequest('/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ messages }),
    })
  },
  draftIssue(details) {
    return apiRequest('/assistant/issue-draft', {
      method: 'POST',
      body: JSON.stringify(details),
    })
  },
}
