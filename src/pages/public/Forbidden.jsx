import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import Button from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'

const roleHome = { CITIZEN: '/dashboard', AUTHORITY: '/authority', ADMIN: '/admin' }

export default function Forbidden() {
  const { user } = useAuth()
  const navigate = useNavigate()
  return (
    <PublicLayout>
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950">
          <ShieldAlert className="h-7 w-7 text-red-500" />
        </div>
        <p className="mt-6 text-6xl font-extrabold text-slate-200 dark:text-slate-800">403</p>
        <h1 className="mt-2 text-xl font-bold text-slate-900 dark:text-white">You don't have permission to access this area.</h1>
        <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">This section is restricted to a different account role.</p>
        <Button className="mt-6" onClick={() => navigate(user ? (roleHome[user.role] || '/') : '/login')}>
          {user ? 'Go to Dashboard' : 'Go to Login'}
        </Button>
      </div>
    </PublicLayout>
  )
}
