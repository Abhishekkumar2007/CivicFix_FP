import React from 'react'
import { Link } from 'react-router-dom'
import { Search, FileText, Activity, CheckCircle2, ShieldCheck, Users2, Building2 } from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'

const steps = [
  { num: '01', title: 'Spot a Problem', desc: 'Notice a pothole, broken streetlight, garbage pile, or any civic issue in your neighborhood that needs attention.', icon: Search },
  { num: '02', title: 'Report It', desc: 'Open CivicFix, select a category, add photos and a description, pin the exact location, and submit — it takes under two minutes.', icon: FileText },
  { num: '03', title: 'Track Progress', desc: 'Your report moves through a transparent workflow: Verified → Assigned → In Progress → Resolved. You get notified at every step.', icon: Activity },
  { num: '04', title: 'See It Fixed', desc: 'Once resolved, you can confirm the fix or reopen the issue if the problem persists. Your impact score grows with every report.', icon: CheckCircle2 },
]

const roles = [
  { icon: Users2, title: 'Citizens', desc: 'Report issues, upvote what matters, follow progress, and earn recognition for civic participation.' },
  { icon: Building2, title: 'Authorities', desc: 'Manage assigned issues, update statuses, upload resolution proof, and track departmental performance.' },
  { icon: ShieldCheck, title: 'Administrators', desc: 'Oversee the entire platform — users, categories, departments, analytics, and audit trails.' },
]

export default function HowItWorks() {
  return (
    <PublicLayout>
      <section className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">How CivicFix Works</h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-500 dark:text-slate-400">
          A simple, transparent workflow connects citizens directly to the departments responsible for fixing local problems.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {steps.map((s) => (
            <Card key={s.num} className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <span className="text-3xl font-extrabold text-civic-100 dark:text-civic-900">{s.num}</span>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-civic-50 text-civic-600 dark:bg-civic-950 dark:text-civic-400">
                  <s.icon className="h-6 w-6" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{s.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-16 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">Who Uses CivicFix</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {roles.map((r) => (
              <Card key={r.title} className="p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-civic-50 text-civic-600 dark:bg-civic-950 dark:text-civic-400">
                  <r.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{r.title}</h3>
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{r.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Ready to report your first issue?</h2>
        <Link to="/report"><Button size="lg" className="mt-6">Report an Issue</Button></Link>
      </section>
    </PublicLayout>
  )
}
