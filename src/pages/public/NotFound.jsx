import React from 'react'
import { Link } from 'react-router-dom'
import { Construction } from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import Button from '../../components/ui/Button'

export default function NotFound() {
  return (
    <PublicLayout>
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-civic-50 dark:bg-civic-950">
          <Construction className="h-7 w-7 text-civic-600" />
        </div>
        <p className="mt-6 text-6xl font-extrabold text-slate-200 dark:text-slate-800">404</p>
        <h1 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">Looks like this road doesn't exist.</h1>
        <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">The page you're looking for may have been moved or removed.</p>
        <Link to="/"><Button className="mt-6">Return Home</Button></Link>
      </div>
    </PublicLayout>
  )
}
