import {
  AUDIENCE_LABELS,
  CHECKLIST,
  DATA_CLASSIFICATION_LABELS,
  OUTCOME_LABELS,
  RATING_LABELS,
  type Outcome,
} from '#/constants/assessment'
import { formatDateTime } from '#/lib/format'
import { cn } from '#/lib/utils'
import type { DraftRegistrationDetails } from '#/schemas/registration'
import type { RoundView } from '#/types/apps'

export function DetailsList({
  details,
}: {
  details: DraftRegistrationDetails
}) {
  const rows: Array<[string, string]> = [
    ['App name', details.name],
    ['Purpose', details.purpose],
    ['Owning department', details.department],
    ['Contact officer', `${details.contactOfficer} (${details.contactEmail})`],
    ['Link to app or code', details.appLink],
    [
      'Data classification',
      details.dataClassification
        ? DATA_CLASSIFICATION_LABELS[details.dataClassification]
        : '-',
    ],
    ['Types of data', details.dataTypes.join(', ') || '-'],
    ['Third-party services', details.thirdPartyServices],
    [
      'Intended users',
      details.audience ? AUDIENCE_LABELS[details.audience] : '-',
    ],
    ['Expected number of users', details.userBand],
  ]
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm md:grid-cols-[14rem_1fr]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="font-medium text-muted-foreground">{label}</dt>
          <dd className="whitespace-pre-wrap break-words">{value || '-'}</dd>
        </div>
      ))}
    </dl>
  )
}

const RATING_STYLES = {
  pass: 'text-green-700',
  fail: 'text-red-700',
  na: 'text-muted-foreground',
} as const

export function ChecklistResults({
  checklist,
}: {
  checklist: RoundView['checklist']
}) {
  return (
    <div className="space-y-4">
      {CHECKLIST.map((section) => (
        <div key={section.id}>
          <h4 className="mb-2 text-sm font-semibold">{section.title}</h4>
          <ul className="space-y-2 text-sm">
            {section.items.map((item) => {
              const answer = checklist[item.id]
              return (
                <li
                  key={item.id}
                  className="rounded-md border bg-background p-3"
                >
                  <p>{item.text}</p>
                  <p className="mt-1">
                    <span
                      className={cn(
                        'font-medium',
                        answer?.rating
                          ? RATING_STYLES[answer.rating]
                          : 'text-muted-foreground',
                      )}
                    >
                      {answer?.rating
                        ? RATING_LABELS[answer.rating]
                        : 'Not rated'}
                    </span>
                    {answer?.comment && (
                      <span className="text-muted-foreground">
                        {' '}
                        - {answer.comment}
                      </span>
                    )}
                  </p>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}

export function RoundOutcome({ round }: { round: RoundView }) {
  return (
    <div className="space-y-2 text-sm">
      {round.recommendation && (
        <p>
          <span className="font-medium">Assessor recommendation: </span>
          {OUTCOME_LABELS[round.recommendation as Outcome]}
          {round.assessorEmail && ` (${round.assessorEmail})`}
        </p>
      )}
      {round.assessorSummary && (
        <p className="whitespace-pre-wrap">
          <span className="font-medium">Assessor summary: </span>
          {round.assessorSummary}
        </p>
      )}
      {round.decision && (
        <p>
          <span className="font-medium">Decision: </span>
          {OUTCOME_LABELS[round.decision as Outcome]} by {round.deciderEmail} on{' '}
          {formatDateTime(round.decidedAt)}
        </p>
      )}
      {round.decisionComment && (
        <p className="whitespace-pre-wrap">
          <span className="font-medium">Decision comments: </span>
          {round.decisionComment}
        </p>
      )}
    </div>
  )
}
