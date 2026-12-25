import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Pencil } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { authorityNav } from '../../components/layout/sidebarConfigs'
import Card from '../../components/ui/Card'
import Avatar from '../../components/ui/Avatar'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import Button from '../../components/ui/Button'
import { profileSchema } from '../../utils/validators'
import { useAuth } from '../../context/AuthContext'
import { issueService } from '../../services/issueService'
import { departmentService } from '../../services/departmentService'
import { formatDate } from '../../utils/formatters'

export default function AuthorityProfile() {
  const { user, updateUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [stats, setStats] = useState({ assigned: 0, resolved: 0 })
  const [departments, setDepartments] = useState([])
  const dept = departments.find((d) => d.id === user.department)
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name, city: user.city, bio: user.bio || '' } })

  useEffect(() => {
    departmentService.getAll().then(setDepartments)
    issueService.getIssues().then((all) => {
      const mine = all.filter((i) => i.assignedAuthority === user.id)
      setStats({ assigned: mine.length, resolved: mine.filter((i) => ['RESOLVED', 'CLOSED'].includes(i.status)).length })
    })
  }, [user.id])

  async function onSubmit(data) {
    await updateUser(data)
    toast.success('Profile updated.')
    setEditing(false)
  }

  return (
    <DashboardLayout items={authorityNav} title="Authority Profile">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <Avatar src={user.avatar} name={user.name} size="xl" />
            <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{user.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
            <p className="mt-1 text-xs text-slate-400">{dept?.name} · Since {formatDate(user.joinedAt)}</p>
            <Button variant="outline" size="sm" icon={Pencil} className="mt-4" onClick={() => setEditing((e) => !e)}>{editing ? 'Cancel' : 'Edit Profile'}</Button>
          </div>
          {editing && (
            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4 border-t border-slate-100 pt-6 text-left dark:border-slate-800">
              <Input label="Name" {...register('name')} />
              <Textarea label="Bio" rows={3} {...register('bio')} />
              <Button type="submit" className="w-full" loading={isSubmitting}>Save Changes</Button>
            </form>
          )}
        </Card>
        <div className="grid grid-cols-2 gap-4 lg:col-span-2 lg:content-start">
          <Card className="p-5 text-center"><p className="text-2xl font-bold text-civic-600">{stats.assigned}</p><p className="mt-1 text-xs text-slate-400">Assigned Issues</p></Card>
          <Card className="p-5 text-center"><p className="text-2xl font-bold text-green-600">{stats.resolved}</p><p className="mt-1 text-xs text-slate-400">Resolved Issues</p></Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
