import React, { useEffect, useState } from 'react'
import { ClipboardList, Clock, Activity, AlertTriangle, CheckCircle2 } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { authorityNav } from '../../components/layout/sidebarConfigs'
import StatCard from '../../components/ui/StatCard'
import IssueTable from '../../components/issues/IssueTable'
import Button from '../../components/ui/Button'
import IssueDrawer from '../../components/dashboard/IssueDrawer'
import { useAuth } from '../../context/AuthContext'
import { issueService } from '../../services/issueService'
import { Eye } from 'lucide-react'

export default function AuthorityDashboard() {
  const { user } = useAuth()
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [active, setActive] = useState(null)

  async function load() {
    setLoading(true)
    const all = await issueService.getIssues()
    setIssues(all.filter((i) => i.assignedAuthority === user.id))
    setLoading(false)
  }

  useEffect(() => { load() }, [user])

  const now = Date.now()
  const overdue = issues.filter((i) => !['RESOLVED', 'CLOSED'].includes(i.status) && (now - new Date(i.reportedAt).getTime()) > 10 * 86400000).length
  const stats = {
    assigned: issues.length,
    pending: issues.filter((i) => i.status === 'ASSIGNED').length,
    inProgress: issues.filter((i) => i.status === 'IN_PROGRESS').length,
    overdue,
    resolved: issues.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status)).length,
  }

  return (
    <DashboardLayout items={authorityNav} title="Authority Dashboard">
      <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">Manage your assigned civic issues and update their progress.</p>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        <StatCard label="Assigned" value={stats.assigned} icon={ClipboardList} color="civic" />
        <StatCard label="Pending" value={stats.pending} icon={Clock} color="amber" />
        <StatCard label="In Progress" value={stats.inProgress} icon={Activity} color="purple" />
        <StatCard label="Overdue" value={stats.overdue} icon={AlertTriangle} color="red" />
        <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} color="green" />
      </div>

      <div className="mt-6">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Assigned Issues</h3>
        <IssueTable issues={issues} loading={loading} actions={(issue) => (
          <Button size="sm" variant="outline" icon={Eye} onClick={() => setActive(issue)}>Manage</Button>
        )} />
      </div>

      <IssueDrawer issue={active} onClose={() => setActive(null)} onUpdated={load} actorName={user.name} />
    </DashboardLayout>
  )
}
