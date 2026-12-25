import React, { forwardRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { classNames } from '../../utils/helpers'

const Select = forwardRef(function Select({ label, error, className = '', id, children, placeholder, ...props }, ref) {
  const inputId = id || props.name
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={inputId}
          ref={ref}
          aria-invalid={!!error}
          className={classNames(
            'w-full appearance-none rounded-xl border bg-white px-3.5 py-2.5 pr-9 text-sm text-slate-900 transition-colors',
            'focus:border-civic-500 focus:ring-2 focus:ring-civic-100',
            'dark:bg-slate-900 dark:text-slate-100 dark:focus:ring-civic-950',
            error ? 'border-red-400' : 'border-slate-300 dark:border-slate-700',
            className
          )}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      </div>
      {error && <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
})

export default Select
