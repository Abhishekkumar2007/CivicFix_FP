import React, { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import Card from '../../components/ui/Card'
import Avatar from '../../components/ui/Avatar'
import { analyticsService } from '../../services/analyticsService'
import { userService } from '../../services/userService'
import { departmentService } from '../../services/departmentService'

export default function AdminAuthorities() {
  const [perf, setPerf] = useState([])
  const [authorities, setAuthorities] = useState({})
  const [departments, setDepartments] = useState([])

  useEffect(() => {
    analyticsService.getAuthorityPerformance().then(setPerf)
    departmentService.getAll().then(setDepartments)
    userService.getAuthorities().then((list) => {
      const map = {}
      list.forEach((a) => { map[a.id] = a })
      setAuthorities(map)
    })
  }, [])

  return (
    <DashboardLayout items={adminNav} title="Authority Performance">
      <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">Track resolution performance for each municipal authority.</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {perf.map((p) => {
          const a = authorities[p.id]
          const dept = departments.find((d) => d.id === p.department)
          return (
            <Card key={p.id} className="p-5">
              <div className="flex items-center gap-3">
                <Avatar src={a?.avatar} name={p.name} />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{p.name}</p>
                  <p className="text-xs text-slate-400">{dept?.name || '—'}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div><p className="text-lg font-bold text-slate-900 dark:text-white">{p.assigned}</p><p className="text-[10px] text-slate-400">Assigned</p></div>
                <div><p className="text-lg font-bold text-green-600">{p.completed}</p><p className="text-[10px] text-slate-400">Completed</p></div>
                <div><p className="text-lg font-bold text-amber-600">{p.pending}</p><p className="text-[10px] text-slate-400">Pending</p></div>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-slate-400"><span>Resolution Rate</span><span>{p.resolutionRate}%</span></div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-civic-600" style={{ width: `${p.resolutionRate}%` }} />
                </div>
              </div>
            </Card>
          )
        })}
      </div>
    </DashboardLayout>
  )
}
