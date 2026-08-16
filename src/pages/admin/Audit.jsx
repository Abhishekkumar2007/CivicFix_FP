import React, { useEffect, useState, useMemo } from 'react'
import { ScrollText } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { adminNav } from '../../components/layout/sidebarConfigs'
import SearchBar from '../../components/common/SearchBar'
import Pagination from '../../components/ui/Pagination'
import EmptyState from '../../components/ui/EmptyState'
import { TableRowSkeleton } from '../../components/ui/Skeleton'
import { auditService } from '../../services/auditService'
import { useDebounce } from '../../hooks/useDebounce'
import { paginate } from '../../utils/helpers'
import { formatDateTime } from '../../utils/formatters'

const PAGE_SIZE = 15

export default function AdminAudit() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => { auditService.getLogs().then((d) => { setLogs(d); setLoading(false) }) }, [])

  const filtered = useMemo(() => {
    if (!debouncedSearch) return logs
    const q = debouncedSearch.toLowerCase()
    return logs.filter((l) => l.action.toLowerCase().includes(q) || l.actor.toLowerCase().includes(q) || l.entity.toLowerCase().includes(q))
  }, [logs, debouncedSearch])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1
  const paged = paginate(filtered, page, PAGE_SIZE)

  return (
    <DashboardLayout items={adminNav} title="Audit Logs">
      <div className="mb-5"><SearchBar value={search} onChange={setSearch} placeholder="Search by action, actor, or entity…" /></div>

      {!loading && filtered.length === 0 ? (
        <EmptyState icon={ScrollText} title="No audit logs found" description="Platform activity will appear here as it happens." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <tr><th className="px-4 py-3">Action</th><th className="px-4 py-3">Actor</th><th className="px-4 py-3">Entity</th><th className="px-4 py-3">Date & Time</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
                {loading ? Array.from({ length: 6 }).map((_, i) => <TableRowSkeleton key={i} cols={4} />) : paged.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">{log.action.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{log.actor}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{log.entity || '—'}</td>
                    <td className="px-4 py-3 text-slate-400">{formatDateTime(log.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <div className="mt-6"><Pagination page={page} totalPages={totalPages} onChange={setPage} /></div>
    </DashboardLayout>
  )
}
