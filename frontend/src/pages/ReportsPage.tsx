import { Link, useSearchParams } from 'react-router-dom'
import { CategoryTag, StatusBadge } from '../components/Badges'
import LoadingNote from '../components/LoadingNote'
import { api } from '../lib/api'
import {
  CATEGORIES,
  CATEGORY_LABELS,
  STATUSES,
  STATUS_LABELS,
  type Category,
  type Status,
} from '../lib/types'
import { timeAgo, useAsync } from '../lib/useAsync'

const PAGE_SIZE = 10

export default function ReportsPage() {
  // Filters live in the URL so a filtered list can be shared or refreshed.
  const [params, setParams] = useSearchParams()
  const category = (params.get('category') as Category) || undefined
  const status = (params.get('status') as Status) || undefined
  const page = Number(params.get('page')) || 1

  const { data, error, loading } = useAsync(
    () => api.getReports({ category, status, page, limit: PAGE_SIZE }),
    [category, status, page],
  )

  function setFilter(key: 'category' | 'status', value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page') // a new filter starts again from page 1
    setParams(next)
  }

  function goToPage(n: number) {
    const next = new URLSearchParams(params)
    next.set('page', String(n))
    setParams(next)
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1
  const selectClass = 'rounded-md border border-line bg-white px-3 py-2'

  return (
    <div>
      <h1 className="font-display font-extrabold text-3xl">Reports</h1>

      <div className="mt-5 flex flex-wrap gap-3">
        <label className="text-sm font-semibold">
          Category
          <select className={`${selectClass} mt-1 block`} value={category ?? ''}
            onChange={(e) => setFilter('category', e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Status
          <select className={`${selectClass} mt-1 block`} value={status ?? ''}
            onChange={(e) => setFilter('status', e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-md border border-open/30 bg-open/10 p-4 text-open">
          {error}
        </p>
      )}
      {loading && <LoadingNote label="Loading reports..." />}

      {data && data.data.length === 0 && (
        <p className="mt-6 text-ink/80">
          No reports match these filters. Try clearing a filter to see more.
        </p>
      )}

      {data && data.data.length > 0 && (
        <>
          <p className="mt-6 text-sm text-ink/70">
            {data.total} {data.total === 1 ? 'report' : 'reports'}
          </p>
          <ul className="mt-2 divide-y divide-line border-y border-line bg-white">
            {data.data.map((r) => (
              <li key={r.id}>
                <Link to={`/reports/${r.id}`} className="block p-4 hover:bg-paper">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display font-extrabold text-lg">{r.title}</h2>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="mt-1 text-sm text-ink/70">
                    <CategoryTag category={r.category} /> in {r.location}, {timeAgo(r.createdAt)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          <nav className="mt-6 flex items-center justify-between" aria-label="Pagination">
            <button disabled={page <= 1} onClick={() => goToPage(page - 1)}
              className="rounded-md border border-line bg-white px-4 py-2 font-semibold disabled:opacity-40">
              Previous
            </button>
            <span className="text-sm">Page {page} of {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => goToPage(page + 1)}
              className="rounded-md border border-line bg-white px-4 py-2 font-semibold disabled:opacity-40">
              Next
            </button>
          </nav>
        </>
      )}
    </div>
  )
}
