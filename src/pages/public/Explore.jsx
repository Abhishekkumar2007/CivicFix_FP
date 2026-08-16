import React, { useEffect, useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, LayoutGrid, List, MapIcon, Inbox } from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import SearchBar from '../../components/common/SearchBar'
import IssueFilters from '../../components/issues/IssueFilters'
import IssueCard from '../../components/issues/IssueCard'
import MapView from '../../components/maps/MapView'
import Select from '../../components/ui/Select'
import Pagination from '../../components/ui/Pagination'
import Drawer from '../../components/ui/Drawer'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import { CardSkeleton } from '../../components/ui/Skeleton'
import { issueService } from '../../services/issueService'
import { useDebounce } from '../../hooks/useDebounce'
import { paginate } from '../../utils/helpers'
import { classNames } from '../../utils/helpers'

const PAGE_SIZE = 12

export default function Explore() {
  const [searchParams] = useSearchParams()
  const [issues, setIssues] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({ category: searchParams.get('category') || '', status: searchParams.get('status') || '' })
  const [sortBy, setSortBy] = useState('newest')
  const [view, setView] = useState('grid')
  const [page, setPage] = useState(1)
  const [filterDrawer, setFilterDrawer] = useState(false)
  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => {
    setLoading(true)
    issueService.getIssues({ ...filters, search: debouncedSearch, sortBy }).then((data) => {
      setIssues(data)
      setLoading(false)
      setPage(1)
    })
  }, [filters, debouncedSearch, sortBy])

  const totalPages = Math.ceil(issues.length / PAGE_SIZE) || 1
  const paged = useMemo(() => paginate(issues, page, PAGE_SIZE), [issues, page])

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">Explore Community Issues</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Browse, search, and track civic issues reported across your city.</p>
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar value={search} onChange={setSearch} placeholder="Search issues, locations or report IDs…" className="flex-1" />
          <div className="flex gap-2">
            <Button variant="outline" size="md" icon={SlidersHorizontal} onClick={() => setFilterDrawer(true)} className="lg:hidden">Filters</Button>
            <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-44">
              <option value="newest">Newest</option>
              <option value="upvoted">Most Upvoted</option>
              <option value="priority">Highest Priority</option>
              <option value="resolved">Recently Resolved</option>
            </Select>
            <div className="flex items-center gap-0.5 rounded-xl border border-slate-300 p-0.5 dark:border-slate-700">
              {[{ v: 'grid', icon: LayoutGrid }, { v: 'list', icon: List }, { v: 'map', icon: MapIcon }].map((o) => (
                <button key={o.v} onClick={() => setView(o.v)} aria-label={`${o.v} view`}
                  className={classNames('flex h-9 w-9 items-center justify-center rounded-lg', view === o.v ? 'bg-civic-600 text-white' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800')}>
                  <o.icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">Filters</p>
              <IssueFilters filters={filters} onChange={setFilters} onReset={() => setFilters({})} vertical />
            </div>
          </aside>

          <div>
            <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">{loading ? 'Loading…' : `${issues.length} issues found`}</p>

            {view === 'map' ? (
              <div className="h-[560px]"><MapView issues={issues} /></div>
            ) : loading ? (
              <div className={classNames('grid gap-5', view === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : '')}>
                {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
              </div>
            ) : paged.length === 0 ? (
              <EmptyState icon={Inbox} title="No civic issues found" description="Try adjusting your search or filters." />
            ) : (
              <>
                <div className={classNames('grid gap-5', view === 'grid' ? 'sm:grid-cols-2 xl:grid-cols-3' : '')}>
                  {paged.map((issue) => <IssueCard key={issue.id} issue={issue} view={view} />)}
                </div>
                <div className="mt-8"><Pagination page={page} totalPages={totalPages} onChange={setPage} /></div>
              </>
            )}
          </div>
        </div>
      </div>

      <Drawer open={filterDrawer} onClose={() => setFilterDrawer(false)} title="Filters">
        <IssueFilters filters={filters} onChange={setFilters} onReset={() => { setFilters({}); setFilterDrawer(false) }} vertical />
      </Drawer>
    </PublicLayout>
  )
}
