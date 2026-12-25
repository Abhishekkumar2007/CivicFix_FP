import React, { useEffect, useState, useMemo } from 'react'
import { toast } from 'sonner'
import { UserCheck, UserX, Shield } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import SearchBar from '../../components/common/SearchBar'
import Select from '../../components/ui/Select'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Pagination from '../../components/ui/Pagination'
import { TableRowSkeleton } from '../../components/ui/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { userService } from '../../services/userService'
import { departmentService } from '../../services/departmentService'
import { useDebounce } from '../../hooks/useDebounce'
import { paginate } from '../../utils/helpers'
import { formatDate } from '../../utils/formatters'

const PAGE_SIZE = 10

export default function AdminUsers() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebounce(search, 300)

  async function load() {
    setLoading(true)
    const data = await userService.getUsers()
    setUsers(data)
    setLoading(false)
  }
  useEffect(() => { load() }, [])
  useEffect(() => { departmentService.getAll().then(setDepartments).catch((error) => toast.error(error.message)) }, [])

  const filtered = useMemo(() => {
    let result = users
    if (role) result = result.filter((u) => u.role === role)
    if (status) result = result.filter((u) => u.status === status)
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    }
    return result
  }, [users, role, status, debouncedSearch])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1
  const paged = paginate(filtered, page, PAGE_SIZE)

  async function toggleSuspend(u) {
    const newStatus = u.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED'
    await userService.updateUser(u.id, { status: newStatus }, currentUser.name)
    toast.success(`${u.name} ${newStatus === 'SUSPENDED' ? 'suspended' : 'activated'}.`)
    load()
  }

  async function changeRole(u, newRole) {
    await userService.updateUser(u.id, { role: newRole }, currentUser.name)
    toast.success(`${u.name}'s role updated to ${newRole}.`)
    load()
  }

  async function changeDepartment(u, department) {
    await userService.updateUser(u.id, { department: department || null }, currentUser.name)
    toast.success(`${u.name}'s department updated.`)
    load()
  }

  return (
    <DashboardLayout items={adminNav} title="User Management">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <SearchBar value={search} onChange={setSearch} placeholder="Search users by name or email…" className="flex-1" />
        <Select value={role} onChange={(e) => { setRole(e.target.value); setPage(1) }} placeholder="All Roles" className="sm:w-40">
          <option value="CITIZEN">Citizen</option><option value="AUTHORITY">Authority</option><option value="ADMIN">Admin</option>
        </Select>
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} placeholder="All Statuses" className="sm:w-40">
          <option value="ACTIVE">Active</option><option value="SUSPENDED">Suspended</option>
        </Select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role / Department</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
              {loading ? Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={5} />) : paged.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar src={u.avatar} name={u.name} size="sm" />
                      <div><p className="font-medium text-slate-800 dark:text-slate-200">{u.name}</p><p className="text-xs text-slate-400">{u.email}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select value={u.role} onChange={(e) => changeRole(u, e.target.value)} className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900">
                      <option value="CITIZEN">Citizen</option><option value="AUTHORITY">Authority</option><option value="ADMIN">Admin</option>
                    </select>
                    {u.role === 'AUTHORITY' && <select aria-label={`Department for ${u.name}`} value={u.department || ''} onChange={(e) => changeDepartment(u, e.target.value)} className="mt-2 block max-w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"><option value="">Unassigned department</option>{departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select>}
                  </td>
                  <td className="px-4 py-3"><Badge color={u.status === 'ACTIVE' ? 'green' : 'red'}>{u.status}</Badge></td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{formatDate(u.joinedAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant={u.status === 'ACTIVE' ? 'danger' : 'success'} icon={u.status === 'ACTIVE' ? UserX : UserCheck} onClick={() => toggleSuspend(u)}>
                      {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-6"><Pagination page={page} totalPages={totalPages} onChange={setPage} /></div>
    </DashboardLayout>
  )
}
