import React, { useEffect, useState } from 'react'
import { Building2, Plus, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { departmentService } from '../../services/departmentService'
import { categoryService } from '../../services/categoryService'
import { issueService } from '../../services/issueService'

export default function AdminDepartments() {
  const [departments, setDepartments] = useState([])
  const [categories, setCategories] = useState([])
  const [counts, setCounts] = useState({})
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [form, setForm] = useState({ name: '', head: '', categories: [] })
  const [saving, setSaving] = useState(false)

  async function load() {
    try {
      const [savedDepartments, savedCategories, issues] = await Promise.all([departmentService.getAll(), categoryService.getAll(), issueService.getIssues()])
      setDepartments(savedDepartments)
      setCategories(savedCategories.filter((category) => category.enabled))
      const nextCounts = {}
      issues.forEach((issue) => { if (issue.department) nextCounts[issue.department] = (nextCounts[issue.department] || 0) + 1 })
      setCounts(nextCounts)
    } catch (error) { toast.error(error.message) }
  }
  useEffect(() => { load() }, [])

  function openAdd() { setEditing(null); setForm({ name: '', head: '', categories: [] }); setModalOpen(true) }
  function openEdit(department) { setEditing(department); setForm({ name: department.name, head: department.head || '', categories: department.categories || [] }); setModalOpen(true) }
  function toggleCategory(categoryId) {
    setForm((current) => ({ ...current, categories: current.categories.includes(categoryId) ? current.categories.filter((id) => id !== categoryId) : [...current.categories, categoryId] }))
  }
  async function saveDepartment(event) {
    event.preventDefault()
    if (form.name.trim().length < 2) { toast.error('Enter a department name.'); return }
    setSaving(true)
    try {
      if (editing) await departmentService.update(editing.id, form)
      else await departmentService.create(form)
      toast.success(editing ? 'Department updated.' : 'Department added.')
      setModalOpen(false)
      await load()
    } catch (error) { toast.error(error.message) }
    finally { setSaving(false) }
  }
  async function deleteDepartment() {
    try {
      await departmentService.remove(confirmDelete)
      setDepartments((current) => current.filter((department) => department.id !== confirmDelete))
      toast.success('Department deleted.')
    } catch (error) { toast.error(error.message) }
    setConfirmDelete(null)
  }

  return (
    <DashboardLayout items={adminNav} title="Departments">
      <div className="mb-6 flex justify-end"><Button icon={Plus} onClick={openAdd}>Add Department</Button></div>
      {departments.length === 0 ? (
        <Card className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">No departments yet. Add the departments that handle reports in your municipality.</Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((department) => (
            <Card key={department.id} className="p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-civic-50 text-civic-600 dark:bg-civic-950 dark:text-civic-400"><Building2 className="h-5 w-5" /></div>
              <p className="mt-3 font-semibold text-slate-900 dark:text-white">{department.name}</p>
              {department.head && <p className="text-xs text-slate-400">Contact: {department.head}</p>}
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{counts[department.id] || 0} issues handled</p>
              {!!department.categories?.length && <div className="mt-3 flex flex-wrap gap-1.5">{department.categories.map((categoryId) => <span key={categoryId} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">{categories.find((category) => category.id === categoryId)?.name || categoryId}</span>)}</div>}
              <div className="mt-4 flex gap-2"><Button size="sm" variant="outline" icon={Pencil} onClick={() => openEdit(department)}>Edit</Button><Button size="sm" variant="danger" icon={Trash2} onClick={() => setConfirmDelete(department.id)}>Delete</Button></div>
            </Card>
          ))}
        </div>
      )}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Department' : 'Add Department'} footer={<><Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={saveDepartment} loading={saving}>{editing ? 'Save Changes' : 'Add Department'}</Button></>}>
        <form onSubmit={saveDepartment} className="space-y-4">
          <Input label="Department name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          <Input label="Department contact (optional)" value={form.head} onChange={(event) => setForm((current) => ({ ...current, head: event.target.value }))} />
          <fieldset><legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">Handled categories</legend><div className="grid grid-cols-2 gap-2">{categories.map((category) => <label key={category.id} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><input type="checkbox" checked={form.categories.includes(category.id)} onChange={() => toggleCategory(category.id)} />{category.name}</label>)}</div></fieldset>
        </form>
      </Modal>
      <ConfirmDialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={deleteDepartment} title="Delete Department" description="This removes the department configuration from the database." confirmLabel="Delete" danger />
    </DashboardLayout>
  )
}
