import React, { useEffect, useState, useMemo } from 'react'
import { Eye } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { authorityNav } from '../../components/layout/sidebarConfigs'
import SearchBar from '../../components/common/SearchBar'
import Select from '../../components/ui/Select'
import IssueTable from '../../components/issues/IssueTable'
import Pagination from '../../components/ui/Pagination'
import Button from '../../components/ui/Button'
import IssueDrawer from '../../components/dashboard/IssueDrawer'
import { useAuth } from '../../context/AuthContext'
import { issueService } from '../../services/issueService'
import { useDebounce } from '../../hooks/useDebounce'
import { paginate } from '../../utils/helpers'
import { ISSUE_STATUS, PRIORITY } from '../../constants'

const PAGE_SIZE = 8

export default function AuthorityIssues() {
  const { user } = useAuth()
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [page, setPage] = useState(1)
  const [active, setActive] = useState(null)
  const debouncedSearch = useDebounce(search, 300)

  async function load() {
    setLoading(true)
    const all = await issueService.getIssues({ search: debouncedSearch, status, priority })
    setIssues(all.filter((i) => i.assignedAuthority === user.id))
    setLoading(false)
  }

  useEffect(() => { load() }, [user, debouncedSearch, status, priority])

  const totalPages = Math.ceil(issues.length / PAGE_SIZE) || 1
  const paged = useMemo(() => paginate(issues, page, PAGE_SIZE), [issues, page])

  return (
    <DashboardLayout items={authorityNav} title="Issue Management">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <SearchBar value={search} onChange={setSearch} placeholder="Search assigned issues…" className="flex-1" />
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} placeholder="All Statuses" className="sm:w-44">
          {Object.keys(ISSUE_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </Select>
        <Select value={priority} onChange={(e) => { setPriority(e.target.value); setPage(1) }} placeholder="All Priorities" className="sm:w-40">
          {Object.keys(PRIORITY).map((p) => <option key={p} value={p}>{p}</option>)}
        </Select>
      </div>

      <IssueTable issues={paged} loading={loading} actions={(issue) => (
        <Button size="sm" variant="outline" icon={Eye} onClick={() => setActive(issue)}>Manage</Button>
      )} />
      <div className="mt-6"><Pagination page={page} totalPages={totalPages} onChange={setPage} /></div>

      <IssueDrawer issue={active} onClose={() => setActive(null)} onUpdated={load} actorName={user.name} />
    </DashboardLayout>
  )
}
