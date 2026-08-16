import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { Mail, Lock, LogIn } from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import Card from '../../components/ui/Card'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import { loginSchema } from '../../utils/validators'
import { useAuth } from '../../context/AuthContext'
import { DEMO_ACCOUNTS } from '../../constants'

const roleHome = { CITIZEN: '/dashboard', AUTHORITY: '/authority', ADMIN: '/admin' }

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema) })
  const [serverError, setServerError] = useState('')

  async function onSubmit(data) {
    setServerError('')
    try {
      const user = await login(data.email, data.password)
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`)
      const dest = location.state?.from?.pathname || roleHome[user.role] || '/dashboard'
      navigate(dest, { replace: true })
    } catch (err) {
      setServerError(err.message)
    }
  }

  function fillDemo(acc) {
    setValue('email', acc.email)
    setValue('password', acc.password)
  }

  return (
    <PublicLayout>
      <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Log in to track your civic reports.</p>
        </div>
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input label="Email" type="email" icon={Mail} placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
            <Input label="Password" type="password" icon={Lock} placeholder="••••••••" error={errors.password?.message} {...register('password')} />
            {serverError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{serverError}</p>}
            <Button type="submit" className="w-full" icon={LogIn} loading={isSubmitting}>Log In</Button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
            <p className="mb-3 text-center text-xs font-medium text-slate-400">Quick demo access</p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button key={acc.role} onClick={() => fillDemo(acc)} type="button"
                  className="rounded-lg border border-slate-200 px-2 py-2 text-xs font-medium text-slate-600 hover:border-civic-400 hover:text-civic-600 dark:border-slate-700 dark:text-slate-300">
                  {acc.role}
                </button>
              ))}
            </div>
          </div>
        </Card>
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Don't have an account? <Link to="/register" className="font-medium text-civic-600 hover:underline">Register</Link>
        </p>
      </div>
    </PublicLayout>
  )
}
