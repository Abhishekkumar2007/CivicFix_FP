import React from 'react'
import { classNames } from '../../utils/helpers'

export default function Tabs({ tabs, active, onChange, className = '' }) {
  return (
    <div className={classNames('flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 dark:bg-slate-800/60', className)} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          role="tab"
          aria-selected={active === tab.value}
          onClick={() => onChange(tab.value)}
          className={classNames(
            'flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap',
            active === tab.value
              ? 'bg-white text-civic-700 shadow-soft dark:bg-slate-900 dark:text-civic-300'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
          )}
        >
          {tab.icon && <tab.icon className="h-4 w-4" />}
          {tab.label}
          {tab.count !== undefined && (
            <span className="rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">{tab.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}
