import React from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Circle, XCircle, RotateCcw } from 'lucide-react'
import { STATUS_META } from '../../constants'
import { formatDateTime } from '../../utils/formatters'
import { classNames } from '../../utils/helpers'

export default function StatusTimeline({ history = [] }) {
  return (
    <ol className="relative space-y-6 pl-2">
      {history.map((item, i) => {
        const isLast = i === history.length - 1
        const isRejected = item.status === 'REJECTED'
        const isReopened = item.status === 'REOPENED'
        const Icon = isRejected ? XCircle : isReopened ? RotateCcw : CheckCircle2
        const meta = STATUS_META[item.status] || { label: item.status, color: 'slate' }

        return (
          <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="relative flex gap-4">
            {!isLast && <span className="absolute left-[15px] top-8 h-full w-px bg-slate-200 dark:bg-slate-800" />}
            <span className={classNames(
              'z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
              isRejected ? 'bg-red-100 text-red-600 dark:bg-red-950' :
              isReopened ? 'bg-orange-100 text-orange-600 dark:bg-orange-950' :
              isLast ? 'bg-civic-600 text-white' : 'bg-green-100 text-green-600 dark:bg-green-950'
            )}>
              <Icon className="h-4 w-4" />
            </span>
            <div className="pb-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{meta.label}</p>
              <p className="text-xs text-slate-400">{formatDateTime(item.date)}</p>
              {item.description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{item.description}</p>}
            </div>
          </motion.li>
        )
      })}
    </ol>
  )
}
