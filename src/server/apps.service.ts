import { Buffer } from 'node:buffer'

import {
  ALLOWED_DOCUMENT_EXTENSIONS,
  APP_STATUSES,
  CHECKLIST_ITEM_IDS,
  MAX_DOCUMENT_BYTES,
  MAX_DOCUMENTS,
  OUTCOME_LABELS,
  type AppStatus,
  type Outcome,
} from '#/constants/assessment'
import { APP_NAME } from '#/constants/branding'
import { AppDocument, AppRegistration, SubmissionRound } from '#/models'
import type { AppRegistrationData, SubmissionRoundData } from '#/models'
import {
  submittableRegistrationSchema,
  type ChecklistAnswers,
  type DraftRegistrationDetails,
} from '#/schemas/registration'
import { ensureDatabase } from '#/server/db'
import { escapeHtml, notify } from '#/server/notifications'
import { ALERT_EMAILS } from '#/server/roles'
import type {
  Access,
  AppDetail,
  AppSummary,
  DocumentMeta,
  MutationNotice,
  RoundView,
  SummaryStats,
} from '#/types/apps'

const DAY_MS = 86_400_000
const EDITABLE: readonly AppStatus[] = ['draft', 'changes_required']
const ASSESSABLE: readonly AppStatus[] = [
  'submitted',
  'in_review',
  'recommended',
]
const FINAL_STATUSES: readonly AppStatus[] = [
  'approved',
  'approved_with_conditions',
  'rejected',
]

const parseDetails = (json: string): DraftRegistrationDetails =>
  JSON.parse(json) as DraftRegistrationDetails

const toSummary = (app: AppRegistrationData): AppSummary => ({
  id: app.id,
  ownerEmail: app.ownerEmail,
  status: app.status as AppStatus,
  name: app.name,
  department: parseDetails(app.details).department,
  round: app.round,
  createdAt: app.createdAt,
  updatedAt: app.updatedAt,
  firstSubmittedAt: app.firstSubmittedAt,
  lastSubmittedAt: app.lastSubmittedAt,
  decidedAt: app.decidedAt,
})

const toRoundView = (round: SubmissionRoundData): RoundView => ({
  id: round.id,
  roundNumber: round.roundNumber,
  details: parseDetails(round.details),
  submittedAt: round.submittedAt,
  checklist: JSON.parse(round.checklist) as ChecklistAnswers,
  assessorEmail: round.assessorEmail,
  assessorSummary: round.assessorSummary,
  recommendation: round.recommendation as Outcome | '',
  recommendedAt: round.recommendedAt,
  decision: round.decision as Outcome | '',
  decisionComment: round.decisionComment,
  deciderEmail: round.deciderEmail,
  decidedAt: round.decidedAt,
})

const byNewest = <T extends { updatedAt: string }>(a: T, b: T) =>
  b.updatedAt.localeCompare(a.updatedAt)

async function loadApp(id: string): Promise<AppRegistrationData> {
  const app = await AppRegistration.get(id)
  if (!app) throw new Error('App not found.')
  return app
}

function assertCanView(app: AppRegistrationData, access: Access) {
  if (app.ownerEmail !== access.email && !access.isIT) {
    throw new Error('App not found.')
  }
}

function assertOwnerCanEdit(app: AppRegistrationData, email: string) {
  if (app.ownerEmail !== email) throw new Error('App not found.')
  if (!EDITABLE.includes(app.status as AppStatus)) {
    throw new Error('This registration can no longer be edited.')
  }
}

async function loadCurrentRound(app: AppRegistrationData) {
  const rounds = await SubmissionRound.findMany({ appId: app.id })
  const current = rounds.find((r) => r.roundNumber === app.round)
  if (!current) throw new Error('This app has not been submitted yet.')
  return current
}

export async function listMyApps(email: string): Promise<AppSummary[]> {
  await ensureDatabase()
  const apps = await AppRegistration.findMany({ ownerEmail: email })
  return apps.sort(byNewest).map(toSummary)
}

export async function listAllApps(access: Access): Promise<AppSummary[]> {
  if (!access.isIT) throw new Error('Only IT staff can view all apps.')
  await ensureDatabase()
  const apps = await AppRegistration.getAll()
  return apps
    .filter((a) => a.status !== 'draft')
    .sort(byNewest)
    .map(toSummary)
}

export async function getAppDetail(
  id: string,
  access: Access,
): Promise<AppDetail> {
  await ensureDatabase()
  const app = await loadApp(id)
  assertCanView(app, access)

  const [rounds, documents] = await Promise.all([
    SubmissionRound.findMany({ appId: id }),
    AppDocument.findMany({ appId: id }),
  ])
  const isOwnerOnly = !access.isIT
  const roundViews = rounds
    .sort((a, b) => a.roundNumber - b.roundNumber)
    .map(toRoundView)
    .map((round) =>
      // Officers only see IT's assessment once a decision has been made on the round.
      isOwnerOnly && !round.decision
        ? {
            ...round,
            checklist: {},
            assessorSummary: '',
            recommendation: '' as const,
            assessorEmail: '',
          }
        : round,
    )
  const documentMetas: DocumentMeta[] = documents
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map(({ id: docId, fileName, size, uploadedBy, createdAt }) => ({
      id: docId,
      fileName,
      size,
      uploadedBy,
      createdAt,
    }))

  return {
    app: { ...toSummary(app), details: parseDetails(app.details) },
    rounds: roundViews,
    documents: documentMetas,
  }
}

export async function saveDraft(
  email: string,
  id: string | undefined,
  details: DraftRegistrationDetails,
): Promise<{ id: string }> {
  await ensureDatabase()
  const data = { details: JSON.stringify(details), name: details.name }
  if (!id) {
    const created = await AppRegistration.create({
      ownerEmail: email,
      status: 'draft',
      ...data,
    })
    return { id: created.id }
  }
  const app = await loadApp(id)
  assertOwnerCanEdit(app, email)
  await AppRegistration.updateById(id, data)
  return { id }
}

export async function submitApp(
  email: string,
  id: string,
): Promise<MutationNotice & { id: string; roundNumber: number }> {
  await ensureDatabase()
  const app = await loadApp(id)
  assertOwnerCanEdit(app, email)

  const parsed = submittableRegistrationSchema.safeParse(
    parseDetails(app.details),
  )
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? 'Please complete all required fields.',
    )
  }

  const now = new Date().toISOString()
  const roundNumber = app.round + 1
  await SubmissionRound.create({
    appId: id,
    roundNumber,
    details: JSON.stringify(parsed.data),
    submittedAt: now,
  })
  await AppRegistration.updateById(id, {
    status: 'submitted',
    round: roundNumber,
    name: parsed.data.name,
    firstSubmittedAt: app.firstSubmittedAt || now,
    lastSubmittedAt: now,
    decidedAt: '',
  })

  const emailOk = await notify(
    ALERT_EMAILS,
    `${roundNumber > 1 ? 'Resubmitted' : 'New'} app for assessment: ${parsed.data.name}`,
    `<p>${escapeHtml(email)} has ${roundNumber > 1 ? `resubmitted (round ${roundNumber})` : 'submitted'} <b>${escapeHtml(parsed.data.name)}</b> for assessment.</p>
     <p>Sign in to ${APP_NAME} to review it.</p>`,
  )
  return { id, roundNumber, emailFailed: !emailOk }
}

const EXTENSION_SIGNATURES: Record<string, (b: Buffer) => boolean> = {
  pdf: (b) => b.subarray(0, 4).toString('latin1') === '%PDF',
  png: (b) => b.subarray(1, 4).toString('latin1') === 'PNG',
  jpg: (b) => b[0] === 0xff && b[1] === 0xd8,
  jpeg: (b) => b[0] === 0xff && b[1] === 0xd8,
  docx: (b) => b.subarray(0, 2).toString('latin1') === 'PK',
  doc: (b) => b.subarray(0, 4).toString('hex') === 'd0cf11e0',
}

export async function uploadDocument(
  email: string,
  input: { appId: string; fileName: string; dataBase64: string },
): Promise<{ document: DocumentMeta }> {
  await ensureDatabase()
  const app = await loadApp(input.appId)
  assertOwnerCanEdit(app, email)

  const fileName = input.fileName.replace(/[\\/]/g, '_')
  const extension = fileName.split('.').pop()?.toLowerCase() ?? ''
  if (!(ALLOWED_DOCUMENT_EXTENSIONS as readonly string[]).includes(extension)) {
    throw new Error(
      'Only PDF, Word and image (PNG, JPG) files can be uploaded.',
    )
  }
  const bytes = Buffer.from(input.dataBase64, 'base64')
  if (bytes.length > MAX_DOCUMENT_BYTES) {
    throw new Error(
      `${fileName} is larger than ${MAX_DOCUMENT_BYTES / 1024} KB. Please share a link to it instead.`,
    )
  }
  if (!EXTENSION_SIGNATURES[extension]?.(bytes)) {
    throw new Error(
      `${fileName} does not look like a valid .${extension} file.`,
    )
  }
  const existing = await AppDocument.findMany({ appId: input.appId })
  if (existing.length >= MAX_DOCUMENTS) {
    throw new Error(`You can upload up to ${MAX_DOCUMENTS} documents per app.`)
  }

  const created = await AppDocument.create({
    appId: input.appId,
    fileName,
    size: bytes.length,
    uploadedBy: email,
    dataBase64: input.dataBase64,
  })
  return {
    document: {
      id: created.id,
      fileName,
      size: bytes.length,
      uploadedBy: email,
      createdAt: created.createdAt,
    },
  }
}

export async function deleteDocument(
  email: string,
  id: string,
): Promise<{ id: string }> {
  await ensureDatabase()
  const doc = await AppDocument.get(id)
  if (!doc) throw new Error('Document not found.')
  assertOwnerCanEdit(await loadApp(doc.appId), email)
  await AppDocument.delete(id)
  return { id }
}

export async function downloadDocument(
  access: Access,
  id: string,
): Promise<{ fileName: string; dataBase64: string }> {
  await ensureDatabase()
  const doc = await AppDocument.get(id)
  if (!doc) throw new Error('Document not found.')
  assertCanView(await loadApp(doc.appId), access)
  return { fileName: doc.fileName, dataBase64: doc.dataBase64 }
}

async function loadAssessableApp(appId: string, access: Access) {
  if (!access.isAssessor) {
    throw new Error('Only IT assessors can assess apps.')
  }
  const app = await loadApp(appId)
  if (app.ownerEmail === access.email) {
    throw new Error('You cannot assess an app you registered yourself.')
  }
  if (!ASSESSABLE.includes(app.status as AppStatus)) {
    throw new Error('This app is not currently open for assessment.')
  }
  return app
}

export async function saveAssessment(
  access: Access,
  input: { appId: string; checklist: ChecklistAnswers; summary: string },
): Promise<MutationNotice & { status: AppStatus }> {
  await ensureDatabase()
  const app = await loadAssessableApp(input.appId, access)
  const round = await loadCurrentRound(app)
  await SubmissionRound.updateById(round.id, {
    checklist: JSON.stringify(input.checklist),
    assessorSummary: input.summary,
    assessorEmail: access.email,
  })

  if (app.status !== 'submitted') {
    return { status: app.status as AppStatus, emailFailed: false }
  }
  await AppRegistration.updateById(app.id, { status: 'in_review' })
  const emailOk = await notify(
    [app.ownerEmail],
    `Your app is now in review: ${app.name}`,
    `<p>IT has started reviewing <b>${escapeHtml(app.name)}</b>. You will be emailed once a decision has been made.</p>`,
  )
  return { status: 'in_review', emailFailed: !emailOk }
}

export async function recommend(
  access: Access,
  input: {
    appId: string
    checklist: ChecklistAnswers
    summary: string
    recommendation: Outcome
  },
): Promise<{ status: AppStatus }> {
  await ensureDatabase()
  const app = await loadAssessableApp(input.appId, access)
  const unrated = CHECKLIST_ITEM_IDS.filter(
    (itemId) => !input.checklist[itemId]?.rating,
  )
  if (unrated.length > 0) {
    throw new Error(
      `Please rate every checklist item (${unrated.length} still unrated).`,
    )
  }
  const round = await loadCurrentRound(app)
  await SubmissionRound.updateById(round.id, {
    checklist: JSON.stringify(input.checklist),
    assessorSummary: input.summary,
    assessorEmail: access.email,
    recommendation: input.recommendation,
    recommendedAt: new Date().toISOString(),
  })
  await AppRegistration.updateById(app.id, { status: 'recommended' })
  return { status: 'recommended' }
}

export async function decide(
  access: Access,
  input: { appId: string; decision: Outcome; comment: string },
): Promise<MutationNotice & { status: AppStatus }> {
  await ensureDatabase()
  if (!access.isApprover) {
    throw new Error('Only IT approvers can make the final decision.')
  }
  const app = await loadApp(input.appId)
  if (app.ownerEmail === access.email) {
    throw new Error('You cannot decide on an app you registered yourself.')
  }
  if (app.status !== 'recommended') {
    throw new Error('This app is not awaiting a decision.')
  }
  if (input.decision !== 'approved' && !input.comment) {
    throw new Error('Please add a comment explaining this decision.')
  }

  const now = new Date().toISOString()
  const round = await loadCurrentRound(app)
  await SubmissionRound.updateById(round.id, {
    decision: input.decision,
    decisionComment: input.comment,
    deciderEmail: access.email,
    decidedAt: now,
  })
  await AppRegistration.updateById(app.id, {
    status: input.decision,
    decidedAt: FINAL_STATUSES.includes(input.decision) ? now : '',
  })

  const emailOk = await notify(
    [app.ownerEmail],
    `Decision on ${app.name}: ${OUTCOME_LABELS[input.decision]}`,
    `<p>The decision on <b>${escapeHtml(app.name)}</b> is: <b>${OUTCOME_LABELS[input.decision]}</b>.</p>
     ${input.comment ? `<p>Comments from IT:</p><blockquote>${escapeHtml(input.comment).replace(/\n/g, '<br>')}</blockquote>` : ''}
     <p>Sign in to ${APP_NAME} to view the details${input.decision === 'changes_required' ? ' and resubmit your app' : ''}.</p>`,
  )
  return { status: input.decision, emailFailed: !emailOk }
}

export async function getSummary(access: Access): Promise<SummaryStats> {
  if (!access.isIT) throw new Error('Only IT staff can view the summary.')
  await ensureDatabase()
  const apps = await AppRegistration.getAll()

  const counts = Object.fromEntries(APP_STATUSES.map((s) => [s, 0])) as Record<
    AppStatus,
    number
  >
  for (const app of apps) counts[app.status as AppStatus] += 1

  const decided = apps.filter(
    (a) =>
      FINAL_STATUSES.includes(a.status as AppStatus) &&
      a.firstSubmittedAt &&
      a.decidedAt,
  )
  const averageDaysToDecision = decided.length
    ? decided.reduce(
        (sum, a) =>
          sum +
          (new Date(a.decidedAt).getTime() -
            new Date(a.firstSubmittedAt).getTime()) /
            DAY_MS,
        0,
      ) / decided.length
    : null
  const firstRoundDecisionShare = decided.length
    ? decided.filter((a) => a.round === 1).length / decided.length
    : null

  return {
    counts,
    total: apps.filter((a) => a.status !== 'draft').length,
    decidedCount: decided.length,
    averageDaysToDecision,
    firstRoundDecisionShare,
  }
}
