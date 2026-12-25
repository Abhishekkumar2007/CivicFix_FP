import React from 'react'
import { Link } from 'react-router-dom'
import { MapPinned } from 'lucide-react'

export default function Logo({ className = '' }) {
  return (
    <Link to="/" className={`flex items-center gap-2 font-extrabold tracking-tight text-slate-900 dark:text-white ${className}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-civic-600 text-white">
        <MapPinned className="h-4.5 w-4.5" />
      </span>
      <span className="text-lg">CivicFix</span>
    </Link>
  )
}
