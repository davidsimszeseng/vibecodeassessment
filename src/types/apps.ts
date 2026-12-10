import type { AppStatus, Outcome } from '#/constants/assessment'
import type {
  ChecklistAnswers,
  DraftRegistrationDetails,
} from '#/schemas/registration'

export interface Access {
  email: string
  isAssessor: boolean
  isApprover: boolean
  isIT: boolean
}

export interface AppSummary {
  id: string
  ownerEmail: string
  status: AppStatus
  name: string
  department: string
  round: number
  createdAt: string
  updatedAt: string
  firstSubmittedAt: string
  lastSubmittedAt: string
  decidedAt: string
}

export interface RoundView {
  id: string
  roundNumber: number
  details: DraftRegistrationDetails
  submittedAt: string
  checklist: ChecklistAnswers
  assessorEmail: string
  assessorSummary: string
  recommendation: Outcome | ''
  recommendedAt: string
  decision: Outcome | ''
  decisionComment: string
  deciderEmail: string
  decidedAt: string
}

export interface DocumentMeta {
  id: string
  fileName: string
  size: number
  uploadedBy: string
  createdAt: string
}

export interface AppDetail {
  app: AppSummary & { details: DraftRegistrationDetails }
  rounds: RoundView[]
  documents: DocumentMeta[]
}

export interface SummaryStats {
  counts: Record<AppStatus, number>
  total: number
  decidedCount: number
  averageDaysToDecision: number | null
  firstRoundDecisionShare: number | null
}

export interface MutationNotice {
  emailFailed: boolean
}
