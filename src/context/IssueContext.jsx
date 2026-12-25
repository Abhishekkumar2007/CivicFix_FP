import React, { createContext, useContext, useState, useCallback } from 'react'
import { issueService } from '../services/issueService'
import { toast } from 'sonner'

const IssueContext = createContext(null)

export function IssueProvider({ children }) {
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(false)

  const refreshIssues = useCallback(async (filters = {}) => {
    setLoading(true)
    try {
      const data = await issueService.getIssues(filters)
      setIssues(data)
      return data
    } finally {
      setLoading(false)
    }
  }, [])

  const createIssue = useCallback(async (data, user) => {
    const issue = await issueService.createIssue(data, user)
    setIssues((prev) => [issue, ...prev])
    toast.success(`Report ${issue.id} submitted successfully.`)
    return issue
  }, [])

  const updateIssue = useCallback(async (id, updates, actorName) => {
    const updated = await issueService.updateIssue(id, updates, actorName)
    setIssues((prev) => prev.map((i) => (i.id === id ? updated : i)))
    return updated
  }, [])

  const upvote = useCallback(async (id, userId) => {
    const { issue, action } = await issueService.upvoteIssue(id, userId)
    setIssues((prev) => prev.map((i) => (i.id === id ? issue : i)))
    toast.success(action === 'added' ? 'Issue upvoted.' : 'Upvote removed.')
    return issue
  }, [])

  return (
    <IssueContext.Provider value={{ issues, loading, refreshIssues, createIssue, updateIssue, upvote, setIssues }}>
      {children}
    </IssueContext.Provider>
  )
}

export function useIssues() {
  const ctx = useContext(IssueContext)
  if (!ctx) throw new Error('useIssues must be used within IssueProvider')
  return ctx
}
