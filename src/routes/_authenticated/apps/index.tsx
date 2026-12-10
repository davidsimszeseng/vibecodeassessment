import { Link, createFileRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'

import { StatusBadge } from '#/components/StatusBadge'
import { Button } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import { formatDate } from '#/lib/format'
import { getMyApps } from '#/server/apps'

export const Route = createFileRoute('/_authenticated/apps/')({
  loader: () => getMyApps(),
  component: MyApps,
})

function MyApps() {
  const { apps } = Route.useLoaderData()
  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">My apps</h1>
          <p className="text-sm text-muted-foreground">
            Apps you have registered for IT assessment.
          </p>
        </div>
        <Button asChild>
          <Link to="/apps/new">
            <Plus />
            Register an app
          </Link>
        </Button>
      </div>

      {apps.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            You haven&apos;t registered any apps yet. Register your first app so
            IT can assess it for deployment.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {apps.map((app) => (
            <li key={app.id}>
              <Link
                to={
                  app.status === 'draft' ? '/apps/$appId/edit' : '/apps/$appId'
                }
                params={{ appId: app.id }}
                className="block no-underline hover:no-underline"
              >
                <Card className="transition-colors hover:bg-accent/40">
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {app.name || 'Untitled app'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {app.status === 'draft'
                          ? `Draft last saved ${formatDate(app.updatedAt)}`
                          : `Submitted ${formatDate(app.lastSubmittedAt)} · Round ${app.round}`}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </CardContent>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
