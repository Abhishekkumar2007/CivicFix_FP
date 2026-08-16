import React, { useState } from 'react'
import { toast } from 'sonner'
import { RotateCcw } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import ThemeToggle from '../../components/layout/ThemeToggle'
import { resetAllData } from '../../services/seed'

export default function AdminSettings() {
  const [confirmReset, setConfirmReset] = useState(false)

  function handleReset() {
    resetAllData()
    toast.success('Platform data has been reset to defaults.')
    setConfirmReset(false)
    setTimeout(() => window.location.reload(), 800)
  }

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

        <Card className="border-red-200 p-6 dark:border-red-900">
          <h3 className="font-semibold text-red-600">Danger Zone</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Reset all platform data back to the original mock dataset. This clears all localStorage data — issues, users, comments, and settings.</p>
          <Button variant="danger" icon={RotateCcw} className="mt-4" onClick={() => setConfirmReset(true)}>Reset Platform Data</Button>
        </Card>
      </div>

      <ConfirmDialog open={confirmReset} onClose={() => setConfirmReset(false)} onConfirm={handleReset} title="Reset All Data" description="This will permanently erase all local changes and restore the original demo dataset. This cannot be undone." confirmLabel="Reset Everything" danger />
    </DashboardLayout>
  )
}
