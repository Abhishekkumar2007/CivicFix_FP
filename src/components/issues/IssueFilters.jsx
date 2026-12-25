import React, { useEffect, useState } from 'react'
import Select from '../ui/Select'
import Button from '../ui/Button'
import { RotateCcw } from 'lucide-react'
import { CATEGORIES, ISSUE_STATUS, PRIORITY, CITIES } from '../../constants'
import { categoryService } from '../../services/categoryService'

export default function IssueFilters({ filters, onChange, onReset, vertical = false }) {
  const [categories,setCategories]=useState(CATEGORIES)
  useEffect(()=>{categoryService.getAll().then((items)=>setCategories(items.filter((item)=>item.enabled))).catch(()=>{})},[])
  const update = (key, value) => onChange({ ...filters, [key]: value })

  return (
    <div className={vertical ? 'space-y-4' : 'grid grid-cols-2 gap-3 sm:grid-cols-4'}>
      <Select label="Category" placeholder="All Categories" value={filters.category || ''} onChange={(e) => update('category', e.target.value)}>
        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </Select>
      <Select label="Status" placeholder="All Statuses" value={filters.status || ''} onChange={(e) => update('status', e.target.value)}>
        {Object.keys(ISSUE_STATUS).map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
      </Select>
      <Select label="Priority" placeholder="All Priorities" value={filters.priority || ''} onChange={(e) => update('priority', e.target.value)}>
        {Object.keys(PRIORITY).map((p) => <option key={p} value={p}>{p}</option>)}
      </Select>
      <Select label="City" placeholder="All Locations" value={filters.city || ''} onChange={(e) => update('city', e.target.value)}>
        {CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
      </Select>
      {onReset && (
        <Button variant="ghost" size="sm" icon={RotateCcw} onClick={onReset} className={vertical ? 'w-full' : 'col-span-2 sm:col-span-4 sm:w-fit'}>
          Reset Filters
        </Button>
      )}
    </div>
  )
}
