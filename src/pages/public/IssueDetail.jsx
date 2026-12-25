import React, { useEffect, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowBigUp, Users, Share2, RotateCcw, MapPin, Calendar, Clock, Copy } from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import Breadcrumb from '../../components/common/Breadcrumb'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import StatusBadge from '../../components/ui/StatusBadge'
import PriorityBadge from '../../components/ui/PriorityBadge'
import ImageGallery from '../../components/issues/ImageGallery'
import StatusTimeline from '../../components/issues/StatusTimeline'
import CommentSection from '../../components/issues/CommentSection'
import MapView from '../../components/maps/MapView'
import PageLoader from '../../components/common/PageLoader'
import ErrorState from '../../components/ui/ErrorState'
import { issueService } from '../../services/issueService'
import { useAuth } from '../../context/AuthContext'
import { CATEGORIES } from '../../constants'
import { formatDate, formatDateTime } from '../../utils/formatters'
import { classNames } from '../../utils/helpers'

export default function IssueDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [issue, setIssue] = useState(null)
  const [loading, setLoading] = useState(true)
  const [upvoted, setUpvoted] = useState(false)
  const [following, setFollowing] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const data = await issueService.getIssueById(id)
    setIssue(data)
    if (user && data) {
      setUpvoted(await issueService.isUpvoted(id, user.id))
      setFollowing(await issueService.isFollowing(id, user.id))
    }
    setLoading(false)
  }, [id, user])

  useEffect(() => { load() }, [load])

  async function handleUpvote() {
    if (!user) { toast.error('Please log in to upvote.'); return }
    const { issue: updated, action } = await issueService.upvoteIssue(id, user.id)
    setIssue(updated)
    setUpvoted(action === 'added')
    toast.success(action === 'added' ? 'Issue upvoted.' : 'Upvote removed.')
  }

  async function handleFollow() {
    if (!user) { toast.error('Please log in to follow issues.'); return }
    const { issue: updated, action } = await issueService.toggleFollow(id, user.id)
    setIssue(updated)
    setFollowing(action === 'followed')
    toast.success(action === 'followed' ? 'You are now following this issue.' : 'You unfollowed this issue.')
  }

  async function handleShare() {
    const url = window.location.href
    if (navigator.share) {
      try { await navigator.share({ title: issue.title, url }); return } catch { /* cancelled */ }
    }
    await navigator.clipboard.writeText(url)
    toast.success('Link copied to clipboard.')
  }

  async function handleReopen() {
    await issueService.updateIssue(id, { status: 'REOPENED' }, user.name)
    toast.success('Issue reopened.')
    load()
  }

  if (loading) return <PublicLayout><PageLoader /></PublicLayout>
  if (!issue) return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-16"><ErrorState title="Issue not found" description="This report may have been removed or the link is incorrect." onRetry={() => navigate('/explore')} /></div>
    </PublicLayout>
  )

  const category = CATEGORIES.find((c) => c.id === issue.category)
  const isOwner = user?.id === issue.reportedBy

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Explore', to: '/explore' }, { label: issue.id }]} />

        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-semibold text-civic-600 dark:text-civic-400">{issue.id}</span>
              <PriorityBadge priority={issue.priority} />
              <StatusBadge status={issue.status} />
              {category && <span className="text-xs text-slate-400">· {category.name}</span>}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{issue.title}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              <MapPin className="h-4 w-4" /> {issue.address}, {issue.city}, {issue.state}
            </p>

            <div className="mt-6"><ImageGallery images={issue.images} /></div>

            <Card className="mt-6 p-5">
              <h2 className="font-semibold text-slate-900 dark:text-white">Description</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{issue.description}</p>
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm dark:border-slate-800 sm:grid-cols-4">
                <div><p className="text-xs text-slate-400">Reported</p><p className="mt-0.5 font-medium text-slate-700 dark:text-slate-300">{formatDate(issue.reportedAt)}</p></div>
                <div><p className="text-xs text-slate-400">Updated</p><p className="mt-0.5 font-medium text-slate-700 dark:text-slate-300">{formatDate(issue.updatedAt)}</p></div>
                <div><p className="text-xs text-slate-400">Upvotes</p><p className="mt-0.5 font-medium text-slate-700 dark:text-slate-300">{issue.upvotes}</p></div>
                <div><p className="text-xs text-slate-400">Followers</p><p className="mt-0.5 font-medium text-slate-700 dark:text-slate-300">{issue.followers}</p></div>
              </div>
            </Card>

            <Card className="mt-6 p-5">
              <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Location</h2>
              <div className="h-64"><MapView issues={[issue]} zoom={15} center={[issue.latitude, issue.longitude]} /></div>
            </Card>

            <Card className="mt-6 p-5">
              <h2 className="mb-5 font-semibold text-slate-900 dark:text-white">Status Timeline</h2>
              <StatusTimeline history={issue.history} />
            </Card>

            <Card className="mt-6 p-5">
              <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Comments ({issue.commentCount})</h2>
              <CommentSection issueId={issue.id} />
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="p-5">
              <div className="grid grid-cols-2 gap-3">
                <Button variant={upvoted ? 'primary' : 'outline'} icon={ArrowBigUp} onClick={handleUpvote}>{issue.upvotes} Upvote</Button>
                <Button variant={following ? 'primary' : 'outline'} icon={Users} onClick={handleFollow}>{following ? 'Following' : 'Follow'}</Button>
              </div>
              <Button variant="ghost" icon={Share2} onClick={handleShare} className="mt-3 w-full">Share Issue</Button>
              {isOwner && issue.status === 'RESOLVED' && (
                <Button variant="outline" icon={RotateCcw} onClick={handleReopen} className="mt-3 w-full">Reopen Issue</Button>
              )}
              {isOwner && (
                <Link to="/dashboard/reports"><Button variant="ghost" className="mt-3 w-full">View My Report History</Button></Link>
              )}
            </Card>

            <Card className="p-5">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Report Details</h3>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between"><dt className="text-slate-400">Report ID</dt><dd className="font-mono font-medium text-slate-700 dark:text-slate-300">{issue.id}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-400">Category</dt><dd className="font-medium text-slate-700 dark:text-slate-300">{issue.categoryName || category?.name || issue.category}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-400">Priority</dt><dd><PriorityBadge priority={issue.priority} /></dd></div>
                <div className="flex justify-between"><dt className="text-slate-400">Status</dt><dd><StatusBadge status={issue.status} /></dd></div>
              </dl>
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
