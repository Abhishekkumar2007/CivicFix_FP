import React, { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { authorityNav } from '../../components/layout/sidebarConfigs'
import MapView from '../../components/maps/MapView'
import IssueFilters from '../../components/issues/IssueFilters'
import { useAuth } from '../../context/AuthContext'
import { issueService } from '../../services/issueService'

export default function AuthorityMap() {
  const { user } = useAuth()
  const [issues, setIssues] = useState([])
  const [filters, setFilters] = useState({})

  useEffect(() => {
    issueService.getIssues(filters).then((all) => setIssues(all.filter((i) => i.assignedAuthority === user.id)))
  }, [user, filters])

  return (
    <DashboardLayout items={authorityNav} title="Assigned Issues Map">
      <div className="mb-4"><IssueFilters filters={filters} onChange={setFilters} onReset={() => setFilters({})} /></div>
      <div className="h-[560px] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
        <MapView issues={issues} />
      </div>
    </DashboardLayout>
  )
}
