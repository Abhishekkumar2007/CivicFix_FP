import React from 'react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import Card from '../../components/ui/Card'
import ThemeToggle from '../../components/layout/ThemeToggle'

export default function AdminSettings() {
  return (
    <DashboardLayout items={adminNav} title="Platform Settings">
      <div className="max-w-2xl space-y-6">
        <Card className="p-6">
          <h3 className="font-semibold text-slate-900 dark:text-white">Appearance</h3>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">Theme preference</p>
            <ThemeToggle />
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="font-semibold text-slate-900 dark:text-white">Database storage</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Reports and account data are stored in your Supabase PostgreSQL database. Configure and verify automatic backups in your Supabase project.</p>
        </Card>
      </div>
    </DashboardLayout>
  )
}
