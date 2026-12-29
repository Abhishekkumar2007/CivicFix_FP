import React from 'react'
import { Link } from 'react-router-dom'
import { Github, Linkedin, Mail } from 'lucide-react'
import Logo from './Logo'

const columns = [
  { title: 'Platform', links: [{ label: 'Explore Issues', to: '/explore' }, { label: 'Interactive Map', to: '/map' }, { label: 'Impact', to: '/impact' }, { label: 'How It Works', to: '/how-it-works' }] },
  { title: 'Account', links: [{ label: 'Login', to: '/login' }, { label: 'Register', to: '/register' }, { label: 'Report an Issue', to: '/report' }] },
  { title: 'Company', links: [{ label: 'About CivicFix', to: '/how-it-works' }, { label: 'Community Guidelines', to: '/how-it-works' }] },
]

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2">
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-slate-500 dark:text-slate-400">
              A civic-tech platform that helps citizens report local infrastructure problems and track them to resolution.
            </p>
            <div className="mt-4 flex gap-3">
              <a href="https://www.linkedin.com/in/abhishek-kumar-9643a1262" aria-label="LinkedIn" className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"><Linkedin className="h-4 w-4" /></a>
              <a href="https://github.com/Abhishekkumar2007" aria-label="GitHub" className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"><Github className="h-4 w-4" /></a>
              <a href="mailto:kumarabhishek81457@gmail.com" aria-label="Email" className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"><Mail className="h-4 w-4" /></a>
            </div>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{col.title}</p>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}><Link to={l.to} className="text-sm text-slate-500 hover:text-civic-600 dark:text-slate-400">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-400 dark:border-slate-800 sm:flex-row">
          <p>© {new Date().getFullYear()} CivicFix. A frontend demo civic-tech platform.</p>
          <p>Built with React, Tailwind CSS & OpenStreetMap.</p>
        </div>
      </div>
    </footer>
  )
}
