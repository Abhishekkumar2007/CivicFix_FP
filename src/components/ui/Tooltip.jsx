import React, { useState } from 'react'
import { classNames } from '../../utils/helpers'

export default function Tooltip({ children, label, side = 'top' }) {
  const [show, setShow] = useState(false)
  const sides = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  }
  return (
    <span className="relative inline-flex" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)} onFocus={() => setShow(true)} onBlur={() => setShow(false)}>
      {children}
      {show && (
        <span role="tooltip" className={classNames('pointer-events-none absolute z-50 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg dark:bg-slate-700', sides[side])}>
          {label}
        </span>
      )}
    </span>
  )
}
