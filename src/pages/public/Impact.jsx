import React, { useEffect, useState } from 'react'
import PublicLayout from '../../components/layout/PublicLayout'
import Card from '../../components/ui/Card'
import ChartCard from '../../components/ui/ChartCard'
import TrendAreaChart from '../../components/charts/TrendAreaChart'
import CategoryBarChart from '../../components/charts/CategoryBarChart'
import IssueCard from '../../components/issues/IssueCard'
import { useCountUp } from '../../hooks/useCountUp'
import { analyticsService } from '../../services/analyticsService'
import { issueService } from '../../services/issueService'
import { Award, Users, MapPin, TrendingUp } from 'lucide-react'

export default function Impact() {
  const [trend, setTrend] = useState([])
  const [byCategory, setByCategory] = useState([])
  const [resolved, setResolved] = useState([])
  const reports = useCountUp(12482)
  const resolvedCount = useCountUp(8921)
  const rate = useCountUp(73)
  const areas = useCountUp(42)
  const citizens = useCountUp(5231)

  useEffect(() => {
    analyticsService.getMonthlyTrend().then(setTrend)
    analyticsService.getIssuesByCategory().then(setByCategory)
    issueService.getIssues({ sortBy: 'resolved' }).then((d) => setResolved(d.slice(0, 3)))
  }, [])

  const achievements = [
    { icon: Award, label: 'Issues Resolved This Year', value: '8,921' },
    { icon: Users, label: 'Active Citizen Reporters', value: '5,231' },
    { icon: MapPin, label: 'Neighborhoods Covered', value: '42' },
    { icon: TrendingUp, label: 'Average Resolution Time', value: '9 days' },
  ]

  return (
    <PublicLayout>
      <section className="bg-gradient-to-b from-civic-50/60 to-white py-16 dark:from-civic-950/20 dark:to-slate-950">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">Your reports create measurable change.</h1>
          <p className="mt-3 text-slate-500 dark:text-slate-400">Every report on CivicFix contributes to a growing, transparent record of civic improvement.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-5">
          {[
            { label: 'Reports', value: reports },
            { label: 'Resolved', value: resolvedCount },
            { label: 'Resolution Rate', value: `${rate}%` },
            { label: 'Active Areas', value: areas },
            { label: 'Active Citizens', value: citizens },
          ].map((s) => (
            <Card key={s.label} className="p-5 text-center">
              <p className="text-2xl font-extrabold text-civic-600">{typeof s.value === 'number' ? s.value.toLocaleString() : s.value}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard title="Monthly Resolution Trends" subtitle="Reports submitted vs. resolved over time">
            <TrendAreaChart data={trend} />
          </ChartCard>
          <ChartCard title="Category Statistics" subtitle="Issue volume by category">
            <CategoryBarChart data={byCategory} />
          </ChartCard>
        </div>
      </section>

      <section className="bg-slate-50 py-12 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-center text-2xl font-bold text-slate-900 dark:text-white">Community Achievements</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {achievements.map((a) => (
              <Card key={a.label} className="p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-civic-50 text-civic-600 dark:bg-civic-950 dark:text-civic-400">
                  <a.icon className="h-5 w-5" />
                </div>
                <p className="mt-3 text-xl font-bold text-slate-900 dark:text-white">{a.value}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{a.label}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">Recently Resolved Issues</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {resolved.map((issue) => <IssueCard key={issue.id} issue={issue} />)}
        </div>
      </section>
    </PublicLayout>
  )
}
