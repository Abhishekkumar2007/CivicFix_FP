import React from 'react'
import { classNames } from '../../utils/helpers'
import { initials } from '../../utils/formatters'

const SIZES = { sm: 'h-7 w-7 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg', xl: 'h-20 w-20 text-2xl' }

export default function Avatar({ src, name = '', size = 'md', className = '' }) {
  return (
    <span className={classNames('inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-civic-100 font-semibold text-civic-700 dark:bg-civic-950 dark:text-civic-300', SIZES[size], className)}>
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        initials(name)
      )}
    </span>
  )
}
