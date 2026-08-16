import { getStoredData, setStoredData, removeStoredData } from '../utils/storage'
import { STORAGE_KEYS, ROLES } from '../constants'
import { generateId } from '../utils/helpers'
import { logAction } from './auditService'

const delay = (ms = 350) => new Promise((res) => setTimeout(res, ms))

function sanitize(user) {
  if (!user) return null
  const { password, ...rest } = user
  return rest
}

export const authService = {
  async login(email, password) {
    await delay()
    const users = getStoredData(STORAGE_KEYS.USERS, [])
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
    if (!user) throw new Error('Invalid email or password.')
    if (user.status === 'SUSPENDED') throw new Error('This account has been suspended. Contact support.')
    setStoredData(STORAGE_KEYS.CURRENT_USER, user)
    logAction('LOGIN', user.name, user.id)
    return sanitize(user)
  },

  async register({ name, email, password, city }) {
    await delay()
    const users = getStoredData(STORAGE_KEYS.USERS, [])
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists.')
    }
    const newUser = {
      id: generateId('user'),
      name,
      email,
      password,
      role: ROLES.CITIZEN,
      city,
      bio: '',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      status: 'ACTIVE',
      joinedAt: new Date().toISOString(),
      impactScore: 0,
      badges: [],
    }
    setStoredData(STORAGE_KEYS.USERS, [...users, newUser])
    setStoredData(STORAGE_KEYS.CURRENT_USER, newUser)
    logAction('REGISTER', name, newUser.id)
    return sanitize(newUser)
  },

  async logout() {
    await delay(150)
    const user = getStoredData(STORAGE_KEYS.CURRENT_USER, null)
    if (user) logAction('LOGOUT', user.name, user.id)
    removeStoredData(STORAGE_KEYS.CURRENT_USER)
    return true
  },

  async getCurrentUser() {
    await delay(80)
    return sanitize(getStoredData(STORAGE_KEYS.CURRENT_USER, null))
  },

  async updateCurrentUser(updates) {
    await delay()
    const current = getStoredData(STORAGE_KEYS.CURRENT_USER, null)
    if (!current) throw new Error('Not authenticated')
    const updated = { ...current, ...updates }
    setStoredData(STORAGE_KEYS.CURRENT_USER, updated)
    const users = getStoredData(STORAGE_KEYS.USERS, [])
    setStoredData(STORAGE_KEYS.USERS, users.map((u) => (u.id === current.id ? updated : u)))
    return sanitize(updated)
  },
}
