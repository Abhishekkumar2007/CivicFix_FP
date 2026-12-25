import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowBigUp, MessageSquare, MapPin, Calendar } from 'lucide-react'
import StatusBadge from '../ui/StatusBadge'
import PriorityBadge from '../ui/PriorityBadge'
import { CATEGORIES } from '../../constants'
import { formatDate } from '../../utils/formatters'
import { classNames } from '../../utils/helpers'

export default function IssueCard({ issue, view = 'grid' }) {
  const category = CATEGORIES.find((c) => c.id === issue.category)

  if (view === 'list') {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Link to={`/issue/${issue.id}`} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-3 transition-all hover:shadow-card dark:border-slate-800 dark:bg-slate-900">
          <img src={issue.images[0]} alt="" className="h-24 w-24 shrink-0 rounded-xl object-cover sm:h-28 sm:w-32" loading="lazy" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-civic-600 dark:text-civic-400">{issue.id}</span>
              <PriorityBadge priority={issue.priority} />
              <StatusBadge status={issue.status} />
            </div>
            <h3 className="mt-1.5 truncate font-semibold text-slate-900 dark:text-white">{issue.title}</h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <MapPin className="h-3.5 w-3.5" /> {issue.address}, {issue.city}
            </p>
            <div className="mt-2 flex items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1"><ArrowBigUp className="h-3.5 w-3.5" /> {issue.upvotes}</span>
              <span className="flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" /> {issue.commentCount}</span>
              <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {formatDate(issue.reportedAt)}</span>
              {category && <span>{category.name}</span>}
            </div>
          </div>
        </Link>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Link to={`/issue/${issue.id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="relative h-40 overflow-hidden">
          <img src={issue.images[0]} alt="" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
          <div className="absolute left-2.5 top-2.5"><PriorityBadge priority={issue.priority} /></div>
          <div className="absolute right-2.5 top-2.5"><StatusBadge status={issue.status} /></div>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="font-mono font-semibold text-civic-600 dark:text-civic-400">{issue.id}</span>
            <span>·</span>
            <span>{issue.categoryName || category?.name || issue.category}</span>
          </div>
          <h3 className="mt-1.5 line-clamp-2 font-semibold text-slate-900 dark:text-white">{issue.title}</h3>
          <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <MapPin className="h-3.5 w-3.5 shrink-0" /> <span className="truncate">{issue.city}, {issue.state}</span>
          </p>
          <div className="mt-auto flex items-center justify-between pt-3 text-xs text-slate-400">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1"><ArrowBigUp className="h-3.5 w-3.5" /> {issue.upvotes}</span>
              <span className="flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" /> {issue.commentCount}</span>
            </div>
            <span>{formatDate(issue.reportedAt)}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
