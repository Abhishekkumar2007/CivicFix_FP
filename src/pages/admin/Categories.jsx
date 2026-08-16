import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Construction, Route, Lightbulb, Trash2 as Trash2Icon, Droplets, Waves, CircleDashed, TrafficCone, DoorClosed, Ban, Footprints, MoreHorizontal } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'
import Switch from '../../components/ui/Switch'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { categorySchema } from '../../utils/validators'
import { getStoredData, setStoredData } from '../../utils/storage'
import { STORAGE_KEYS } from '../../constants'
import { issueService } from '../../services/issueService'

const ICONS = { Construction, Route, Lightbulb, Trash2: Trash2Icon, Droplets, Waves, CircleDashed, TrafficCone, DoorClosed, Ban, Footprints, MoreHorizontal }

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [counts, setCounts] = useState({})
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(categorySchema) })

  function load() {
    setCategories(getStoredData(STORAGE_KEYS.CATEGORIES, []))
    issueService.getIssues().then((issues) => {
      const c = {}
      issues.forEach((i) => { c[i.category] = (c[i.category] || 0) + 1 })
      setCounts(c)
    })
  }
  useEffect(() => { load() }, [])

  function openAdd() { setEditing(null); reset({ name: '', icon: 'MoreHorizontal' }); setModalOpen(true) }
  function openEdit(cat) { setEditing(cat); reset({ name: cat.name, icon: cat.icon }); setModalOpen(true) }

  function onSubmit(data) {
    let next
    if (editing) {
      next = categories.map((c) => (c.id === editing.id ? { ...c, ...data } : c))
      toast.success('Category updated.')
    } else {
      const id = data.name.toLowerCase().replace(/\s+/g, '-')
      next = [...categories, { id, name: data.name, icon: data.icon, enabled: true, order: categories.length }]
      toast.success('Category added.')
    }
    setCategories(next)
    setStoredData(STORAGE_KEYS.CATEGORIES, next)
    setModalOpen(false)
  }

  function toggleEnabled(cat) {
    const next = categories.map((c) => (c.id === cat.id ? { ...c, enabled: !c.enabled } : c))
    setCategories(next)
    setStoredData(STORAGE_KEYS.CATEGORIES, next)
  }

  function handleDelete() {
    const next = categories.filter((c) => c.id !== confirmDelete)
    setCategories(next)
    setStoredData(STORAGE_KEYS.CATEGORIES, next)
    toast.success('Category deleted.')
    setConfirmDelete(null)
  }

  return (
    <DashboardLayout items={adminNav} title="Categories">
      <div className="mb-6 flex justify-end"><Button icon={Plus} onClick={openAdd}>Add Category</Button></div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((cat) => {
          const Icon = ICONS[cat.icon] || MoreHorizontal
          return (
            <Card key={cat.id} className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-civic-50 text-civic-600 dark:bg-civic-950 dark:text-civic-400"><Icon className="h-5 w-5" /></div>
                <Switch checked={cat.enabled} onChange={() => toggleEnabled(cat)} />
              </div>
              <p className="mt-3 font-semibold text-slate-900 dark:text-white">{cat.name}</p>
              <p className="text-xs text-slate-400">{counts[cat.id] || 0} reports</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" icon={Pencil} onClick={() => openEdit(cat)}>Edit</Button>
                <Button size="sm" variant="danger" icon={Trash2} onClick={() => setConfirmDelete(cat.id)}>Delete</Button>
              </div>
            </Card>
          )
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Category' : 'Add Category'}
        footer={<><Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>{editing ? 'Save Changes' : 'Add Category'}</Button></>}>
        <div className="space-y-4">
          <Input label="Category Name" error={errors.name?.message} {...register('name')} />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Icon</label>
            <select {...register('icon')} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900">
              {Object.keys(ICONS).map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={handleDelete} title="Delete Category" description="Existing issues in this category will keep their category tag but it will no longer appear in filters." confirmLabel="Delete" danger />
    </DashboardLayout>
  )
}
