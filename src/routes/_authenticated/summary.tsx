import { createFileRoute, redirect } from '@tanstack/react-router'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { APP_STATUSES, STATUS_LABELS } from '#/constants/assessment'
import { AUTHENTICATED_HOME } from '#/lib/routes'
import { getSummaryStats } from '#/server/apps'

export const Route = createFileRoute('/_authenticated/summary')({
  beforeLoad: ({ context }) => {
    if (!context.access.isIT) throw redirect({ to: AUTHENTICATED_HOME })
  },
  loader: () => getSummaryStats(),
  component: Summary,
})

function Summary() {
  const { stats } = Route.useLoaderData()
  const days = stats.averageDaysToDecision
  const share = stats.firstRoundDecisionShare

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold">Summary</h1>
        <p className="text-sm text-muted-foreground">
          How many apps are in each status, and how quickly decisions are made.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Apps submitted</CardDescription>
            <CardTitle className="text-3xl">{stats.total}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Average days to a final decision</CardDescription>
            <CardTitle className="text-3xl">
              {days === null ? '-' : days.toFixed(1)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            From first submission, across {stats.decidedCount} decided app
            {stats.decidedCount === 1 ? '' : 's'} (approved, approved with
            conditions or rejected).
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Decided in the first round</CardDescription>
            <CardTitle className="text-3xl">
              {share === null ? '-' : `${Math.round(share * 100)}%`}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Share of decided apps that needed no resubmission.
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Apps by status</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y text-sm">
            {APP_STATUSES.map((status) => (
              <li
                key={status}
                className="flex items-center justify-between py-2"
              >
                <span>{STATUS_LABELS[status]}</span>
                <span className="font-medium">{stats.counts[status]}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </main>
  )
}
