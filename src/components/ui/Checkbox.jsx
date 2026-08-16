import React from 'react'
import { Check } from 'lucide-react'
import { classNames } from '../../utils/helpers'

export default function Checkbox({ checked, onChange, label, className = '', id }) {
  return (
    <label htmlFor={id} className={classNames('inline-flex cursor-pointer items-center gap-2 select-none', className)}>
      <span className="relative inline-flex h-5 w-5 items-center justify-center">
        <input id={id} type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
        <span className="h-5 w-5 rounded-md border-2 border-slate-300 bg-white transition-colors peer-checked:border-civic-600 peer-checked:bg-civic-600 dark:border-slate-600 dark:bg-slate-900" />
        <Check className="pointer-events-none absolute h-3.5 w-3.5 text-white opacity-0 peer-checked:opacity-100" />
      </span>
      {label && <span className="text-sm text-slate-700 dark:text-slate-300">{label}</span>}
    </label>
  )
}
