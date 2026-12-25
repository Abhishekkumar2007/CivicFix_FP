import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(10, 'Password must be at least 10 characters'),
  confirmPassword: z.string().min(10, 'Please confirm your password'),
  city: z.string().min(1, 'Please select your city'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export const issueDetailsSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(120, 'Title is too long'),
  description: z.string().min(20, 'Description must be at least 20 characters').max(1000, 'Description is too long'),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], { errorMap: () => ({ message: 'Please select a severity level' }) }),
})

export const commentSchema = z.object({
  text: z.string().min(2, 'Comment is too short').max(500, 'Comment must be under 500 characters'),
})

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  city: z.string().min(1, 'City is required'),
  bio: z.string().max(200, 'Bio must be under 200 characters').optional().or(z.literal('')),
})

export const categorySchema = z.object({
  name: z.string().min(2, 'Category name is required'),
  icon: z.string().min(1, 'Icon is required'),
})

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
export const MAX_IMAGE_SIZE_MB = 5

export function validateImageFile(file) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPG, PNG and WEBP images are allowed.'
  }
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
    return `Image must be smaller than ${MAX_IMAGE_SIZE_MB}MB.`
  }
  return null
}
