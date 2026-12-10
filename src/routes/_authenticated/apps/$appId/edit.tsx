import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'

import { RegistrationForm } from '#/components/apps/RegistrationForm'
import { getApp } from '#/server/apps'

export const Route = createFileRoute('/_authenticated/apps/$appId/edit')({
  validateSearch: z.object({ saved: z.boolean().optional() }),
  loader: async ({ params }) => {
    const detail = await getApp({ data: { id: params.appId } })
    if (!['draft', 'changes_required'].includes(detail.app.status)) {
      throw redirect({ to: '/apps/$appId', params })
    }
    return detail
  },
  component: EditApp,
})

function EditApp() {
  const { app, rounds, documents } = Route.useLoaderData()
  const { user } = Route.useRouteContext()
  const { saved } = Route.useSearch()
  const lastRound = rounds.find((r) => r.roundNumber === app.round)
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-semibold">
          {app.status === 'changes_required'
            ? `Update ${app.name}`
            : 'Register an app'}
        </h1>
        <p className="text-sm text-muted-foreground">
          {app.status === 'changes_required'
            ? 'Make the changes IT asked for, then resubmit.'
            : 'Finish your registration, then submit it for assessment.'}
        </p>
      </div>
      <RegistrationForm
        key={`${app.id}-${app.round}`}
        app={{ id: app.id, round: app.round, details: app.details }}
        documents={documents}
        defaultEmail={user.email}
        itFeedback={
          app.status === 'changes_required'
            ? lastRound?.decisionComment
            : undefined
        }
        justSaved={saved}
      />
    </main>
  )
}
