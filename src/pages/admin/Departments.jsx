import React, { useEffect, useState } from 'react'
import { Building2 } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import Card from '../../components/ui/Card'
import { mockDepartments } from '../../data/mockDepartments'
import { issueService } from '../../services/issueService'
import { CATEGORIES } from '../../constants'

export default function AdminDepartments() {
  const [counts, setCounts] = useState({})
  useEffect(() => {
    issueService.getIssues().then((issues) => {
      const c = {}
      issues.forEach((i) => { c[i.department] = (c[i.department] || 0) + 1 })
      setCounts(c)
    })
  }, [])

  return (
    <DashboardLayout items={adminNav} title="Departments">
      <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">Municipal departments responsible for resolving civic issues.</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {mockDepartments.map((d) => (
          <Card key={d.id} className="p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-civic-50 text-civic-600 dark:bg-civic-950 dark:text-civic-400"><Building2 className="h-5 w-5" /></div>
            <p className="mt-3 font-semibold text-slate-900 dark:text-white">{d.name}</p>
            <p className="text-xs text-slate-400">Head: {d.head}</p>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{counts[d.id] || 0} issues handled</p>
            {d.categories.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {d.categories.map((cid) => (
                  <span key={cid} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {CATEGORIES.find((c) => c.id === cid)?.name || cid}
                  </span>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>
    </DashboardLayout>
  )
}
