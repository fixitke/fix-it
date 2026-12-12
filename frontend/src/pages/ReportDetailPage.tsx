import { Link, useParams } from 'react-router-dom'
import { CategoryTag, StatusBadge } from '../components/Badges'
import LoadingNote from '../components/LoadingNote'
import { api } from '../lib/api'
import { useAsync } from '../lib/useAsync'

export default function ReportDetailPage() {
  const { id } = useParams()
  const { data: report, error, loading } = useAsync(() => api.getReport(Number(id)), [id])

  return (
    <div className="max-w-2xl">
      <Link to="/reports" className="text-sm font-semibold text-water">
        Back to reports
      </Link>

      {loading && <LoadingNote label="Loading report..." />}
      {error && (
        <p role="alert" className="mt-6 rounded-md border border-open/30 bg-open/10 p-4 text-open">
          {error}
        </p>
      )}

      {report && (
        <article className="mt-4">
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display font-extrabold text-3xl leading-tight">{report.title}</h1>
            <StatusBadge status={report.status} />
          </div>
          <p className="mt-2 text-ink/70">
            <CategoryTag category={report.category} /> in {report.location}
          </p>
          <p className="mt-1 text-sm text-ink/70">
            Reported on{' '}
            {new Date(report.createdAt).toLocaleDateString('en-KE', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>

          <p className="mt-6 whitespace-pre-line text-lg leading-relaxed">{report.description}</p>

          {report.photoUrl && (
            <img
              src={report.photoUrl}
              alt={`Photo for ${report.title}`}
              className="mt-6 max-h-96 rounded-md border border-line object-cover"
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />
          )}

          {report.latitude !== null && report.longitude !== null && (
            <a
              className="mt-6 inline-block font-semibold text-water underline"
              href={`https://www.google.com/maps?q=${report.latitude},${report.longitude}`}
              target="_blank"
              rel="noreferrer"
            >
              View on map
            </a>
          )}
        </article>
      )}
    </div>
  )
}
