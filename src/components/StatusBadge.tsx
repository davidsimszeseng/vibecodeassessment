import { STATUS_LABELS, type AppStatus } from '#/constants/assessment'
import { cn } from '#/lib/utils'

const STATUS_STYLES: Record<AppStatus, string> = {
  draft: 'bg-muted text-muted-foreground',
  submitted: 'bg-blue-100 text-blue-800',
  in_review: 'bg-amber-100 text-amber-800',
  recommended: 'bg-purple-100 text-purple-800',
  approved: 'bg-green-100 text-green-800',
  approved_with_conditions: 'bg-emerald-100 text-emerald-800',
  changes_required: 'bg-orange-100 text-orange-800',
  rejected: 'bg-red-100 text-red-800',
}

export function StatusBadge({ status }: { status: AppStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium',
        STATUS_STYLES[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
