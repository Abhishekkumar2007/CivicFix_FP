import React, { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import MapView from '../../components/maps/MapView'
import IssueFilters from '../../components/issues/IssueFilters'
import { issueService } from '../../services/issueService'

export default function AdminMap() {
  const [issues, setIssues] = useState([])
  const [filters, setFilters] = useState({})

  useEffect(() => { issueService.getIssues(filters).then(setIssues) }, [filters])

  return (
    <DashboardLayout items={adminNav} title="Platform Map">
      <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">{issues.length} civic issues across all cities</p>
      <div className="mb-4"><IssueFilters filters={filters} onChange={setFilters} onReset={() => setFilters({})} /></div>
      <div className="h-[560px] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
        <MapView issues={issues} />
      </div>
    </DashboardLayout>
  )
}
