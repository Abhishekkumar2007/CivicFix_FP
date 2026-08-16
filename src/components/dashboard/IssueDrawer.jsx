import React, { useState, useEffect } from 'react'
import { toast } from 'sonner'
import Drawer from '../ui/Drawer'
import Select from '../ui/Select'
import Textarea from '../ui/Textarea'
import Button from '../ui/Button'
import StatusBadge from '../ui/StatusBadge'
import PriorityBadge from '../ui/PriorityBadge'
import { STATUS_FLOW, ISSUE_STATUS, PRIORITY } from '../../constants'
import { issueService } from '../../services/issueService'
import { userService } from '../../services/userService'
import { formatDate } from '../../utils/formatters'

export default function IssueDrawer({ issue, onClose, onUpdated, actorName, allowAssign = false, allowPriority = false }) {
  const [status, setStatus] = useState(issue?.status || '')
  const [priority, setPriority] = useState(issue?.priority || '')
  const [assignedTo, setAssignedTo] = useState(issue?.assignedAuthority || '')
  const [note, setNote] = useState('')
  const [authorities, setAuthorities] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (issue) {
      setStatus(issue.status)
      setPriority(issue.priority)
      setAssignedTo(issue.assignedAuthority || '')
      setNote('')
    }
  }, [issue])

  useEffect(() => {
    if (allowAssign) userService.getAuthorities().then(setAuthorities)
  }, [allowAssign])

  if (!issue) return null

  async function handleSave() {
    setSaving(true)
    try {
      const updates = {}
      if (status !== issue.status) updates.status = status
      if (allowPriority && priority !== issue.priority) updates.priority = priority
      if (allowAssign && assignedTo !== issue.assignedAuthority) updates.assignedAuthority = assignedTo
      if (Object.keys(updates).length === 0 && !note) { toast.info('No changes to save.'); setSaving(false); return }

      await issueService.updateIssue(issue.id, updates, actorName)
      if (note) {
        await issueService.addHistoryEntry(issue.id, { status: updates.status || issue.status, date: new Date().toISOString(), description: note })
      }
      toast.success(`Issue ${issue.id} updated.`)
      onUpdated?.()
      onClose()
    } catch (err) {
      toast.error(err.message || 'Failed to update issue.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Drawer open={!!issue} onClose={onClose} title={issue.id}>
      <div className="space-y-5">
        <div>
          <h3 className="font-semibold text-slate-900 dark:text-white">{issue.title}</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{issue.address}, {issue.city}</p>
          <div className="mt-2 flex gap-2"><PriorityBadge priority={issue.priority} /><StatusBadge status={issue.status} /></div>
        </div>

        <img src={issue.images[0]} alt="" className="h-40 w-full rounded-xl object-cover" />

        <p className="text-sm text-slate-600 dark:text-slate-400">{issue.description}</p>

        <div className="grid grid-cols-2 gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>Reported: {formatDate(issue.reportedAt)}</p>
          <p>Updated: {formatDate(issue.updatedAt)}</p>
        </div>

        <Select label="Update Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {[...STATUS_FLOW, ISSUE_STATUS.REOPENED, ISSUE_STATUS.REJECTED].map((s) => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </Select>

        {allowPriority && (
          <Select label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
            {Object.keys(PRIORITY).map((p) => <option key={p} value={p}>{p}</option>)}
          </Select>
        )}

        {allowAssign && (
          <Select label="Assign Authority" placeholder="Unassigned" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
            {authorities.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </Select>
        )}

        <Textarea label="Official Comment / Resolution Note" rows={3} placeholder="Add an update note visible in the issue timeline…" value={note} onChange={(e) => setNote(e.target.value)} />

        <Button className="w-full" onClick={handleSave} loading={saving}>Save Changes</Button>
      </div>
    </Drawer>
  )
}
