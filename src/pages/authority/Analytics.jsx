import React, { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { authorityNav } from '../../components/layout/sidebarConfigs'
import StatCard from '../../components/ui/StatCard'
import ChartCard from '../../components/ui/ChartCard'
import TrendAreaChart from '../../components/charts/TrendAreaChart'
import CategoryBarChart from '../../components/charts/CategoryBarChart'
import { Percent, Clock, CheckCircle2, AlertTriangle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { issueService } from '../../services/issueService'
import { analyticsService } from '../../services/analyticsService'

export default function AuthorityAnalytics() {
  const { user } = useAuth()
  const [issues, setIssues] = useState([])
  const [trend, setTrend] = useState([])
  const [byCategory, setByCategory] = useState([])

  useEffect(() => {
    issueService.getIssues().then((all) => setIssues(all.filter((i) => i.assignedAuthority === user.id)))
    analyticsService.getMonthlyTrend().then(setTrend)
    analyticsService.getIssuesByCategory().then(setByCategory)
  }, [user])

  const completed = issues.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status))
  const rate = issues.length ? Math.round((completed.length / issues.length) * 100) : 0
  const avgDays = completed.length
    ? Math.round(completed.reduce((s, i) => s + (new Date(i.updatedAt) - new Date(i.reportedAt)) / 86400000, 0) / completed.length)
    : 0
  const overdue = issues.filter((i) => !['RESOLVED', 'CLOSED'].includes(i.status) && (Date.now() - new Date(i.reportedAt).getTime()) > 10 * 86400000).length

  return (
    <DashboardLayout items={authorityNav} title="Analytics">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Resolution Rate" value={`${rate}%`} icon={Percent} color="civic" />
        <StatCard label="Avg. Response Time" value={`${avgDays}d`} icon={Clock} color="amber" />
        <StatCard label="Issues Completed" value={completed.length} icon={CheckCircle2} color="green" />
        <StatCard label="Overdue Issues" value={overdue} icon={AlertTriangle} color="red" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Monthly Trends"><TrendAreaChart data={trend} /></ChartCard>
        <ChartCard title="Category Distribution"><CategoryBarChart data={byCategory} /></ChartCard>
      </div>
    </DashboardLayout>
  )
}
