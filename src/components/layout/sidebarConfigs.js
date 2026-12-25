import {
  LayoutDashboard, FileText, Bell, User, Settings, ClipboardList, BarChart3, Map,
  Users, ShieldCheck, Tags, Building2, ScrollText,
} from 'lucide-react'

export const citizenNav = [
  { title: 'Overview', links: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/dashboard/reports', label: 'My Reports', icon: FileText },
    { to: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  ] },
  { title: 'Account', links: [
    { to: '/dashboard/profile', label: 'Profile', icon: User },
    { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  ] },
]

export const authorityNav = [
  { title: 'Operations', links: [
    { to: '/authority', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/authority/issues', label: 'Issue Management', icon: ClipboardList },
    { to: '/authority/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/authority/map', label: 'Map', icon: Map },
  ] },
  { title: 'Account', links: [
    { to: '/authority/profile', label: 'Profile', icon: User },
  ] },
]

export const adminNav = [
  { title: 'Overview', links: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  ] },
  { title: 'Management', links: [
    { to: '/admin/issues', label: 'Issues', icon: ClipboardList },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/authorities', label: 'Authorities', icon: ShieldCheck },
    { to: '/admin/categories', label: 'Categories', icon: Tags },
    { to: '/admin/departments', label: 'Departments', icon: Building2 },
  ] },
  { title: 'Insights', links: [
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/map', label: 'Map', icon: Map },
    { to: '/admin/audit', label: 'Audit Logs', icon: ScrollText },
  ] },
  { title: 'System', links: [
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ] },
]
