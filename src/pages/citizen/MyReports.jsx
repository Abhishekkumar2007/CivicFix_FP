import React, { useEffect, useState, useMemo } from 'react'
import { Eye } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { citizenNav } from '../../components/layout/sidebarConfigs'
import SearchBar from '../../components/common/SearchBar'
import Select from '../../components/ui/Select'
import IssueTable from '../../components/issues/IssueTable'
import Pagination from '../../components/ui/Pagination'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { issueService } from '../../services/issueService'
import { useDebounce } from '../../hooks/useDebounce'
import { paginate } from '../../utils/helpers'
import { ISSUE_STATUS } from '../../constants'

const PAGE_SIZE = 8

export default function MyReports() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => {
    setLoading(true)
    issueService.getIssuesByUser(user.id).then((data) => { setIssues(data); setLoading(false) })
  }, [user])

  const filtered = useMemo(() => {
    let result = issues
    if (status) result = result.filter((i) => i.status === status)
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter((i) => i.title.toLowerCase().includes(q) || i.id.toLowerCase().includes(q))
    }
    if (sortBy === 'oldest') result = [...result].sort((a, b) => new Date(a.reportedAt) - new Date(b.reportedAt))
    else result = [...result].sort((a, b) => new Date(b.reportedAt) - new Date(a.reportedAt))
    return result
  }, [issues, status, debouncedSearch, sortBy])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1
  const paged = paginate(filtered, page, PAGE_SIZE)

  return (
    <DashboardLayout items={citizenNav} title="My Reports">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <SearchBar value={search} onChange={setSearch} placeholder="Search your reports…" className="flex-1" />
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} placeholder="All Statuses" className="sm:w-48">
          {Object.keys(ISSUE_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </Select>
        <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="sm:w-40">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </Select>
      </div>

      <IssueTable
        issues={paged}
        loading={loading}
        actions={(issue) => (
          <Button size="sm" variant="outline" icon={Eye} onClick={() => navigate(`/issue/${issue.id}`)}>View</Button>
        )}
      />
      <div className="mt-6"><Pagination page={page} totalPages={totalPages} onChange={setPage} /></div>
    </DashboardLayout>
  )
}
