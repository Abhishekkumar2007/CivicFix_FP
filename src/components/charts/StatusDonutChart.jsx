import React from 'react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = { PENDING: '#f59e0b', VERIFIED: '#3b82f6', ASSIGNED: '#a855f7', 'IN PROGRESS': '#3b82f6', RESOLVED: '#22c55e', REOPENED: '#f97316', REJECTED: '#ef4444', CLOSED: '#16a34a' }

export default function StatusDonutChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={2}>
          {data.map((entry, i) => <Cell key={i} fill={COLORS[entry.name] || '#94a3b8'} />)}
        </Pie>
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
