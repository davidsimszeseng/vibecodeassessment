import { useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { Loader2 } from 'lucide-react'

import { Alert, AlertDescription } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Textarea } from '#/components/ui/textarea'
import {
  CHECKLIST,
  CHECKLIST_ITEM_IDS,
  OUTCOME_LABELS,
  OUTCOMES,
  RATING_LABELS,
  RATINGS,
  type Outcome,
} from '#/constants/assessment'
import { ASSESSOR_RECOMMENDATION_SURVEY_ID } from '#/constants/surveys'
import { useTrackUserEvent } from '#/hooks/useTrackUserEvent'
import { showUserSurvey } from '#/lib/showUserSurvey'
import type { ChecklistAnswers } from '#/schemas/registration'
import {
  decideOutcome,
  recommendOutcome,
  saveAppAssessment,
} from '#/server/apps'
import type { AppDetail } from '#/types/apps'

const toErrorMessage = (e: unknown, fallback: string) =>
  e instanceof Error ? e.message : fallback

export function AssessmentPanel({ detail }: { detail: AppDetail }) {
  const router = useRouter()
  const trackUserEvent = useTrackUserEvent()
  const { app, rounds } = detail
  const round = rounds.find((r) => r.roundNumber === app.round)
  const [checklist, setChecklist] = useState<ChecklistAnswers>(
    round?.checklist ?? {},
  )
  const [summary, setSummary] = useState(round?.assessorSummary ?? '')
  const [recommendation, setRecommendation] = useState<Outcome | ''>(
    round?.recommendation ?? '',
  )
  const [busy, setBusy] = useState<'start' | 'save' | 'recommend'>()
  const [error, setError] = useState<string>()
  const [notice, setNotice] = useState<string>()

  const answer = (id: string) => checklist[id] ?? { rating: '', comment: '' }
  const update = (id: string, patch: Partial<ChecklistAnswers[string]>) =>
    setChecklist((prev) => ({ ...prev, [id]: { ...answer(id), ...patch } }))

  const run = async (
    kind: NonNullable<typeof busy>,
    action: () => Promise<string | void>,
  ) => {
    setError(undefined)
    setNotice(undefined)
    setBusy(kind)
    try {
      const message = await action()
      if (message) setNotice(message)
      await router.invalidate()
    } catch (e) {
      setError(toErrorMessage(e, 'Something went wrong.'))
    } finally {
      setBusy(undefined)
    }
  }

  const start = () =>
    run('start', async () => {
      const result = await saveAppAssessment({
        data: { appId: app.id, checklist: {}, summary: '' },
      })
      trackUserEvent('assessment_started', { round: app.round })
      if (result.emailFailed) {
        return 'Review started, but the email to the officer could not be sent.'
      }
    })

  const save = () =>
    run('save', async () => {
      await saveAppAssessment({ data: { appId: app.id, checklist, summary } })
      return 'Progress saved.'
    })

  const submitRecommendation = () =>
    run('recommend', async () => {
      if (!recommendation) throw new Error('Choose a recommended outcome.')
      await recommendOutcome({
        data: { appId: app.id, checklist, summary, recommendation },
      })
      trackUserEvent('assessment_recommended', { recommendation })
      showUserSurvey(ASSESSOR_RECOMMENDATION_SURVEY_ID)
      return 'Recommendation sent to the approvers.'
    })

  if (app.status === 'submitted') {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Assessment</CardTitle>
          <CardDescription>
            Start the review to open the checklist. The officer will be emailed
            that the app is now in review.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Button disabled={busy !== undefined} onClick={() => void start()}>
            {busy === 'start' && <Loader2 className="animate-spin" />}
            Start review
          </Button>
        </CardContent>
      </Card>
    )
  }

  const rated = CHECKLIST_ITEM_IDS.filter((id) => answer(id).rating).length

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assessment checklist</CardTitle>
        <CardDescription>
          {rated} of {CHECKLIST_ITEM_IDS.length} items rated. This is a starter
          checklist; please verify it against the CAAS vibe code policy and IM8.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {CHECKLIST.map((section) => (
          <div key={section.id} className="space-y-3">
            <h4 className="text-sm font-semibold">{section.title}</h4>
            {section.items.map((item) => (
              <div
                key={item.id}
                className="space-y-2 rounded-md border bg-background p-3"
              >
                <p className="text-sm">{item.text}</p>
                <div className="flex flex-wrap gap-4" role="radiogroup">
                  {RATINGS.map((rating) => (
                    <label
                      key={rating}
                      className="flex items-center gap-1.5 text-sm"
                    >
                      <input
                        type="radio"
                        name={item.id}
                        className="size-4 accent-primary"
                        checked={answer(item.id).rating === rating}
                        onChange={() => update(item.id, { rating })}
                      />
                      {RATING_LABELS[rating]}
                    </label>
                  ))}
                </div>
                <Textarea
                  rows={1}
                  className="min-h-9"
                  placeholder="Comment (optional)"
                  value={answer(item.id).comment}
                  maxLength={1000}
                  onChange={(e) => update(item.id, { comment: e.target.value })}
                />
              </div>
            ))}
          </div>
        ))}

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="assessor-summary">
            Summary for the approver
          </label>
          <Textarea
            id="assessor-summary"
            rows={4}
            value={summary}
            maxLength={3000}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">Recommended outcome</p>
          <div className="space-y-2" role="radiogroup">
            {OUTCOMES.map((outcome) => (
              <label key={outcome} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="recommendation"
                  className="size-4 accent-primary"
                  checked={recommendation === outcome}
                  onChange={() => setRecommendation(outcome)}
                />
                {OUTCOME_LABELS[outcome]}
              </label>
            ))}
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {notice && (
          <Alert>
            <AlertDescription>{notice}</AlertDescription>
          </Alert>
        )}
        <div className="flex flex-wrap gap-3">
          <Button
            disabled={busy !== undefined}
            onClick={() => void submitRecommendation()}
          >
            {busy === 'recommend' && <Loader2 className="animate-spin" />}
            {app.status === 'recommended'
              ? 'Update recommendation'
              : 'Send recommendation'}
          </Button>
          <Button
            variant="outline"
            disabled={busy !== undefined}
            onClick={() => void save()}
          >
            {busy === 'save' && <Loader2 className="animate-spin" />}
            Save progress
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function DecisionPanel({ detail }: { detail: AppDetail }) {
  const router = useRouter()
  const trackUserEvent = useTrackUserEvent()
  const { app, rounds } = detail
  const round = rounds.find((r) => r.roundNumber === app.round)
  const [decision, setDecision] = useState<Outcome | ''>(
    round?.recommendation ?? '',
  )
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()

  const submit = async () => {
    setError(undefined)
    if (!decision) {
      setError('Choose a decision.')
      return
    }
    setBusy(true)
    try {
      const result = await decideOutcome({
        data: { appId: app.id, decision, comment },
      })
      trackUserEvent('decision_made', {
        decision,
        round: app.round,
        recommended: round?.recommendation,
      })
      await router.navigate({
        to: '/apps/$appId',
        params: { appId: app.id },
        search: { emailFailed: result.emailFailed || undefined },
      })
      await router.invalidate()
    } catch (e) {
      setError(toErrorMessage(e, 'Could not record the decision.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Final decision</CardTitle>
        <CardDescription>
          Review the assessor&apos;s checklist and recommendation above, then
          record the decision. The officer will be emailed.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2" role="radiogroup">
          {OUTCOMES.map((outcome) => (
            <label key={outcome} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="decision"
                className="size-4 accent-primary"
                checked={decision === outcome}
                onChange={() => setDecision(outcome)}
              />
              {OUTCOME_LABELS[outcome]}
            </label>
          ))}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="decision-comment">
            Comments for the officer
            {decision && decision !== 'approved' ? ' (required)' : ''}
          </label>
          <Textarea
            id="decision-comment"
            rows={4}
            value={comment}
            maxLength={3000}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Button disabled={busy} onClick={() => void submit()}>
          {busy && <Loader2 className="animate-spin" />}
          Record decision
        </Button>
      </CardContent>
    </Card>
  )
}
