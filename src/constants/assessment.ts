export const APP_STATUSES = [
  'draft',
  'submitted',
  'in_review',
  'recommended',
  'approved',
  'approved_with_conditions',
  'changes_required',
  'rejected',
] as const
export type AppStatus = (typeof APP_STATUSES)[number]

export const STATUS_LABELS: Record<AppStatus, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  in_review: 'In review',
  recommended: 'Awaiting decision',
  approved: 'Approved for deployment',
  approved_with_conditions: 'Approved with conditions',
  changes_required: 'Changes required',
  rejected: 'Rejected',
}

export const OUTCOMES = [
  'approved',
  'approved_with_conditions',
  'changes_required',
  'rejected',
] as const
export type Outcome = (typeof OUTCOMES)[number]

export const OUTCOME_LABELS: Record<Outcome, string> = {
  approved: STATUS_LABELS.approved,
  approved_with_conditions: STATUS_LABELS.approved_with_conditions,
  changes_required: STATUS_LABELS.changes_required,
  rejected: STATUS_LABELS.rejected,
}

export const RATINGS = ['pass', 'fail', 'na'] as const
export type Rating = (typeof RATINGS)[number]
export const RATING_LABELS: Record<Rating, string> = {
  pass: 'Pass',
  fail: 'Fail',
  na: 'Not applicable',
}

export interface ChecklistItem {
  id: string
  text: string
}
export interface ChecklistSection {
  id: string
  title: string
  items: ChecklistItem[]
}

// Starter checklist: IT must verify it against the CAAS vibe code policy and IM8.
export const CHECKLIST: readonly ChecklistSection[] = [
  {
    id: 'security',
    title: 'Security',
    items: [
      {
        id: 'sec-1',
        text: 'Sign-in and access control suit the app’s users, and users can only see the data they should.',
      },
      {
        id: 'sec-2',
        text: 'No passwords, keys or tokens are stored in the code or shared files.',
      },
      {
        id: 'sec-3',
        text: 'All inputs are validated and the app is not open to common attacks.',
      },
      {
        id: 'sec-4',
        text: 'Third-party libraries are from trusted sources and are kept up to date.',
      },
      {
        id: 'sec-5',
        text: 'Error messages and logs do not expose sensitive information.',
      },
    ],
  },
  {
    id: 'data',
    title: 'Data protection',
    items: [
      {
        id: 'dat-1',
        text: 'The data classification declared matches the data the app actually handles.',
      },
      {
        id: 'dat-2',
        text: 'Personal data is collected only where necessary, and its purpose is stated.',
      },
      {
        id: 'dat-3',
        text: 'Data is stored and sent securely, in approved locations.',
      },
      {
        id: 'dat-4',
        text: 'A retention and deletion approach for the data is defined.',
      },
      {
        id: 'dat-5',
        text: 'Third-party services receive only data they are cleared for.',
      },
    ],
  },
  {
    id: 'code',
    title: 'Code quality',
    items: [
      {
        id: 'cod-1',
        text: 'The code is readable and maintainable, and its purpose is documented.',
      },
      {
        id: 'cod-2',
        text: 'Automated checks pass (type checks, linting, tests where they exist).',
      },
      {
        id: 'cod-3',
        text: 'The AI-generated code was reviewed by a person, and the owner can explain how the app works.',
      },
      {
        id: 'cod-4',
        text: 'Dependencies are listed and the app builds cleanly.',
      },
    ],
  },
  {
    id: 'infra',
    title: 'Infrastructure',
    items: [
      {
        id: 'inf-1',
        text: 'The hosting and deployment plan is on approved government platforms.',
      },
      {
        id: 'inf-2',
        text: 'Backups and recovery are considered for the data stored.',
      },
      {
        id: 'inf-3',
        text: 'The app has a named owner and support contact after deployment.',
      },
      {
        id: 'inf-4',
        text: 'The expected number of users and load are reasonable for the setup.',
      },
      {
        id: 'inf-5',
        text: 'Logging and monitoring are available to investigate issues.',
      },
    ],
  },
]

export const CHECKLIST_ITEM_IDS: readonly string[] = CHECKLIST.flatMap((s) =>
  s.items.map((i) => i.id),
)

export const DATA_CLASSIFICATIONS = [
  'official_open',
  'restricted_sensitive_normal',
  'above_restricted',
] as const
export type DataClassification = (typeof DATA_CLASSIFICATIONS)[number]
export const DATA_CLASSIFICATION_LABELS: Record<DataClassification, string> = {
  official_open: 'Official (Open) / Non-Sensitive',
  restricted_sensitive_normal: 'Restricted / Sensitive Normal',
  above_restricted: 'Above Restricted / Sensitive Normal',
}

export const DATA_TYPES = [
  'No personal or sensitive data',
  'NRIC / FIN',
  'Other personal data (e.g. name, email, phone)',
  'Financial data',
  'Health data',
  'Other',
] as const

export const AUDIENCES = ['internal', 'public'] as const
export type Audience = (typeof AUDIENCES)[number]
export const AUDIENCE_LABELS: Record<Audience, string> = {
  internal: 'Internal (public officers only)',
  public: 'Public (members of the public)',
}

export const USER_BANDS = [
  'Under 50',
  '50 to 500',
  '501 to 5,000',
  'Over 5,000',
] as const

export const MAX_DOCUMENT_BYTES = 250 * 1024
export const MAX_DOCUMENTS = 5
export const ALLOWED_DOCUMENT_EXTENSIONS = [
  'pdf',
  'doc',
  'docx',
  'png',
  'jpg',
  'jpeg',
] as const
