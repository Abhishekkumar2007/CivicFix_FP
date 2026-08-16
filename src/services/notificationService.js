import { getStoredData, setStoredData } from '../utils/storage'
import { STORAGE_KEYS } from '../constants'
import { generateId } from '../utils/helpers'

const delay = (ms = 200) => new Promise((res) => setTimeout(res, ms))

export const notificationService = {
  async getNotifications(userId) {
    await delay()
    return getStoredData(STORAGE_KEYS.NOTIFICATIONS, [])
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  },

  async create({ userId, title, issueId }) {
    const notifications = getStoredData(STORAGE_KEYS.NOTIFICATIONS, [])
    const notif = { id: generateId('notif'), userId, title, issueId, read: false, createdAt: new Date().toISOString() }
    setStoredData(STORAGE_KEYS.NOTIFICATIONS, [notif, ...notifications])
    return notif
  },

  async markAsRead(id) {
    await delay(100)
    const notifications = getStoredData(STORAGE_KEYS.NOTIFICATIONS, [])
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    setStoredData(STORAGE_KEYS.NOTIFICATIONS, updated)
    return updated
  },

  async markAllAsRead(userId) {
    await delay(150)
    const notifications = getStoredData(STORAGE_KEYS.NOTIFICATIONS, [])
    const updated = notifications.map((n) => (n.userId === userId ? { ...n, read: true } : n))
    setStoredData(STORAGE_KEYS.NOTIFICATIONS, updated)
    return updated
  },

  async remove(id) {
    await delay(100)
    const notifications = getStoredData(STORAGE_KEYS.NOTIFICATIONS, []).filter((n) => n.id !== id)
    setStoredData(STORAGE_KEYS.NOTIFICATIONS, notifications)
    return notifications
  },
}
