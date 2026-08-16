import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, Plus, LogOut, LayoutDashboard, User as UserIcon, Settings } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import NotificationDropdown from './NotificationDropdown'
import Button from '../ui/Button'
import Avatar from '../ui/Avatar'
import Dropdown, { DropdownItem } from '../ui/Dropdown'
import { useAuth } from '../../context/AuthContext'
import { classNames } from '../../utils/helpers'
import { toast } from 'sonner'

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore' },
  { to: '/map', label: 'Map' },
  { to: '/impact', label: 'Impact' },
  { to: '/how-it-works', label: 'How It Works' },
]

const roleHome = { CITIZEN: '/dashboard', AUTHORITY: '/authority', ADMIN: '/admin' }

export default function Navbar() {
  const { user, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    toast.success('Logged out successfully.')
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => classNames(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'text-civic-700 dark:text-civic-400' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                )}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block"><ThemeToggle /></div>
          <Link to="/report" className="hidden sm:block">
            <Button icon={Plus} size="sm">Report an Issue</Button>
          </Link>

          {user ? (
            <>
              <NotificationDropdown />
              <Dropdown
                trigger={({ open }) => (
                  <button className={classNames('flex items-center gap-2 rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800', open && 'bg-slate-100 dark:bg-slate-800')}>
                    <Avatar src={user.avatar} name={user.name} size="sm" />
                  </button>
                )}
              >
                <div className="px-3 py-2">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{user.name}</p>
                  <p className="truncate text-xs text-slate-400">{user.email}</p>
                </div>
                <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
                <DropdownItem icon={LayoutDashboard} onClick={() => navigate(roleHome[user.role] || '/dashboard')}>Dashboard</DropdownItem>
                {user.role === 'CITIZEN' && <DropdownItem icon={UserIcon} onClick={() => navigate('/dashboard/profile')}>Profile</DropdownItem>}
                <DropdownItem icon={Settings} onClick={() => navigate('/dashboard/settings')}>Settings</DropdownItem>
                <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
                <DropdownItem icon={LogOut} danger onClick={handleLogout}>Log Out</DropdownItem>
              </Dropdown>
            </>
          ) : (
            <Link to="/login" className="hidden sm:block">
              <Button variant="outline" size="sm">Login</Button>
            </Link>
          )}

          <button className="rounded-lg p-2 text-slate-600 lg:hidden dark:text-slate-300" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/50" onClick={() => setMobileOpen(false)} />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.22 }} className="absolute right-0 top-0 flex h-full w-72 flex-col bg-white p-5 dark:bg-slate-950">
              <div className="flex items-center justify-between">
                <Logo />
                <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-1">
                {navLinks.map((link) => (
                  <NavLink key={link.to} to={link.to} end={link.end} onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => classNames('rounded-lg px-3 py-2.5 text-sm font-medium', isActive ? 'bg-civic-50 text-civic-700 dark:bg-civic-950 dark:text-civic-400' : 'text-slate-600 dark:text-slate-300')}>
                    {link.label}
                  </NavLink>
                ))}
              </nav>
              <div className="mt-6 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Theme</span>
                <ThemeToggle />
              </div>
              <div className="mt-auto flex flex-col gap-2">
                <Link to="/report" onClick={() => setMobileOpen(false)}><Button icon={Plus} className="w-full">Report an Issue</Button></Link>
                {user ? (
                  <Button variant="outline" className="w-full" onClick={() => { setMobileOpen(false); handleLogout() }}>Log Out</Button>
                ) : (
                  <Link to="/login" onClick={() => setMobileOpen(false)}><Button variant="outline" className="w-full">Login</Button></Link>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  )
}
