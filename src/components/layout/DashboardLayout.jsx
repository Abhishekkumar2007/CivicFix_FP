import React, { useState } from 'react'
import { Menu, LogOut } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import DashboardSidebar from './DashboardSidebar'
import ThemeToggle from './ThemeToggle'
import NotificationDropdown from './NotificationDropdown'
import Avatar from '../ui/Avatar'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

export default function DashboardLayout({ items, title, children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    toast.success('Logged out successfully.')
    navigate('/')
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-slate-900">
        <DashboardSidebar items={items} footer={
          <button onClick={handleLogout} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
            <LogOut className="h-4.5 w-4.5" /> Log Out
          </button>
        } />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/50" onClick={() => setMobileOpen(false)} />
            <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'tween', duration: 0.22 }} className="absolute left-0 top-0 h-full w-72 bg-white dark:bg-slate-900">
              <DashboardSidebar items={items} onNavigate={() => setMobileOpen(false)} footer={
                <button onClick={handleLogout} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
                  <LogOut className="h-4.5 w-4.5" /> Log Out
                </button>
              } />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80 sm:px-6">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 text-slate-600 lg:hidden dark:text-slate-300" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base font-semibold text-slate-900 dark:text-white sm:text-lg">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block"><ThemeToggle /></div>
            <NotificationDropdown />
            <Avatar src={user?.avatar} name={user?.name} size="sm" />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
