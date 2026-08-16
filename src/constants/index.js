export const ROLES = {
  CITIZEN: 'CITIZEN',
  AUTHORITY: 'AUTHORITY',
  ADMIN: 'ADMIN',
}

export const ISSUE_STATUS = {
  PENDING: 'PENDING',
  VERIFIED: 'VERIFIED',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED',
  REOPENED: 'REOPENED',
  REJECTED: 'REJECTED',
  CLOSED: 'CLOSED',
}

export const STATUS_FLOW = [
  ISSUE_STATUS.PENDING,
  ISSUE_STATUS.VERIFIED,
  ISSUE_STATUS.ASSIGNED,
  ISSUE_STATUS.IN_PROGRESS,
  ISSUE_STATUS.RESOLVED,
  ISSUE_STATUS.CLOSED,
]

export const STATUS_META = {
  PENDING: { label: 'Pending', color: 'amber' },
  VERIFIED: { label: 'Verified', color: 'blue' },
  ASSIGNED: { label: 'Assigned', color: 'purple' },
  IN_PROGRESS: { label: 'In Progress', color: 'blue' },
  RESOLVED: { label: 'Resolved', color: 'green' },
  REOPENED: { label: 'Reopened', color: 'orange' },
  REJECTED: { label: 'Rejected', color: 'red' },
  CLOSED: { label: 'Closed', color: 'green' },
}

export const PRIORITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
}

export const PRIORITY_META = {
  LOW: { label: 'Low', color: 'slate' },
  MEDIUM: { label: 'Medium', color: 'amber' },
  HIGH: { label: 'High', color: 'orange' },
  CRITICAL: { label: 'Critical', color: 'red' },
}

export const CATEGORIES = [
  { id: 'pothole', name: 'Potholes', icon: 'Construction' },
  { id: 'road-damage', name: 'Road Damage', icon: 'Route' },
  { id: 'streetlight', name: 'Streetlights', icon: 'Lightbulb' },
  { id: 'garbage', name: 'Garbage', icon: 'Trash2' },
  { id: 'water-leak', name: 'Water Leakage', icon: 'Droplets' },
  { id: 'drainage', name: 'Drainage', icon: 'Waves' },
  { id: 'manhole', name: 'Open Manhole', icon: 'CircleDashed' },
  { id: 'traffic-signal', name: 'Traffic Signal', icon: 'TrafficCone' },
  { id: 'toilet', name: 'Public Toilet', icon: 'DoorClosed' },
  { id: 'dumping', name: 'Illegal Dumping', icon: 'Ban' },
  { id: 'footpath', name: 'Broken Footpath', icon: 'Footprints' },
  { id: 'other', name: 'Other', icon: 'MoreHorizontal' },
]

export const CITIES = [
  { name: 'Bareilly', state: 'Uttar Pradesh', lat: 28.3670, lng: 79.4304 },
  { name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
  { name: 'Delhi', state: 'Delhi', lat: 28.7041, lng: 77.1025 },
  { name: 'Noida', state: 'Uttar Pradesh', lat: 28.5355, lng: 77.3910 },
  { name: 'Kanpur', state: 'Uttar Pradesh', lat: 26.4499, lng: 80.3319 },
  { name: 'Gorakhpur', state: 'Uttar Pradesh', lat: 26.7606, lng: 83.3732 },
  { name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lng: 82.9739 },
  { name: 'Prayagraj', state: 'Uttar Pradesh', lat: 25.4358, lng: 81.8463 },
  { name: 'Agra', state: 'Uttar Pradesh', lat: 27.1767, lng: 78.0081 },
]

export const DEMO_ACCOUNTS = [
  { email: 'citizen@civicfix.demo', password: 'password123', role: ROLES.CITIZEN },
  { email: 'authority@civicfix.demo', password: 'password123', role: ROLES.AUTHORITY },
  { email: 'admin@civicfix.demo', password: 'password123', role: ROLES.ADMIN },
]

export const STORAGE_KEYS = {
  USERS: 'civicfix_users',
  CURRENT_USER: 'civicfix_current_user',
  ISSUES: 'civicfix_issues',
  NOTIFICATIONS: 'civicfix_notifications',
  COMMENTS: 'civicfix_comments',
  DEPARTMENTS: 'civicfix_departments',
  CATEGORIES: 'civicfix_categories',
  THEME: 'civicfix_theme',
  UPVOTES: 'civicfix_upvotes',
  FOLLOWS: 'civicfix_follows',
  AUDIT_LOG: 'civicfix_audit_log',
  SETTINGS: 'civicfix_settings',
  SEEDED: 'civicfix_seeded_v1',
}

export const IMPACT_POINTS = {
  REPORT: 50,
  RESOLVED: 100,
  UPVOTE: 5,
  COMMENT: 10,
}

export const BADGES = [
  { id: 'first-report', name: 'First Report', description: 'Submitted your first civic report', icon: 'Flag' },
  { id: 'community-helper', name: 'Community Helper', description: 'Upvoted 10+ issues', icon: 'HeartHandshake' },
  { id: 'problem-spotter', name: 'Problem Spotter', description: 'Reported 5+ issues', icon: 'Search' },
  { id: 'civic-champion', name: 'Civic Champion', description: 'Had 3+ issues resolved', icon: 'Award' },
]
