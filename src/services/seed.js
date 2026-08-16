import { getStoredData, setStoredData } from '../utils/storage'
import { STORAGE_KEYS } from '../constants'
import { mockUsers, mockAuthorities } from '../data/mockUsers'
import { mockIssues } from '../data/mockIssues'
import { mockCategories } from '../data/mockCategories'
import { mockDepartments } from '../data/mockDepartments'
import { mockComments } from '../data/mockComments'
import { generateMockNotifications } from '../data/mockNotifications'

// Seeds localStorage with mock data exactly once, so refreshes don't
// regenerate random issues and user edits persist across sessions.
export function seedIfNeeded() {
  const seeded = getStoredData(STORAGE_KEYS.SEEDED, false)
  if (seeded) return

  const allUsers = [...mockUsers, ...mockAuthorities.filter((a) => a.id !== 'user-authority-demo')]
  setStoredData(STORAGE_KEYS.USERS, allUsers)
  setStoredData(STORAGE_KEYS.ISSUES, mockIssues)
  setStoredData(STORAGE_KEYS.CATEGORIES, mockCategories)
  setStoredData(STORAGE_KEYS.DEPARTMENTS, mockDepartments)
  setStoredData(STORAGE_KEYS.COMMENTS, mockComments)
  setStoredData(STORAGE_KEYS.NOTIFICATIONS, generateMockNotifications('user-citizen-demo'))
  setStoredData(STORAGE_KEYS.UPVOTES, {})
  setStoredData(STORAGE_KEYS.FOLLOWS, {})
  setStoredData(STORAGE_KEYS.AUDIT_LOG, [])
  setStoredData(STORAGE_KEYS.SETTINGS, { language: 'en', emailNotifications: true, pushNotifications: true })
  setStoredData(STORAGE_KEYS.SEEDED, true)
}

export function resetAllData() {
  Object.values(STORAGE_KEYS).forEach((k) => {
    if (k !== STORAGE_KEYS.THEME) localStorage.removeItem(k)
  })
  seedIfNeeded()
}
