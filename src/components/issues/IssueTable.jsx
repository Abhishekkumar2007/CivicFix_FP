import React from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import StatusBadge from '../ui/StatusBadge'
import PriorityBadge from '../ui/PriorityBadge'
import { CATEGORIES } from '../../constants'
import { formatDate } from '../../utils/formatters'
import { TableRowSkeleton } from '../ui/Skeleton'
import EmptyState from '../ui/EmptyState'
import { Inbox } from 'lucide-react'

export default function IssueTable({ issues, loading, actions, selectable = false, selected = [], onToggleSelect, onToggleSelectAll }) {
  const categoryName = (issue) => issue.categoryName || CATEGORIES.find((c) => c.id === issue.category)?.name || issue.category

  if (!loading && issues.length === 0) {
    return <EmptyState icon={Inbox} title="No issues found" description="Try adjusting your filters or search terms." />
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
            <tr>
              {selectable && (
                <th className="px-4 py-3">
                  <input type="checkbox" aria-label="Select all" onChange={onToggleSelectAll} checked={issues.length > 0 && selected.length === issues.length} />
                </th>
              )}
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Issue</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              {actions && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <TableRowSkeleton key={i} cols={selectable ? 8 : 7} />)
            ) : (
              issues.map((issue) => (
                <tr key={issue.id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  {selectable && (
                    <td className="px-4 py-3">
                      <input type="checkbox" checked={selected.includes(issue.id)} onChange={() => onToggleSelect(issue.id)} aria-label={`Select ${issue.id}`} />
                    </td>
                  )}
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-civic-600 dark:text-civic-400">{issue.id}</td>
                  <td className="max-w-xs px-4 py-3">
                    <Link to={`/issue/${issue.id}`} className="line-clamp-1 font-medium text-slate-800 hover:text-civic-600 dark:text-slate-200">{issue.title}</Link>
                    <p className="text-xs text-slate-400">{issue.city}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{categoryName(issue)}</td>
                  <td className="px-4 py-3"><PriorityBadge priority={issue.priority} /></td>
                  <td className="px-4 py-3"><StatusBadge status={issue.status} /></td>
                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{formatDate(issue.reportedAt)}</td>
                  {actions && <td className="px-4 py-3 text-right">{actions(issue)}</td>}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="p-4"><div className="h-4 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" /></div>)
        ) : (
          issues.map((issue) => (
            <div key={issue.id} className="flex items-start gap-3 p-4">
              {selectable && <input type="checkbox" className="mt-1" checked={selected.includes(issue.id)} onChange={() => onToggleSelect(issue.id)} aria-label={`Select ${issue.id}`} />}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-civic-600 dark:text-civic-400">{issue.id}</span>
                  <Link to={`/issue/${issue.id}`} aria-label="View issue" className="text-slate-400"><Eye className="h-4 w-4" /></Link>
                </div>
                <Link to={`/issue/${issue.id}`} className="mt-1 block truncate font-medium text-slate-800 dark:text-slate-200">{issue.title}</Link>
                <p className="text-xs text-slate-400">{categoryName(issue)} · {issue.city} · {formatDate(issue.reportedAt)}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <PriorityBadge priority={issue.priority} />
                  <StatusBadge status={issue.status} />
                </div>
                {actions && <div className="mt-2 flex gap-2">{actions(issue)}</div>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
