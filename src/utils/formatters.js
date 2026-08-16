export function formatDate(dateStr, opts = {}) {
  const d = new Date(dateStr)
  if (isNaN(d)) return '—'
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', ...opts })
}

export function formatDateTime(dateStr) {
  const d = new Date(dateStr)
  if (isNaN(d)) return '—'
  return `${formatDate(dateStr)} · ${d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
}

export function timeAgo(dateStr) {
  const d = new Date(dateStr)
  if (isNaN(d)) return '—'
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000)
  const intervals = [
    ['year', 31536000], ['month', 2592000], ['week', 604800],
    ['day', 86400], ['hour', 3600], ['minute', 60],
  ]
  for (const [unit, secs] of intervals) {
    const val = Math.floor(seconds / secs)
    if (val >= 1) return `${val} ${unit}${val > 1 ? 's' : ''} ago`
  }
  return 'just now'
}

export function formatNumber(n) {
  if (n === null || n === undefined) return '0'
  return new Intl.NumberFormat('en-IN').format(n)
}

export function truncate(str, len = 100) {
  if (!str) return ''
  return str.length > len ? str.slice(0, len).trim() + '…' : str
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function slugify(str = '') {
  return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}
