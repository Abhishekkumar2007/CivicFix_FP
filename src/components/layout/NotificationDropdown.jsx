import React from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck, BellOff } from 'lucide-react'
import Dropdown from '../ui/Dropdown'
import { useNotifications } from '../../context/NotificationContext'
import { timeAgo } from '../../utils/formatters'
import { classNames } from '../../utils/helpers'

export default function NotificationDropdown() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()

  return (
    <Dropdown
      trigger={({ open }) => (
        <button aria-label="Notifications" className={classNames('relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800', open && 'bg-slate-100 dark:bg-slate-800')}>
          <Bell className="h-4.5 w-4.5" />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-red-500" />
          )}
        </button>
      )}
      className="w-80 p-0"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Notifications</p>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="flex items-center gap-1 text-xs font-medium text-civic-600 hover:underline">
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </button>
        )}
      </div>
      <div className="max-h-80 overflow-y-auto p-1.5">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <BellOff className="h-5 w-5 text-slate-300" />
            <p className="text-xs text-slate-400">No notifications.</p>
          </div>
        ) : (
          notifications.slice(0, 8).map((n) => (
            <Link
              key={n.id}
              to={n.issueId ? `/issue/${n.issueId}` : '#'}
              onClick={() => !n.read && markAsRead(n.id)}
              className={classNames('block rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-slate-50 dark:hover:bg-slate-800', !n.read && 'bg-civic-50/60 dark:bg-civic-950/30')}
            >
              <p className="text-slate-700 dark:text-slate-300">{n.title}</p>
              <p className="mt-0.5 text-xs text-slate-400">{timeAgo(n.createdAt)}</p>
            </Link>
          ))
        )}
      </div>
      <Link to="/dashboard/notifications" className="block border-t border-slate-100 px-3 py-2.5 text-center text-xs font-medium text-civic-600 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800">
        View all notifications
      </Link>
    </Dropdown>
  )
}
