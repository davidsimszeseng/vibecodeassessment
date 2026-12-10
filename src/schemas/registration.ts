import { z } from 'zod'

import {
  AUDIENCES,
  CHECKLIST_ITEM_IDS,
  DATA_CLASSIFICATIONS,
  DATA_TYPES,
  OUTCOMES,
  RATINGS,
  USER_BANDS,
} from '#/constants/assessment'

const requiredText = (label: string, max = 2000) =>
  z.string().trim().min(1, `${label} is required.`).max(max)

export const registrationSchema = z.object({
  name: requiredText('App name', 120),
  purpose: requiredText('Purpose'),
  department: requiredText('Owning department', 200),
  contactOfficer: requiredText('Contact officer', 200),
  contactEmail: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email('Enter a valid email address.')),
  appLink: z
    .string()
    .trim()
    .pipe(z.url('Enter a valid link, starting with https://')),
  dataClassification: z.enum(DATA_CLASSIFICATIONS, {
    error: 'Choose a data classification.',
  }),
  dataTypes: z.array(z.enum(DATA_TYPES)).min(1, 'Choose at least one option.'),
  thirdPartyServices: requiredText(
    'Third-party services (write "None" if there are none)',
  ),
  audience: z.enum(AUDIENCES, { error: 'Choose the intended users.' }),
  userBand: z.enum(USER_BANDS, {
    error: 'Choose the expected number of users.',
  }),
})
export type RegistrationDetails = z.infer<typeof registrationSchema>

export const ABOVE_RESTRICTED_MESSAGE =
  'This system cannot hold data above Restricted / Sensitive Normal. Please speak to IT directly.'

export const submittableRegistrationSchema = registrationSchema.refine(
  (d) => d.dataClassification !== 'above_restricted',
  { path: ['dataClassification'], message: ABOVE_RESTRICTED_MESSAGE },
)

export const draftRegistrationSchema = z.object({
  name: z.string().trim().max(120),
  purpose: z.string().trim().max(2000),
  department: z.string().trim().max(200),
  contactOfficer: z.string().trim().max(200),
  contactEmail: z.string().trim().toLowerCase().max(200),
  appLink: z.string().trim().max(500),
  dataClassification: z.enum(DATA_CLASSIFICATIONS).or(z.literal('')),
  dataTypes: z.array(z.enum(DATA_TYPES)),
  thirdPartyServices: z.string().trim().max(2000),
  audience: z.enum(AUDIENCES).or(z.literal('')),
  userBand: z.enum(USER_BANDS).or(z.literal('')),
})
export type DraftRegistrationDetails = z.infer<typeof draftRegistrationSchema>

export const saveDraftSchema = z.object({
  id: z.string().min(1).optional(),
  details: draftRegistrationSchema,
})

export const appIdSchema = z.object({ id: z.string().min(1) })

export const uploadDocumentSchema = z.object({
  appId: z.string().min(1),
  fileName: z.string().trim().min(1).max(200),
  dataBase64: z.string().min(1),
})

export const checklistSchema = z.record(
  z.string().refine((id) => CHECKLIST_ITEM_IDS.includes(id)),
  z.object({
    rating: z.enum(RATINGS).or(z.literal('')),
    comment: z.string().max(1000),
  }),
)
export type ChecklistAnswers = z.infer<typeof checklistSchema>

export const saveAssessmentSchema = z.object({
  appId: z.string().min(1),
  checklist: checklistSchema,
  summary: z.string().max(3000),
})

export const recommendSchema = saveAssessmentSchema.extend({
  recommendation: z.enum(OUTCOMES),
})

export const decideSchema = z.object({
  appId: z.string().min(1),
  decision: z.enum(OUTCOMES),
  comment: z.string().trim().max(3000),
})
