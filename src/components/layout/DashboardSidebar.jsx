import React from 'react'
import { NavLink } from 'react-router-dom'
import { classNames } from '../../utils/helpers'
import Logo from './Logo'

export default function DashboardSidebar({ items, footer, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5"><Logo /></div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
        {items.map((group, gi) => (
          <div key={gi}>
            {group.title && <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{group.title}</p>}
            <div className="space-y-0.5">
              {group.links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={onNavigate}
                  className={({ isActive }) => classNames(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-civic-50 text-civic-700 dark:bg-civic-950/60 dark:text-civic-400'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60'
                  )}
                >
                  <link.icon className="h-4.5 w-4.5" />
                  {link.label}
                  {link.badge ? (
                    <span className="ml-auto rounded-full bg-civic-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">{link.badge}</span>
                  ) : null}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
      {footer && <div className="border-t border-slate-200 p-3 dark:border-slate-800">{footer}</div>}
    </div>
  )
}
