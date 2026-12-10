import { useState } from 'react'
import { Link, createFileRoute, redirect } from '@tanstack/react-router'

import { StatusBadge } from '#/components/StatusBadge'
import { Button } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import { STATUS_LABELS, type AppStatus } from '#/constants/assessment'
import { formatDate } from '#/lib/format'
import { AUTHENTICATED_HOME } from '#/lib/routes'
import { getAllApps } from '#/server/apps'

type Filter = 'all' | 'submitted' | 'in_review' | 'decided'

const FILTERS: Array<{ id: Filter; label: string; statuses?: AppStatus[] }> = [
  { id: 'all', label: 'All' },
  { id: 'submitted', label: STATUS_LABELS.submitted, statuses: ['submitted'] },
  {
    id: 'in_review',
    label: 'In review',
    statuses: ['in_review', 'recommended'],
  },
  {
    id: 'decided',
    label: 'Decided',
    statuses: [
      'approved',
      'approved_with_conditions',
      'changes_required',
      'rejected',
    ],
  },
]

export const Route = createFileRoute('/_authenticated/review')({
  beforeLoad: ({ context }) => {
    if (!context.access.isIT) throw redirect({ to: AUTHENTICATED_HOME })
  },
  loader: () => getAllApps(),
  component: AllApps,
})

function AllApps() {
  const { apps } = Route.useLoaderData()
  const [filter, setFilter] = useState<Filter>('all')
  const active = FILTERS.find((f) => f.id === filter)
  const visible = active?.statuses
    ? apps.filter((a) => active.statuses?.includes(a.status))
    : apps

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold">All apps</h1>
        <p className="text-sm text-muted-foreground">
          Every app submitted for IT assessment.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count = f.statuses
            ? apps.filter((a) => f.statuses?.includes(a.status)).length
            : apps.length
          return (
            <Button
              key={f.id}
              size="sm"
              variant={filter === f.id ? 'default' : 'outline'}
              onClick={() => setFilter(f.id)}
            >
              {f.label} ({count})
            </Button>
          )
        })}
      </div>

      {visible.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No apps match this filter.
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">App</th>
                <th className="px-4 py-3 font-medium">Department</th>
                <th className="px-4 py-3 font-medium">Officer</th>
                <th className="px-4 py-3 font-medium">Submitted</th>
                <th className="px-4 py-3 font-medium">Round</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((app) => (
                <tr key={app.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium">
                    <Link
                      to="/apps/$appId"
                      params={{ appId: app.id }}
                      className="text-primary hover:underline"
                    >
                      {app.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{app.department}</td>
                  <td className="px-4 py-3">{app.ownerEmail}</td>
                  <td className="px-4 py-3">
                    {formatDate(app.lastSubmittedAt)}
                  </td>
                  <td className="px-4 py-3">{app.round}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={app.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
