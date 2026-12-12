import { useState } from 'react'
import { Link } from 'react-router-dom'
import LoadingNote from '../components/LoadingNote'
import { api } from '../lib/api'
import {
  CATEGORIES,
  CATEGORY_LABELS,
  STATUSES,
  STATUS_LABELS,
  type Status,
} from '../lib/types'
import { timeAgo, useAsync } from '../lib/useAsync'

const PAGE_SIZE = 10
const statusText: Record<Status, string> = {
  OPEN: 'text-open',
  IN_PROGRESS: 'text-progress',
  RESOLVED: 'text-resolved',
}

export default function AdminDashboardPage() {
  const [statusFilter, setStatusFilter] = useState<Status | ''>('')
  const [page, setPage] = useState(1)
  const [refresh, setRefresh] = useState(0)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const stats = useAsync(() => api.getStats(), [refresh])
  const list = useAsync(
    () => api.getReports({ status: statusFilter || undefined, page, limit: PAGE_SIZE }),
    [statusFilter, page, refresh],
  )

  async function changeStatus(id: number, status: Status) {
    setSavingId(id)
    setActionError(null)
    try {
      await api.updateStatus(id, status)
      setRefresh((n) => n + 1) // reload the list and the numbers
    } catch (err) {
      setActionError((err as Error).message)
    } finally {
      setSavingId(null)
    }
  }

  const totalPages = list.data ? Math.max(1, Math.ceil(list.data.total / PAGE_SIZE)) : 1
  const maxCategory = stats.data ? Math.max(1, ...CATEGORIES.map((c) => stats.data!.byCategory[c])) : 1

  return (
    <div>
      <h1 className="font-display font-extrabold text-3xl">Dashboard</h1>

      <section className="mt-6" aria-label="Summary">
        {stats.error && <p className="text-open">{stats.error}</p>}
        {stats.data && (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-md border border-line bg-white p-4">
                <p className="text-sm text-ink/70">Total</p>
                <p className="font-display font-extrabold text-3xl">{stats.data.total}</p>
              </div>
              {STATUSES.map((s) => (
                <div key={s} className="rounded-md border border-line bg-white p-4">
                  <p className="text-sm text-ink/70">{STATUS_LABELS[s]}</p>
                  <p className={`font-display font-extrabold text-3xl ${statusText[s]}`}>
                    {stats.data!.byStatus[s]}
                  </p>
                </div>
              ))}
            </div>

            <h2 className="mt-8 font-display font-extrabold text-xl">Reports by category</h2>
            <ul className="mt-3 space-y-2">
              {CATEGORIES.map((c) => {
                const n = stats.data!.byCategory[c]
                return (
                  <li key={c} className="flex items-center gap-3 text-sm">
                    <span className="w-20 shrink-0">{CATEGORY_LABELS[c]}</span>
                    <div className="h-4 flex-1 rounded-sm bg-line">
                      <div className="h-4 rounded-sm bg-water" style={{ width: `${(n / maxCategory) * 100}%` }} />
                    </div>
                    <span className="w-8 text-right font-semibold">{n}</span>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </section>

      <section className="mt-10" aria-label="Manage reports">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display font-extrabold text-xl">Manage reports</h2>
          <label className="text-sm font-semibold">
            Show
            <select className="ml-2 rounded-md border border-line bg-white px-3 py-2 font-normal"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as Status | ''); setPage(1) }}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </label>
        </div>

        {actionError && (
          <p role="alert" className="mt-4 rounded-md border border-open/30 bg-open/10 p-3 text-open">
            {actionError}
          </p>
        )}
        {list.error && <p role="alert" className="mt-4 text-open">{list.error}</p>}
        {list.loading && !list.data && <LoadingNote label="Loading reports..." />}
        {list.data && list.data.data.length === 0 && (
          <p className="mt-4 text-ink/80">No reports with this status.</p>
        )}

        {list.data && list.data.data.length > 0 && (
          <>
            <ul className="mt-4 divide-y divide-line border-y border-line bg-white">
              {list.data.data.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <Link to={`/reports/${r.id}`} className="font-display font-extrabold text-lg hover:underline">
                      {r.title}
                    </Link>
                    <p className="text-sm text-ink/70">
                      {CATEGORY_LABELS[r.category]} in {r.location}, {timeAgo(r.createdAt)}
                    </p>
                  </div>
                  <label className="text-sm font-semibold">
                    <span className="sr-only">Status for {r.title}</span>
                    <select className="rounded-md border border-line bg-white px-3 py-2 font-normal disabled:opacity-50"
                      value={r.status} disabled={savingId === r.id}
                      onChange={(e) => changeStatus(r.id, e.target.value as Status)}>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  </label>
                </li>
              ))}
            </ul>
            <nav className="mt-6 flex items-center justify-between" aria-label="Pagination">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}
                className="rounded-md border border-line bg-white px-4 py-2 font-semibold disabled:opacity-40">
                Previous
              </button>
              <span className="text-sm">Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}
                className="rounded-md border border-line bg-white px-4 py-2 font-semibold disabled:opacity-40">
                Next
              </button>
            </nav>
          </>
        )}
      </section>
    </div>
  )
}
