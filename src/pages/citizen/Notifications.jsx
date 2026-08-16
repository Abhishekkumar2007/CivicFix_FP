import React from 'react'
import { Link } from 'react-router-dom'
import { CheckCheck, Trash2, BellOff } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { citizenNav } from '../../components/layout/sidebarConfigs'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import { useNotifications } from '../../context/NotificationContext'
import { timeAgo } from '../../utils/formatters'
import { classNames } from '../../utils/helpers'

export default function Notifications() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, remove } = useNotifications()

  return (
    <DashboardLayout items={citizenNav} title="Notifications">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">{unreadCount} unread notifications</p>
        {unreadCount > 0 && <Button variant="outline" size="sm" icon={CheckCheck} onClick={markAllAsRead}>Mark All Read</Button>}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={BellOff} title="No notifications." description="You'll see updates about your reports here." />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <Card key={n.id} className={classNames('flex items-center justify-between gap-4 p-4', !n.read && 'border-civic-200 bg-civic-50/50 dark:border-civic-900 dark:bg-civic-950/20')}>
              <Link to={n.issueId ? `/issue/${n.issueId}` : '#'} onClick={() => !n.read && markAsRead(n.id)} className="min-w-0 flex-1">
                <p className="text-sm text-slate-700 dark:text-slate-300">{n.title}</p>
                <p className="mt-0.5 text-xs text-slate-400">{timeAgo(n.createdAt)}</p>
              </Link>
              <div className="flex shrink-0 items-center gap-2">
                {!n.read && <button onClick={() => markAsRead(n.id)} className="text-xs font-medium text-civic-600 hover:underline">Mark read</button>}
                <button onClick={() => remove(n.id)} aria-label="Delete notification" className="text-slate-400 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}
