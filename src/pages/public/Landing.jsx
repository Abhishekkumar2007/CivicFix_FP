import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  MapPin, ArrowRight, Search, FileText, Activity, CheckCircle2, Shield, Users, TrendingUp,
  Construction, Route, Lightbulb, Trash2, Droplets, Waves, CircleDashed, TrafficCone,
  DoorClosed, Ban, Footprints, MoreHorizontal, Quote,
} from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import StatusBadge from '../../components/ui/StatusBadge'
import PriorityBadge from '../../components/ui/PriorityBadge'
import { useCountUp } from '../../hooks/useCountUp'
import { issueService } from '../../services/issueService'
import { categoryService } from '../../services/categoryService'
import { formatDate } from '../../utils/formatters'

const ICONS = { Construction, Route, Lightbulb, Trash2, Droplets, Waves, CircleDashed, TrafficCone, DoorClosed, Ban, Footprints, MoreHorizontal }

const steps = [
  { num: '01', title: 'Spot a Problem', desc: 'Notice a pothole, broken light, or garbage pile in your neighborhood.', icon: Search },
  { num: '02', title: 'Report It', desc: 'Snap photos, pin the location, and submit a detailed report in minutes.', icon: FileText },
  { num: '03', title: 'Track Progress', desc: 'Follow real-time status updates as your report moves through the workflow.', icon: Activity },
  { num: '04', title: 'See It Fixed', desc: 'Get notified the moment your local authority resolves the issue.', icon: CheckCircle2 },
]

const testimonials = [
  { name: 'Ritu Sharma', role: 'Resident, Bareilly', text: 'I reported a broken streetlight near my house and it was fixed within a week. CivicFix actually works — I could track every step.' },
  { name: 'Amit Kushwaha', role: 'Shop Owner, Lucknow', text: 'The garbage collection issue outside my shop had gone unnoticed for months. One report on CivicFix and the sanitation team responded fast.' },
  { name: 'Dr. Farah Khan', role: 'Teacher, Kanpur', text: 'As someone who walks to work, the broken footpath reports mattered to me personally. Seeing the resolution map fill up in green is genuinely satisfying.' },
]

const whyCards = [
  { icon: Shield, title: 'Transparent by Design', desc: 'Every report has a public status timeline — no black boxes, no guesswork.' },
  { icon: Users, title: 'Built for Communities', desc: 'Upvote, follow, and comment on issues that matter to your neighborhood.' },
  { icon: TrendingUp, title: 'Data That Drives Action', desc: 'Authorities get prioritized dashboards so critical issues never slip through.' },
]

export default function Landing() {
  const [recentResolved, setRecentResolved] = useState([])
  const [categoryStats, setCategoryStats] = useState([])
  const reports = useCountUp(12482)
  const resolved = useCountUp(8921)
  const rate = useCountUp(73)
  const areas = useCountUp(42)

  useEffect(() => {
    issueService.getIssues({ sortBy: 'resolved' }).then((data) => setRecentResolved(data.slice(0, 3)))
    Promise.all([issueService.getIssues(),categoryService.getAll()]).then(([data,categories]) => {
      setCategoryStats(categories.filter((category)=>category.enabled).map((c) => ({ ...c, count: data.filter((i) => i.category === c.id).length })))
    })
  }, [])

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-civic-50/60 to-white dark:from-civic-950/20 dark:to-slate-950">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-civic-100 px-3 py-1 text-xs font-semibold text-civic-700 dark:bg-civic-950 dark:text-civic-400">
              <Activity className="h-3.5 w-3.5" /> Live civic reporting platform
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Make your city better, <span className="text-civic-600">one report</span> at a time.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-slate-600 dark:text-slate-400">
              Report civic problems, track progress, and help your community turn problems into solutions.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/report"><Button size="lg" icon={ArrowRight} iconPosition="right">Report an Issue</Button></Link>
              <Link to="/explore"><Button size="lg" variant="outline">Explore Community</Button></Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: 'Reports', value: reports },
                { label: 'Resolved', value: resolved },
                { label: 'Resolution Rate', value: `${rate}%` },
                { label: 'Active Areas', value: areas },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{s.value.toLocaleString ? s.value.toLocaleString() : s.value}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.15 }} className="relative">
            <Card className="overflow-hidden p-0">
              <div className="relative h-80 bg-civic-100 dark:bg-civic-950/40 sm:h-96">
                <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1200&q=80" alt="City street map preview" className="h-full w-full object-cover opacity-90" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent" />
                {[
                  { top: '20%', left: '30%', color: 'bg-red-500' },
                  { top: '45%', left: '60%', color: 'bg-amber-500' },
                  { top: '65%', left: '25%', color: 'bg-blue-500' },
                  { top: '35%', left: '75%', color: 'bg-green-500' },
                  { top: '75%', left: '55%', color: 'bg-orange-500' },
                ].map((pin, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4 + i * 0.1, type: 'spring' }}
                    className={`absolute h-4 w-4 rounded-full border-2 border-white shadow-lg ${pin.color}`}
                    style={{ top: pin.top, left: pin.left }}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 divide-x divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
                <div className="p-4">
                  <p className="text-xs text-slate-400">Live Reports Today</p>
                  <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">147</p>
                </div>
                <div className="p-4">
                  <p className="text-xs text-slate-400">Cities Covered</p>
                  <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">9</p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">How CivicFix Works</h2>
          <p className="mt-2 text-slate-500 dark:text-slate-400">From spotting a problem to seeing it resolved — in four simple steps.</p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div key={s.num} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Card className="h-full p-6" hover>
                <span className="text-3xl font-extrabold text-civic-100 dark:text-civic-900">{s.num}</span>
                <div className="mt-2 flex h-11 w-11 items-center justify-center rounded-xl bg-civic-50 text-civic-600 dark:bg-civic-950 dark:text-civic-400">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{s.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-slate-50 py-20 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Civic Issue Categories</h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">Whatever the problem, there's a category — and a department — for it.</p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categoryStats.map((c) => {
              const Icon = ICONS[c.icon] || MoreHorizontal
              return (
                <Link key={c.id} to={`/explore?category=${c.id}`}>
                  <Card className="p-5" hover>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-civic-50 text-civic-600 dark:bg-civic-950 dark:text-civic-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="mt-3 font-semibold text-slate-900 dark:text-white">{c.name}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{c.count} reports</p>
                  </Card>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Impact stats */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Card className="grid grid-cols-2 gap-8 p-8 sm:grid-cols-4 sm:p-12">
          {[
            { label: 'Reports Submitted', value: reports },
            { label: 'Issues Resolved', value: resolved },
            { label: 'Resolution Rate', value: `${rate}%` },
            { label: 'Active Areas', value: areas },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-extrabold text-civic-600 sm:text-4xl">{typeof s.value === 'number' ? s.value.toLocaleString() : s.value}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
            </div>
          ))}
        </Card>
      </section>

      {/* Recently resolved */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Recently Resolved Issues</h2>
          <Link to="/explore?status=RESOLVED" className="flex items-center gap-1 text-sm font-medium text-civic-600 hover:underline">View All <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recentResolved.map((issue) => (
            <Link key={issue.id} to={`/issue/${issue.id}`}>
              <Card className="overflow-hidden" hover>
                <img src={issue.images[0]} alt="" className="h-40 w-full object-cover" />
                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-civic-600">{issue.id}</span>
                    <StatusBadge status={issue.status} />
                  </div>
                  <h3 className="mt-1.5 line-clamp-1 font-semibold text-slate-900 dark:text-white">{issue.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">{issue.city} · Resolved {formatDate(issue.updatedAt)}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Map preview */}
      <section className="bg-slate-50 py-20 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">See What's Happening Near You</h2>
          <p className="mx-auto mt-2 max-w-lg text-slate-500 dark:text-slate-400">Explore the full interactive civic map with live issue markers across cities.</p>
          <Link to="/map"><Button size="lg" className="mt-6" icon={MapPin}>Open Interactive Map</Button></Link>
        </div>
      </section>

      {/* Why CivicFix */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Why CivicFix</h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {whyCards.map((w) => (
            <Card key={w.title} className="p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-civic-50 text-civic-600 dark:bg-civic-950 dark:text-civic-400">
                <w.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{w.title}</h3>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{w.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-slate-50 py-20 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white">What Citizens Are Saying</h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {testimonials.map((t) => (
              <Card key={t.name} className="p-6">
                <Quote className="h-6 w-6 text-civic-200 dark:text-civic-900" />
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">"{t.text}"</p>
                <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">{t.name}</p>
                <p className="text-xs text-slate-400">{t.role}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Ready to make a difference in your city?</h2>
        <p className="mx-auto mt-3 max-w-lg text-slate-500 dark:text-slate-400">Join thousands of citizens actively improving their neighborhoods, one report at a time.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/register"><Button size="lg">Create Free Account</Button></Link>
          <Link to="/report"><Button size="lg" variant="outline">Report an Issue</Button></Link>
        </div>
      </section>
    </PublicLayout>
  )
}
