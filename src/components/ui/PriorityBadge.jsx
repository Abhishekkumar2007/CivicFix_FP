import React from 'react'
import Badge from './Badge'
import { PRIORITY_META } from '../../constants'

export default function PriorityBadge({ priority, className }) {
  const meta = PRIORITY_META[priority] || { label: priority, color: 'slate' }
  return <Badge color={meta.color} className={className}>{meta.label.toUpperCase()}</Badge>
}
