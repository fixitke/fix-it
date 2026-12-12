import { CATEGORY_LABELS, STATUS_LABELS, type Category, type Status } from '../lib/types'

const statusStyles: Record<Status, string> = {
  OPEN: 'bg-open/10 text-open border-open/30',
  IN_PROGRESS: 'bg-progress/10 text-progress border-progress/30',
  RESOLVED: 'bg-resolved/10 text-resolved border-resolved/30',
}

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyles[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}

export function CategoryTag({ category }: { category: Category }) {
  return <span className="text-sm text-ink/70">{CATEGORY_LABELS[category]}</span>
}
