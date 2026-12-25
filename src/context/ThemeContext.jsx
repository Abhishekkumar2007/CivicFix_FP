import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { settingsService } from '../services/settingsService'
import { useAuth } from './AuthContext'

const ThemeContext = createContext(null)

function resolveTheme(pref) {
  if (pref === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return pref
}

export function ThemeProvider({ children }) {
  const { user, loading } = useAuth()
  const [preference, setPreference] = useState('system')
  const [resolved, setResolved] = useState(() => resolveTheme('system'))

  useEffect(() => {
    if (loading) return
    if (!user) { setPreference('system'); return }
    settingsService.get().then((settings) => setPreference(settings.theme || 'system')).catch(() => setPreference('system'))
  }, [user, loading])

  useEffect(() => {
    const next = resolveTheme(preference)
    setResolved(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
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

  const setTheme = useCallback((pref) => {
    setPreference(pref)
    if (user) settingsService.update({ theme: pref }).catch(() => {})
  }, [user])
  const toggleTheme = useCallback(() => {
    setTheme(resolveTheme(preference) === 'dark' ? 'light' : 'dark')
  }, [preference, setTheme])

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
