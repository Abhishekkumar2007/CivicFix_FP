import React from 'react'
import { classNames } from '../../utils/helpers'

export default function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={classNames(
        'rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900',
        hover && 'transition-all hover:shadow-card hover:-translate-y-0.5',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
