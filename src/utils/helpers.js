import { PRIORITY } from '../constants'

export function generateId(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

export function generateReportId(existingCount = 1000) {
  return `CF-${1000 + existingCount + Math.floor(Math.random() * 50)}`
}

// Modular priority calculation utility.
// Factors: base severity, upvotes, issue age (days), category weight.
const CATEGORY_WEIGHT = {
  'open-manhole': 3, manhole: 3, 'water-leak': 2, 'traffic-signal': 2,
  pothole: 2, drainage: 2, 'road-damage': 1, streetlight: 1,
  garbage: 1, toilet: 1, dumping: 1, footpath: 1, other: 0,
}

export function calculatePriority({ severity = 'MEDIUM', upvotes = 0, createdAt, category = 'other' }) {
  const severityScore = { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 }[severity] ?? 2
  const upvoteScore = Math.min(upvotes / 10, 4)
  const ageDays = createdAt ? (Date.now() - new Date(createdAt).getTime()) / 86400000 : 0
  const ageScore = Math.min(ageDays / 7, 3)
  const categoryScore = CATEGORY_WEIGHT[category] ?? 0

  const total = severityScore * 1.5 + upvoteScore + ageScore + categoryScore

  if (total >= 9) return PRIORITY.CRITICAL
  if (total >= 6) return PRIORITY.HIGH
  if (total >= 3.5) return PRIORITY.MEDIUM
  return PRIORITY.LOW
}

export function classNames(...args) {
  return args.filter(Boolean).join(' ')
}

export function paginate(items, page = 1, pageSize = 10) {
  const start = (page - 1) * pageSize
  return items.slice(start, start + pageSize)
}

export function jitterCoord(lat, lng, spreadKm = 3) {
  const spread = spreadKm / 111
  return {
    lat: lat + (Math.random() - 0.5) * spread,
    lng: lng + (Math.random() - 0.5) * spread,
  }
}

export function debounce(fn, delay = 300) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
