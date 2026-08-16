import { getStoredData, setStoredData } from '../utils/storage'
import { STORAGE_KEYS } from '../constants'
import { generateId } from '../utils/helpers'

export function logAction(action, actor, entity = '') {
  const logs = getStoredData(STORAGE_KEYS.AUDIT_LOG, [])
  const entry = {
    id: generateId('log'),
    action,
    actor,
    entity,
    date: new Date().toISOString(),
  }
  setStoredData(STORAGE_KEYS.AUDIT_LOG, [entry, ...logs].slice(0, 500))
  return entry
}

export const auditService = {
  async getLogs() {
    await new Promise((r) => setTimeout(r, 150))
    return getStoredData(STORAGE_KEYS.AUDIT_LOG, [])
  },
}
