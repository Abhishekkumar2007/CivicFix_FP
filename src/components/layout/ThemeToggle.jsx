import React from 'react'
import { Sun, Moon, Monitor } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { classNames } from '../../utils/helpers'

export default function ThemeToggle({ compact = false }) {
  const { preference, setTheme } = useTheme()
  const options = [
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'system', icon: Monitor, label: 'System' },
  ]
  return (
    <div className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-800 dark:bg-slate-900">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => setTheme(opt.value)}
          aria-label={`${opt.label} theme`}
          aria-pressed={preference === opt.value}
          className={classNames(
            'flex h-7 w-7 items-center justify-center rounded-md transition-colors',
            preference === opt.value ? 'bg-white text-civic-600 shadow-soft dark:bg-slate-800 dark:text-civic-400' : 'text-slate-400 hover:text-slate-600'
          )}
        >
          <opt.icon className="h-3.5 w-3.5" />
        </button>
      ))}
    </div>
  )
}
