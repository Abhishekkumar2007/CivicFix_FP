import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { citizenNav, authorityNav, adminNav } from '../../components/layout/sidebarConfigs'
import Card from '../../components/ui/Card'
import Switch from '../../components/ui/Switch'
import Select from '../../components/ui/Select'
import ThemeToggle from '../../components/layout/ThemeToggle'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { ROLES } from '../../constants'
import { settingsService } from '../../services/settingsService'

export default function Settings() {
  const { user } = useAuth()
  const [settings, setSettings] = useState({ language: 'en', emailNotifications: true, pushNotifications: true })

  const navItems = user.role === ROLES.ADMIN ? adminNav : user.role === ROLES.AUTHORITY ? authorityNav : citizenNav

  useEffect(() => {
    settingsService.get().then(setSettings).catch((error) => toast.error(error.message))
  }, [])

  async function update(key, value) {
    try {
      const next = await settingsService.update({ [key]: value })
      setSettings(next)
      toast.success('Settings updated.')
    } catch (error) { toast.error(error.message) }
  }

  return (
    <DashboardLayout items={navItems} title="Settings">
      <div className="max-w-2xl space-y-6">
        <Card className="p-6">
          <h3 className="font-semibold text-slate-900 dark:text-white">Appearance</h3>
          <div className="mt-4 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Theme</p>
              <p className="text-xs text-slate-400">Choose light, dark, or match your system.</p>
            </div>
            <ThemeToggle />
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-slate-900 dark:text-white">Notifications</h3>
          <div className="mt-4 space-y-1">
            <Switch checked={settings.emailNotifications} onChange={(v) => update('emailNotifications', v)} label="Email Notifications" description="Get emailed when your report status changes." />
            <Switch checked={settings.pushNotifications} onChange={(v) => update('pushNotifications', v)} label="Push Notifications" description="Receive in-app notification alerts." />
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-slate-900 dark:text-white">Language</h3>
          <div className="mt-4">
            <Select value={settings.language} onChange={(e) => update('language', e.target.value)}>
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </Select>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-slate-900 dark:text-white">Account</h3>
          <div className="mt-4 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <p>Email: {user.email}</p>
            <p>Role: {user.role}</p>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
