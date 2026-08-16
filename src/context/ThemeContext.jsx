import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { getStoredData, setStoredData } from '../utils/storage'
import { STORAGE_KEYS } from '../constants'

const ThemeContext = createContext(null)

function resolveTheme(pref) {
  if (pref === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return pref
}

export function ThemeProvider({ children }) {
  const [preference, setPreference] = useState(() => getStoredData(STORAGE_KEYS.THEME, 'system'))
  const [resolved, setResolved] = useState(() => resolveTheme(getStoredData(STORAGE_KEYS.THEME, 'system')))

  useEffect(() => {
    const next = resolveTheme(preference)
    setResolved(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
    setStoredData(STORAGE_KEYS.THEME, preference)
  }, [preference])

  useEffect(() => {
    if (preference !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      const next = resolveTheme('system')
      setResolved(next)
      document.documentElement.classList.toggle('dark', next === 'dark')
    }
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [preference])

  const setTheme = useCallback((pref) => setPreference(pref), [])
  const toggleTheme = useCallback(() => {
    setPreference((prev) => (resolveTheme(prev) === 'dark' ? 'light' : 'dark'))
  }, [])

  return (
    <ThemeContext.Provider value={{ preference, resolved, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
