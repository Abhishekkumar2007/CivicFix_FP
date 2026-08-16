import React, { forwardRef } from 'react'
import { classNames } from '../../utils/helpers'

const Input = forwardRef(function Input({ label, error, icon: Icon, className = '', id, hint, ...props }, ref) {
  const inputId = id || props.name
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />}
        <input
          id={inputId}
          ref={ref}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={classNames(
            'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors',
            'focus:border-civic-500 focus:ring-2 focus:ring-civic-100',
            'dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-civic-950',
            error ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-slate-300 dark:border-slate-700',
            Icon ? 'pl-10' : '',
            className
          )}
          {...props}
        />
      </div>
      {hint && !error && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
      {error && <p id={`${inputId}-error`} role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
})

export default Input
