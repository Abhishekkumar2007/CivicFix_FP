import { getStoredData, setStoredData } from '../utils/storage'
import { STORAGE_KEYS } from '../constants'
import { logAction } from './auditService'

const delay = (ms = 250) => new Promise((res) => setTimeout(res, ms))

function sanitizeAll(users) { return users.map(({ password, ...rest }) => rest) }

export const userService = {
  async getUsers() {
    await delay()
    return sanitizeAll(getStoredData(STORAGE_KEYS.USERS, []))
  },

  async getUserById(id) {
    await delay(150)
    const user = getStoredData(STORAGE_KEYS.USERS, []).find((u) => u.id === id)
    if (!user) return null
    const { password, ...rest } = user
    return rest
  },

  async updateUser(id, updates, actorName = 'Admin') {
    await delay()
    const users = getStoredData(STORAGE_KEYS.USERS, [])
    const updated = users.map((u) => (u.id === id ? { ...u, ...updates } : u))
    setStoredData(STORAGE_KEYS.USERS, updated)
    logAction('USER_UPDATED', actorName, id)
    if (updates.status === 'SUSPENDED') logAction('USER_SUSPENDED', actorName, id)
    if (updates.status === 'ACTIVE') logAction('USER_ACTIVATED', actorName, id)
    if (updates.role) logAction('ROLE_CHANGED', actorName, `${id} → ${updates.role}`)
    return sanitizeAll(updated).find((u) => u.id === id)
  },

  async getAuthorities() {
    await delay()
    return sanitizeAll(getStoredData(STORAGE_KEYS.USERS, [])).filter((u) => u.role === 'AUTHORITY')
  },
}
