import React, { useState, useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Trash2, Send } from 'lucide-react'
import { toast } from 'sonner'
import Avatar from '../ui/Avatar'
import Textarea from '../ui/Textarea'
import Button from '../ui/Button'
import { commentSchema } from '../../utils/validators'
import { timeAgo } from '../../utils/formatters'
import { issueService } from '../../services/issueService'
import { userService } from '../../services/userService'
import { useAuth } from '../../context/AuthContext'

export default function CommentSection({ issueId }) {
  const { user } = useAuth()
  const [comments, setComments] = useState([])
  const [authors, setAuthors] = useState({})
  const [loading, setLoading] = useState(true)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(commentSchema) })

  useEffect(() => {
    load()
  }, [issueId])

  async function load() {
    setLoading(true)
    const data = await issueService.getComments(issueId)
    setComments(data)
    const ids = [...new Set(data.map((c) => c.authorId))]
    const map = {}
    await Promise.all(ids.map(async (id) => { map[id] = await userService.getUserById(id) }))
    setAuthors(map)
    setLoading(false)
  }

  async function onSubmit({ text }) {
    if (!user) { toast.error('Please log in to comment.'); return }
    await issueService.addComment(issueId, { userId: user.id, text })
    toast.success('Comment added.')
    reset()
    load()
  }

  async function handleDelete(commentId) {
    await issueService.deleteComment(commentId, issueId)
    toast.success('Comment deleted.')
    load()
  }

  return (
    <div>
      {user && (
        <form onSubmit={handleSubmit(onSubmit)} className="mb-6 flex gap-3">
          <Avatar src={user.avatar} name={user.name} size="sm" />
          <div className="flex-1">
            <Textarea rows={2} placeholder="Share an update or ask a question…" error={errors.text?.message} {...register('text')} />
            <div className="mt-2 flex justify-end">
              <Button type="submit" size="sm" icon={Send} loading={isSubmitting}>Post Comment</Button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-400">Loading comments…</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-slate-400">No comments yet. Be the first to share an update.</p>
      ) : (
        <ul className="space-y-4">
          {comments.map((c) => {
            const author = authors[c.authorId]
            return (
              <li key={c.id} className="flex gap-3">
                <Avatar src={author?.avatar} name={author?.name || 'User'} size="sm" />
                <div className="flex-1 rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-slate-800/60">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{author?.name || 'CivicFix User'}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">{timeAgo(c.createdAt)}</span>
                      {user?.id === c.authorId && (
                        <button onClick={() => handleDelete(c.id)} aria-label="Delete comment" className="text-slate-400 hover:text-red-500">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{c.text}</p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
