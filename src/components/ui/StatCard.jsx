import React from 'react'
import { motion } from 'framer-motion'
import { classNames } from '../../utils/helpers'
import { useCountUp } from '../../hooks/useCountUp'

export default function StatCard({ label, value, icon: Icon, trend, trendLabel, color = 'civic', suffix = '' }) {
  const numeric = typeof value === 'number'
  const animated = useCountUp(numeric ? value : 0, 1000, numeric)
  const colorMap = {
    civic: 'bg-civic-50 text-civic-600 dark:bg-civic-950 dark:text-civic-400',
    green: 'bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400',
    red: 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400',
    purple: 'bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400',
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
        {Icon && (
          <span className={classNames('flex h-9 w-9 items-center justify-center rounded-xl', colorMap[color])}>
            <Icon className="h-4.5 w-4.5" />
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        {numeric ? animated.toLocaleString('en-IN') : value}{suffix}
      </p>
      {trendLabel && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{trendLabel}</p>}
    </motion.div>
  )
}
