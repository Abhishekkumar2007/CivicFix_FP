import React, { useEffect, useState } from 'react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import ChartCard from '../../components/ui/ChartCard'
import TrendAreaChart from '../../components/charts/TrendAreaChart'
import CategoryBarChart from '../../components/charts/CategoryBarChart'
import StatusDonutChart from '../../components/charts/StatusDonutChart'
import PriorityBarChart from '../../components/charts/PriorityBarChart'
import Card from '../../components/ui/Card'
import { analyticsService } from '../../services/analyticsService'

export default function AdminAnalytics() {
  const [trend, setTrend] = useState([])
  const [byCategory, setByCategory] = useState([])
  const [byStatus, setByStatus] = useState([])
  const [byPriority, setByPriority] = useState([])
  const [byCity, setByCity] = useState([])
  const [authorityPerf, setAuthorityPerf] = useState([])

  useEffect(() => {
    analyticsService.getMonthlyTrend().then(setTrend)
    analyticsService.getIssuesByCategory().then(setByCategory)
    analyticsService.getIssuesByStatus().then(setByStatus)
    analyticsService.getIssuesByPriority().then(setByPriority)
    analyticsService.getIssuesByCity().then(setByCity)
    analyticsService.getAuthorityPerformance().then(setAuthorityPerf)
  }, [])

  return (
    <DashboardLayout items={adminNav} title="Platform Analytics">
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Issues Over Time" subtitle="Reported vs Resolved — last 6 months"><TrendAreaChart data={trend} /></ChartCard>
        <ChartCard title="Issues by Status"><StatusDonutChart data={byStatus} /></ChartCard>
        <ChartCard title="Issues by Category"><CategoryBarChart data={byCategory} /></ChartCard>
        <ChartCard title="Issues by Priority"><PriorityBarChart data={byPriority} /></ChartCard>
        <ChartCard title="Issues by Area" className="lg:col-span-2"><CategoryBarChart data={byCity} /></ChartCard>
      </div>

      <Card className="mt-6 p-5">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Authority Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-slate-400"><tr><th className="py-2">Authority</th><th className="py-2">Assigned</th><th className="py-2">Completed</th><th className="py-2">Resolution Rate</th></tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {authorityPerf.map((a) => (
                <tr key={a.id}>
                  <td className="py-2.5 font-medium text-slate-800 dark:text-slate-200">{a.name}</td>
                  <td className="py-2.5 text-slate-500">{a.assigned}</td>
                  <td className="py-2.5 text-slate-500">{a.completed}</td>
                  <td className="py-2.5 text-slate-500">{a.resolutionRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </DashboardLayout>
  )
}
