import { apiRequest } from './api'

export const assistantService = {
  draftIssue(details) {
    return apiRequest('/assistant/issue-draft', {
      method: 'POST',
      body: JSON.stringify(details),
    })
  },
}
