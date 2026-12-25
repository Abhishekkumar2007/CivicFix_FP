import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Mail, Lock, User, UserPlus } from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import Card from '../../components/ui/Card'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { registerSchema } from '../../utils/validators'
import { useAuth } from '../../context/AuthContext'
import { CITIES } from '../../constants'

export default function Register() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(registerSchema) })
  const [serverError, setServerError] = useState('')

  async function onSubmit(data) {
    setServerError('')
    try {
      const user = await registerUser(data)
      toast.success(`Welcome to CivicFix, ${user.name.split(' ')[0]}!`)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setServerError(err.message)
    }
  }

  return (
    <PublicLayout>
      <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Create your account</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Start reporting and tracking civic issues today.</p>
        </div>
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input label="Full Name" icon={User} placeholder="Aarav Sharma" error={errors.name?.message} {...register('name')} />
            <Input label="Email" type="email" icon={Mail} placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
            <Select label="City" placeholder="Select your city" error={errors.city?.message} {...register('city')}>
              {CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </Select>
            <Input label="Password" type="password" icon={Lock} placeholder="••••••••" error={errors.password?.message} {...register('password')} />
            <Input label="Confirm Password" type="password" icon={Lock} placeholder="••••••••" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
            {serverError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{serverError}</p>}
            <Button type="submit" className="w-full" icon={UserPlus} loading={isSubmitting}>Create Account</Button>
          </form>
        </Card>
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account? <Link to="/login" className="font-medium text-civic-600 hover:underline">Log in</Link>
        </p>
      </div>
    </PublicLayout>
  )
}
