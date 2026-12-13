import { Link } from 'react-router-dom'
import LoadingNote from '../components/LoadingNote'
import { api } from '../lib/api'
import { STATUS_LABELS, STATUSES, type Status } from '../lib/types'
import { useAsync } from '../lib/useAsync'

const barColor: Record<Status, string> = {
  OPEN: 'bg-open',
  IN_PROGRESS: 'bg-progress',
  RESOLVED: 'bg-resolved',
}

export default function HomePage() {
  const { data: stats, error, loading } = useAsync(() => api.getStats(), [])

  return (
    <div className="max-w-3xl">
      <h1 className="font-display font-extrabold text-4xl sm:text-6xl leading-[1.05]">
        See a problem on your street? Put it on record.
      </h1>
      <p className="mt-5 text-lg text-ink/80 max-w-xl">
        Report broken pipes, uncollected garbage, flooded roads and more. Everyone can see what has
        been reported and whether it has been fixed.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/reports/new" className="rounded-md bg-signal text-ink px-5 py-3 font-semibold">
          Report a problem
        </Link>
        <Link to="/reports" className="rounded-md bg-ink text-paper px-5 py-3 font-semibold">
          Browse reports
        </Link>
      </div>

      <section className="mt-14" aria-label="Progress so far">
        <h2 className="font-display font-extrabold text-2xl">Progress so far</h2>
        {loading && <LoadingNote label="Loading numbers..." />}
        {error && <p className="mt-3 text-open">{error}</p>}
        {stats && (
          <>
            <p className="mt-2 text-ink/80">
              {stats.total} reports in total.{' '}
              {stats.total > 0 && `${stats.byStatus.RESOLVED} resolved.`}
            </p>
            <div className="mt-4 flex h-5 overflow-hidden rounded-full bg-line" role="img"
              aria-label={STATUSES.map((s) => `${stats.byStatus[s]} ${STATUS_LABELS[s]}`).join(', ')}>
              {STATUSES.map((s) => (
                <div key={s} className={barColor[s]}
                  style={{ width: `${stats.total ? (stats.byStatus[s] / stats.total) * 100 : 0}%` }} />
              ))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              {STATUSES.map((s) => (
                <li key={s} className="flex items-center gap-2">
                  <span className={`size-3 rounded-sm ${barColor[s]}`} />
                  {STATUS_LABELS[s]}: <strong>{stats.byStatus[s]}</strong>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  )
}
