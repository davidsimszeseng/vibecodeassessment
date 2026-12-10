import { Link, createFileRoute } from '@tanstack/react-router'
import { Pencil } from 'lucide-react'
import { z } from 'zod'

import {
  ChecklistResults,
  DetailsList,
  RoundOutcome,
} from '#/components/apps/AppDetailParts'
import { DocumentsSection } from '#/components/apps/DocumentsSection'
import { AssessmentPanel, DecisionPanel } from '#/components/apps/ReviewPanels'
import { StatusBadge } from '#/components/StatusBadge'
import { Alert, AlertDescription } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { formatDateTime } from '#/lib/format'
import { getApp } from '#/server/apps'

export const Route = createFileRoute('/_authenticated/apps/$appId/')({
  validateSearch: z.object({ emailFailed: z.boolean().optional() }),
  loader: ({ params }) => getApp({ data: { id: params.appId } }),
  component: AppDetailPage,
})

function AppDetailPage() {
  const detail = Route.useLoaderData()
  const { access } = Route.useRouteContext()
  const { emailFailed } = Route.useSearch()
  const { app, rounds, documents } = detail

  const isOwner = app.ownerEmail === access.email
  const canAssess =
    access.isAssessor &&
    !isOwner &&
    ['submitted', 'in_review', 'recommended'].includes(app.status)
  const canDecide =
    access.isApprover && !isOwner && app.status === 'recommended'
  const canEdit = isOwner && ['draft', 'changes_required'].includes(app.status)
  const currentRound = rounds.find((r) => r.roundNumber === app.round)
  const previousRounds = rounds.filter((r) => r.roundNumber !== app.round)

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{app.name}</h1>
          <p className="text-sm text-muted-foreground">
            Registered by {app.ownerEmail}
            {app.lastSubmittedAt &&
              ` · Last submitted ${formatDateTime(app.lastSubmittedAt)} (round ${app.round})`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={app.status} />
          {canEdit && (
            <Button asChild size="sm">
              <Link to="/apps/$appId/edit" params={{ appId: app.id }}>
                <Pencil />
                {app.status === 'changes_required'
                  ? 'Edit and resubmit'
                  : 'Continue editing'}
              </Link>
            </Button>
          )}
        </div>
      </div>

      {emailFailed && (
        <Alert variant="destructive">
          <AlertDescription>
            The change was saved, but the notification email could not be sent.
            Please let the other party know directly.
          </AlertDescription>
        </Alert>
      )}

      {isOwner && app.status === 'submitted' && (
        <Alert>
          <AlertDescription>
            Your app has been submitted. IT will review it and you&apos;ll get
            an email when the status changes.
          </AlertDescription>
        </Alert>
      )}
      {isOwner && currentRound?.decision && (
        <Alert>
          <AlertDescription>
            <RoundOutcome round={currentRound} />
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Registration details</CardTitle>
        </CardHeader>
        <CardContent>
          <DetailsList details={app.details} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Supporting documents</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentsSection documents={documents} editable={false} />
        </CardContent>
      </Card>

      {access.isIT && currentRound?.recommendation && !canAssess && (
        <Card>
          <CardHeader>
            <CardTitle>Assessment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <RoundOutcome round={currentRound} />
            <ChecklistResults checklist={currentRound.checklist} />
          </CardContent>
        </Card>
      )}

      {canAssess && <AssessmentPanel key={app.status} detail={detail} />}

      {canDecide && currentRound && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Assessor&apos;s recommendation</CardTitle>
              <CardDescription>
                Completed checklist for round {currentRound.roundNumber}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <RoundOutcome round={currentRound} />
              <ChecklistResults checklist={currentRound.checklist} />
            </CardContent>
          </Card>
          <DecisionPanel detail={detail} />
        </>
      )}

      {access.isIT && isOwner && (
        <Alert>
          <AlertDescription>
            You registered this app, so another IT user must assess and decide
            on it.
          </AlertDescription>
        </Alert>
      )}

      {previousRounds.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Earlier submission rounds</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {previousRounds.map((round) => (
              <div
                key={round.id}
                className="space-y-3 border-t pt-4 first:border-t-0 first:pt-0"
              >
                <h3 className="font-medium">
                  Round {round.roundNumber} · submitted{' '}
                  {formatDateTime(round.submittedAt)}
                </h3>
                <RoundOutcome round={round} />
                {access.isIT && (
                  <details>
                    <summary className="cursor-pointer text-sm text-primary">
                      Show checklist and details submitted
                    </summary>
                    <div className="mt-3 space-y-4">
                      <DetailsList details={round.details} />
                      <ChecklistResults checklist={round.checklist} />
                    </div>
                  </details>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </main>
  )
}
