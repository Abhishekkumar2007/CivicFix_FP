import React, { useEffect, useState, useMemo } from 'react'
import { toast } from 'sonner'
import { Eye, Trash2, CheckSquare } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import SearchBar from '../../components/common/SearchBar'
import Select from '../../components/ui/Select'
import IssueTable from '../../components/issues/IssueTable'
import Pagination from '../../components/ui/Pagination'
import Button from '../../components/ui/Button'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import IssueDrawer from '../../components/dashboard/IssueDrawer'
import { useAuth } from '../../context/AuthContext'
import { issueService } from '../../services/issueService'
import { useDebounce } from '../../hooks/useDebounce'
import { paginate } from '../../utils/helpers'
import { ISSUE_STATUS, PRIORITY } from '../../constants'

const PAGE_SIZE = 10

export default function AdminIssues() {
  const { user } = useAuth()
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [page, setPage] = useState(1)
  const [active, setActive] = useState(null)
  const [selected, setSelected] = useState([])
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [confirmBulk, setConfirmBulk] = useState(false)
  const debouncedSearch = useDebounce(search, 300)

  async function load() {
    setLoading(true)
    const data = await issueService.getIssues({ search: debouncedSearch, status, priority })
    setIssues(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [debouncedSearch, status, priority])

  const totalPages = Math.ceil(issues.length / PAGE_SIZE) || 1
  const paged = useMemo(() => paginate(issues, page, PAGE_SIZE), [issues, page])

  function toggleSelect(id) { setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])) }
  function toggleSelectAll() { setSelected(selected.length === paged.length ? [] : paged.map((i) => i.id)) }

  async function handleDelete() {
    await issueService.deleteIssue(confirmDelete, user.name)
    toast.success('Issue deleted.')
    setConfirmDelete(null)
    load()
  }

  async function handleBulkResolve() {
    await issueService.bulkUpdate(selected, { status: 'RESOLVED' }, user.name)
    toast.success(`${selected.length} issues marked resolved.`)
    setSelected([])
    setConfirmBulk(false)
    load()
  }

  return (
    <DashboardLayout items={adminNav} title="Issue Management">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <SearchBar value={search} onChange={setSearch} placeholder="Search all issues…" className="flex-1" />
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} placeholder="All Statuses" className="sm:w-44">
          {Object.keys(ISSUE_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </Select>
        <Select value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1) }} placeholder="All Priorities" className="sm:w-40">
          {Object.keys(PRIORITY).map((p) => <option key={p} value={p}>{p}</option>)}
        </Select>
      </div>

      {selected.length > 0 && (
        <div className="mb-4 flex items-center justify-between rounded-xl bg-civic-50 px-4 py-2.5 text-sm dark:bg-civic-950/40">
          <span className="font-medium text-civic-700 dark:text-civic-400">{selected.length} selected</span>
          <Button size="sm" icon={CheckSquare} onClick={() => setConfirmBulk(true)}>Bulk Resolve</Button>
        </div>
      )}

      <IssueTable
        issues={paged} loading={loading} selectable selected={selected} onToggleSelect={toggleSelect} onToggleSelectAll={toggleSelectAll}
        actions={(issue) => (
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" icon={Eye} onClick={() => setActive(issue)}>Manage</Button>
            <Button size="sm" variant="danger" icon={Trash2} onClick={() => setConfirmDelete(issue.id)}>Delete</Button>
          </div>
        )}
      />
      <div className="mt-6"><Pagination page={page} totalPages={totalPages} onChange={setPage} /></div>

      <IssueDrawer issue={active} onClose={() => setActive(null)} onUpdated={load} actorName={user.name} allowAssign allowPriority />
      <ConfirmDialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)} onConfirm={handleDelete} title="Delete Issue" description="This will permanently remove the issue and its history. This action cannot be undone." confirmLabel="Delete" danger />
      <ConfirmDialog open={confirmBulk} onClose={() => setConfirmBulk(false)} onConfirm={handleBulkResolve} title="Bulk Resolve Issues" description={`Mark ${selected.length} selected issues as Resolved?`} confirmLabel="Resolve All" />
    </DashboardLayout>
  )
}
