import {
  createModel,
  fieldMixins,
  optional,
  primaryKey,
  required,
  type ExtractType,
} from '#/lib/dynamodb'

const SubmissionRoundSchema = {
  id: primaryKey(),
  appId: required(String),
  roundNumber: required(Number),
  // JSON snapshot of the registration details at submission.
  details: required(String),
  submittedAt: required(String),
  // JSON-encoded ChecklistAnswers.
  checklist: optional(String, '{}'),
  assessorEmail: optional(String, ''),
  assessorSummary: optional(String, ''),
  recommendation: optional(String, ''),
  recommendedAt: optional(String, ''),
  decision: optional(String, ''),
  decisionComment: optional(String, ''),
  deciderEmail: optional(String, ''),
  decidedAt: optional(String, ''),
  ...fieldMixins.timestamps(),
}

const SubmissionRound = createModel(SubmissionRoundSchema, 'SubmissionRound')

export default SubmissionRound

export type SubmissionRoundData = ExtractType<typeof SubmissionRoundSchema>
