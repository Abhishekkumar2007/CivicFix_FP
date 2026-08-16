import React, { useEffect, useState } from 'react'
import { FileText, Activity, AlertTriangle, CheckCircle2, Percent, Clock } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import StatCard from '../../components/ui/StatCard'
import ChartCard from '../../components/ui/ChartCard'
import TrendAreaChart from '../../components/charts/TrendAreaChart'
import StatusDonutChart from '../../components/charts/StatusDonutChart'
import IssueTable from '../../components/issues/IssueTable'
import { analyticsService } from '../../services/analyticsService'
import { issueService } from '../../services/issueService'

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null)
  const [trend, setTrend] = useState([])
  const [byStatus, setByStatus] = useState([])
  const [recent, setRecent] = useState([])

  useEffect(() => {
    analyticsService.getOverview().then(setOverview)
    analyticsService.getMonthlyTrend().then(setTrend)
    analyticsService.getIssuesByStatus().then(setByStatus)
    issueService.getIssues().then((d) => setRecent(d.slice(0, 6)))
  }, [])

  return (
    <DashboardLayout items={adminNav} title="Admin Dashboard">
      <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">Platform-wide overview of civic issue reporting and resolution.</p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Total Reports" value={overview?.total ?? 0} icon={FileText} color="civic" />
        <StatCard label="Open Issues" value={overview?.open ?? 0} icon={Activity} color="purple" />
        <StatCard label="Critical Issues" value={overview?.critical ?? 0} icon={AlertTriangle} color="red" />
        <StatCard label="Resolved" value={overview?.resolved ?? 0} icon={CheckCircle2} color="green" />
        <StatCard label="Resolution Rate" value={`${overview?.resolutionRate ?? 0}%`} icon={Percent} color="amber" />
        <StatCard label="Avg. Resolution" value={`${overview?.avgResolutionDays ?? 0}d`} icon={Clock} color="civic" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Reports vs Resolutions" subtitle="Last 6 months"><TrendAreaChart data={trend} /></ChartCard>
        <ChartCard title="Issues by Status"><StatusDonutChart data={byStatus} /></ChartCard>
      </div>

      <div className="mt-6">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Recent Reports</h3>
        <IssueTable issues={recent} loading={false} />
      </div>
    </DashboardLayout>
  )
}
