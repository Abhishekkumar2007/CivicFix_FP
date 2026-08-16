import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Clock, Activity, CheckCircle2, Plus, MapPin } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { citizenNav } from '../../components/layout/sidebarConfigs'
import StatCard from '../../components/ui/StatCard'
import ChartCard from '../../components/ui/ChartCard'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import IssueCard from '../../components/issues/IssueCard'
import StatusDonutChart from '../../components/charts/StatusDonutChart'
import TrendAreaChart from '../../components/charts/TrendAreaChart'
import EmptyState from '../../components/ui/EmptyState'
import { useAuth } from '../../context/AuthContext'
import { issueService } from '../../services/issueService'
import { Inbox } from 'lucide-react'

export default function CitizenDashboard() {
  const { user } = useAuth()
  const [myIssues, setMyIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [nearby, setNearby] = useState([])

  useEffect(() => {
    issueService.getIssuesByUser(user.id).then((data) => { setMyIssues(data); setLoading(false) })
    issueService.getIssues({ city: user.city }).then((data) => setNearby(data.slice(0, 3)))
  }, [user])

  const stats = {
    total: myIssues.length,
    pending: myIssues.filter((i) => ['PENDING', 'VERIFIED'].includes(i.status)).length,
    inProgress: myIssues.filter((i) => ['ASSIGNED', 'IN_PROGRESS'].includes(i.status)).length,
    resolved: myIssues.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status)).length,
  }

  const statusChartData = ['PENDING', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']
    .map((s) => ({ name: s.replace('_', ' '), value: myIssues.filter((i) => i.status === s).length }))
    .filter((d) => d.value > 0)

  const months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i))
    const label = d.toLocaleDateString('en-IN', { month: 'short' })
    const reported = myIssues.filter((iss) => { const rd = new Date(iss.reportedAt); return rd.getMonth() === d.getMonth() && rd.getFullYear() === d.getFullYear() }).length
    const resolved = myIssues.filter((iss) => ['RESOLVED', 'CLOSED'].includes(iss.status) && new Date(iss.updatedAt).getMonth() === d.getMonth()).length
    return { month: label, reported, resolved }
  })

  return (
    <DashboardLayout items={citizenNav} title={`Welcome back, ${user.name.split(' ')[0]}`}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">Here's what's happening with your civic reports.</p>
        <Link to="/report"><Button icon={Plus}>Quick Report</Button></Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="My Reports" value={stats.total} icon={FileText} color="civic" />
        <StatCard label="Pending" value={stats.pending} icon={Clock} color="amber" />
        <StatCard label="In Progress" value={stats.inProgress} icon={Activity} color="purple" />
        <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} color="green" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Issue Status Breakdown">
          {statusChartData.length ? <StatusDonutChart data={statusChartData} /> : <p className="py-12 text-center text-sm text-slate-400">No data yet — submit your first report!</p>}
        </ChartCard>
        <ChartCard title="Reports Over Time" subtitle="Last 6 months">
          <TrendAreaChart data={months} />
        </ChartCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Recent Reports</h3>
            <Link to="/dashboard/reports" className="text-xs font-medium text-civic-600 hover:underline">View All</Link>
          </div>
          {myIssues.length === 0 ? (
            <EmptyState icon={Inbox} title="You haven't reported any issues yet." description="Start by reporting a civic problem in your area." actionLabel="Report an Issue" onAction={() => window.location.assign('/report')} />
          ) : (
            <div className="space-y-3">
              {myIssues.slice(0, 4).map((issue) => <IssueCard key={issue.id} issue={issue} view="list" />)}
            </div>
          )}
        </Card>
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-civic-600" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Nearby Issues in {user.city}</h3>
          </div>
          <div className="space-y-3">
            {nearby.map((issue) => (
              <Link key={issue.id} to={`/issue/${issue.id}`} className="block rounded-lg p-2 hover:bg-slate-50 dark:hover:bg-slate-800">
                <p className="line-clamp-1 text-sm font-medium text-slate-800 dark:text-slate-200">{issue.title}</p>
                <p className="text-xs text-slate-400">{issue.id}</p>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
