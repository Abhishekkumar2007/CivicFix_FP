import React, { forwardRef } from 'react'
import { classNames } from '../../utils/helpers'

const Textarea = forwardRef(function Textarea({ label, error, className = '', id, rows = 4, hint, ...props }, ref) {
  const inputId = id || props.name
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        ref={ref}
        rows={rows}
        aria-invalid={!!error}
        className={classNames(
          'w-full resize-none rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors',
          'focus:border-civic-500 focus:ring-2 focus:ring-civic-100',
          'dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-civic-950',
          error ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-slate-300 dark:border-slate-700',
          className
        )}
        {...props}
      />
      {hint && !error && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
})

export default Textarea
