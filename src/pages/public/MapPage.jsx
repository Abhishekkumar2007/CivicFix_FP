import React, { useEffect, useState } from 'react'
import { List, X } from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import MapView from '../../components/maps/MapView'
import IssueFilters from '../../components/issues/IssueFilters'
import SearchBar from '../../components/common/SearchBar'
import IssueCard from '../../components/issues/IssueCard'
import Button from '../../components/ui/Button'
import { issueService } from '../../services/issueService'
import { useDebounce } from '../../hooks/useDebounce'

export default function MapPage() {
  const [issues, setIssues] = useState([])
  const [filters, setFilters] = useState({})
  const [search, setSearch] = useState('')
  const [showList, setShowList] = useState(true)
  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => {
    issueService.getIssues({ ...filters, search: debouncedSearch }).then(setIssues)
  }, [filters, debouncedSearch])

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Interactive Civic Map</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{issues.length} issues plotted across your area</p>
          </div>
          <Button variant="outline" icon={showList ? X : List} onClick={() => setShowList((s) => !s)} className="lg:hidden">
            {showList ? 'Hide List' : 'Show List'}
          </Button>
        </div>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <SearchBar value={search} onChange={setSearch} placeholder="Search location or issue…" className="flex-1" />
        </div>
        <div className="mb-4"><IssueFilters filters={filters} onChange={setFilters} onReset={() => setFilters({})} /></div>

        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="h-[560px] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
            <MapView issues={issues} />
          </div>
          {showList && (
            <div className="max-h-[560px] space-y-3 overflow-y-auto pr-1">
              {issues.length === 0 && <p className="p-4 text-center text-sm text-slate-400">No issues match your filters.</p>}
              {issues.map((issue) => <IssueCard key={issue.id} issue={issue} view="list" />)}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  )
}
