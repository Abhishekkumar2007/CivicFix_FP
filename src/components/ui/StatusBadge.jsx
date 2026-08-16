import React from 'react'
import Badge from './Badge'
import { STATUS_META } from '../../constants'

export default function StatusBadge({ status, className }) {
  const meta = STATUS_META[status] || { label: status, color: 'slate' }
  return <Badge color={meta.color} dot className={className}>{meta.label}</Badge>
}
