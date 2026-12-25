import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Flag, HeartHandshake, Search as SearchIcon, Award, Pencil } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { citizenNav } from '../../components/layout/sidebarConfigs'
import Card from '../../components/ui/Card'
import Avatar from '../../components/ui/Avatar'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { profileSchema } from '../../utils/validators'
import { useAuth } from '../../context/AuthContext'
import { issueService } from '../../services/issueService'
import { CITIES, BADGES } from '../../constants'
import { formatDate } from '../../utils/formatters'
import { classNames } from '../../utils/helpers'

const BADGE_ICONS = { Flag, HeartHandshake, Search: SearchIcon, Award }

function levelFor(score) {
  if (score >= 800) return { level: 'Civic Champion', next: 1200 }
  if (score >= 400) return { level: 'Community Leader', next: 800 }
  if (score >= 150) return { level: 'Active Reporter', next: 400 }
  return { level: 'Newcomer', next: 150 }
}

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [myIssues, setMyIssues] = useState([])
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, city: user.city, bio: user.bio || '' },
  })

  useEffect(() => { issueService.getIssuesByUser(user.id).then(setMyIssues) }, [user.id])

  async function onSubmit(data) {
    await updateUser(data)
    toast.success('Profile updated.')
    setEditing(false)
  }

  const resolved = myIssues.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status)).length
  const score = user.impactScore || 0
  const { level, next } = levelFor(score)
  const progress = Math.min(100, Math.round((score / next) * 100))
  const earnedBadges = user.badges || []

  return (
    <DashboardLayout items={citizenNav} title="My Profile">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <Avatar src={user.avatar} name={user.name} size="xl" />
            <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{user.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
            <p className="mt-1 text-xs text-slate-400">{user.city} · Joined {formatDate(user.joinedAt)}</p>
            {user.bio && <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{user.bio}</p>}
            <Button variant="outline" size="sm" icon={Pencil} className="mt-4" onClick={() => setEditing((e) => !e)}>{editing ? 'Cancel' : 'Edit Profile'}</Button>
          </div>

          {editing && (
            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4 border-t border-slate-100 pt-6 text-left dark:border-slate-800">
              <Input label="Name" error={errors.name?.message} {...register('name')} />
              <Select label="City" error={errors.city?.message} {...register('city')}>
                {CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
              </Select>
              <Textarea label="Bio" rows={3} error={errors.bio?.message} {...register('bio')} />
              <Button type="submit" className="w-full" loading={isSubmitting}>Save Changes</Button>
            </form>
          )}
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Reports', value: myIssues.length },
              { label: 'Resolved', value: resolved },
              { label: 'Upvotes Given', value: score >= 5 ? Math.floor(score / 5) : 0 },
              { label: 'Impact Score', value: score },
            ].map((s) => (
              <Card key={s.label} className="p-4 text-center">
                <p className="text-xl font-bold text-civic-600">{s.value}</p>
                <p className="mt-0.5 text-xs text-slate-400">{s.label}</p>
              </Card>
            ))}
          </div>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 dark:text-white">Civic Impact Score</h3>
              <span className="rounded-full bg-civic-50 px-3 py-1 text-xs font-semibold text-civic-700 dark:bg-civic-950 dark:text-civic-400">{level}</span>
            </div>
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div className="h-full rounded-full bg-civic-600 transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-400">{score} / {next} points to next level</p>
          </Card>

          <Card className="p-6">
            <h3 className="mb-4 font-semibold text-slate-900 dark:text-white">Badges</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {BADGES.map((b) => {
                const earned = earnedBadges.includes(b.id)
                const Icon = BADGE_ICONS[b.icon] || Award
                return (
                  <div key={b.id} className={classNames('flex flex-col items-center gap-2 rounded-xl border p-4 text-center', earned ? 'border-civic-200 bg-civic-50/50 dark:border-civic-900 dark:bg-civic-950/20' : 'border-slate-200 opacity-40 dark:border-slate-800')}>
                    <Icon className={classNames('h-6 w-6', earned ? 'text-civic-600' : 'text-slate-400')} />
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300">{b.name}</p>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
