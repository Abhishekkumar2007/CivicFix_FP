// Reusable localStorage utility with safe JSON handling.
export function getStoredData(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null || raw === undefined) return fallback
    return JSON.parse(raw)
  } catch (err) {
    console.warn(`[storage] Corrupted data for "${key}", resetting.`, err)
    try { localStorage.removeItem(key) } catch (_) {}
    return fallback
  }
}

export function setStoredData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (err) {
    console.error(`[storage] Failed to persist "${key}"`, err)
    return false
  }
}

export function removeStoredData(key) {
  try {
    localStorage.removeItem(key)
    return true
  } catch (err) {
    return false
  }
}

export function clearStoredData() {
  try {
    localStorage.clear()
    return true
  } catch (err) {
    return false
  }
}
