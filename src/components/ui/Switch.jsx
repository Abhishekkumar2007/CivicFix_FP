import React from 'react'
import { classNames } from '../../utils/helpers'

export default function Switch({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      {(label || description) && (
        <div>
          {label && <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{label}</p>}
          {description && <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>}
        </div>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={classNames(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors',
          checked ? 'bg-civic-600' : 'bg-slate-300 dark:bg-slate-700'
        )}
      >
        <span className={classNames('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-[22px]' : 'translate-x-0.5')} />
      </button>
    </div>
  )
}
