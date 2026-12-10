// Server functions must return objects/arrays (see auth.ts for why).
import { createServerFn } from '@tanstack/react-start'

import {
  appIdSchema,
  decideSchema,
  recommendSchema,
  saveAssessmentSchema,
  saveDraftSchema,
  uploadDocumentSchema,
} from '#/schemas/registration'
import {
  decide,
  deleteDocument,
  downloadDocument,
  getAppDetail,
  getSummary,
  listAllApps,
  listMyApps,
  recommend,
  saveAssessment,
  saveDraft,
  submitApp,
  uploadDocument,
} from '#/server/apps.service'
import { getSession } from '#/server/auth/session'
import { getAccess } from '#/server/roles'
import type { Access } from '#/types/apps'

async function requireAccess(): Promise<Access> {
  const session = await getSession()
  if (!session.userId) throw new Error('Please sign in.')
  return getAccess(session.userId)
}

export const getMyAccess = createServerFn({ method: 'GET' }).handler(
  async (): Promise<{ access: Access | null }> => {
    const session = await getSession()
    return { access: session.userId ? getAccess(session.userId) : null }
  },
)

export const getMyApps = createServerFn({ method: 'GET' }).handler(
  async () => ({ apps: await listMyApps((await requireAccess()).email) }),
)

export const getAllApps = createServerFn({ method: 'GET' }).handler(
  async () => ({ apps: await listAllApps(await requireAccess()) }),
)

export const getApp = createServerFn({ method: 'GET' })
  .validator(appIdSchema)
  .handler(async ({ data }) => getAppDetail(data.id, await requireAccess()))

export const saveAppDraft = createServerFn({ method: 'POST' })
  .validator(saveDraftSchema)
  .handler(async ({ data }) =>
    saveDraft((await requireAccess()).email, data.id, data.details),
  )

export const submitAppForReview = createServerFn({ method: 'POST' })
  .validator(appIdSchema)
  .handler(async ({ data }) =>
    submitApp((await requireAccess()).email, data.id),
  )

export const uploadAppDocument = createServerFn({ method: 'POST' })
  .validator(uploadDocumentSchema)
  .handler(async ({ data }) =>
    uploadDocument((await requireAccess()).email, data),
  )

export const deleteAppDocument = createServerFn({ method: 'POST' })
  .validator(appIdSchema)
  .handler(async ({ data }) =>
    deleteDocument((await requireAccess()).email, data.id),
  )

export const getAppDocument = createServerFn({ method: 'GET' })
  .validator(appIdSchema)
  .handler(async ({ data }) => downloadDocument(await requireAccess(), data.id))

export const saveAppAssessment = createServerFn({ method: 'POST' })
  .validator(saveAssessmentSchema)
  .handler(async ({ data }) => saveAssessment(await requireAccess(), data))

export const recommendOutcome = createServerFn({ method: 'POST' })
  .validator(recommendSchema)
  .handler(async ({ data }) => recommend(await requireAccess(), data))

export const decideOutcome = createServerFn({ method: 'POST' })
  .validator(decideSchema)
  .handler(async ({ data }) => decide(await requireAccess(), data))

export const getSummaryStats = createServerFn({ method: 'GET' }).handler(
  async () => ({ stats: await getSummary(await requireAccess()) }),
)
