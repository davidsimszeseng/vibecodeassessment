import { beforeEach, describe, expect, it, vi } from 'vitest'

import { CHECKLIST_ITEM_IDS } from '#/constants/assessment'
import type { ChecklistAnswers } from '#/schemas/registration'
import type { Access } from '#/types/apps'

type Row = Record<string, unknown> & { id: string }

// In-memory stand-in for the DynamoDB models: keeps these tests offline.
const makeTable = vi.hoisted(() => {
  let counter = 0
  return () => {
    const rows = new Map<string, Row>()
    return {
      rows,
      create: async (input: Record<string, unknown>) => {
        const row = {
          round: 0,
          name: '',
          firstSubmittedAt: '',
          lastSubmittedAt: '',
          decidedAt: '',
          checklist: '{}',
          assessorEmail: '',
          assessorSummary: '',
          recommendation: '',
          recommendedAt: '',
          decision: '',
          decisionComment: '',
          deciderEmail: '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          ...input,
          id: `id-${++counter}`,
        } as Row
        rows.set(row.id, row)
        return row
      },
      get: async (id: string) => rows.get(id) ?? null,
      updateById: async (id: string, data: Record<string, unknown>) => {
        const row = rows.get(id)
        if (!row) return null
        Object.assign(row, data, { updatedAt: new Date().toISOString() })
        return row
      },
      delete: async (id: string) => void rows.delete(id),
      getAll: async () => [...rows.values()],
      findMany: async (where: Record<string, unknown>) =>
        [...rows.values()].filter((r) =>
          Object.entries(where).every(([k, v]) => r[k] === v),
        ),
    }
  }
})

const tables = vi.hoisted(() => ({
  AppRegistration: undefined as unknown as ReturnType<typeof makeTable>,
  SubmissionRound: undefined as unknown as ReturnType<typeof makeTable>,
  AppDocument: undefined as unknown as ReturnType<typeof makeTable>,
}))
const sent = vi.hoisted(
  () => [] as Array<{ recipient: string; subject: string }>,
)

vi.mock('#/models', () => {
  tables.AppRegistration = makeTable()
  tables.SubmissionRound = makeTable()
  tables.AppDocument = makeTable()
  return { ...tables }
})
vi.mock('#/server/db', () => ({ ensureDatabase: async () => true }))
vi.mock('#/lib/mail', () => ({
  sendMail: async (m: { recipient: string; subject: string }) =>
    void sent.push(m),
}))

const service = await import('#/server/apps.service')
const { getAccess } = await import('#/server/roles')

const officer: Access = getAccess('officer@open.gov.sg')
const itStaff: Access = getAccess('david_sim@caas.gov.sg')

const details = {
  name: 'Leave tracker',
  purpose: 'Tracks leave',
  department: 'Corporate Services',
  contactOfficer: 'Officer',
  contactEmail: 'officer@open.gov.sg',
  appLink: 'https://example.gov.sg',
  dataClassification: 'restricted_sensitive_normal' as const,
  dataTypes: ['Other personal data (e.g. name, email, phone)' as const],
  thirdPartyServices: 'None',
  audience: 'internal' as const,
  userBand: '50 to 500' as const,
}

const fullChecklist = (): ChecklistAnswers =>
  Object.fromEntries(
    CHECKLIST_ITEM_IDS.map((id) => [
      id,
      { rating: 'pass' as const, comment: '' },
    ]),
  )

const submitNewApp = async () => {
  const { id } = await service.saveDraft(officer.email, undefined, details)
  await service.submitApp(officer.email, id)
  return id
}

describe('app assessment workflow', () => {
  beforeEach(() => {
    for (const table of Object.values(tables)) table.rows.clear()
    sent.length = 0
  })

  it('takes an app from submission to approval and emails each party', async () => {
    const id = await submitNewApp()
    expect(sent.at(-1)?.recipient).toBe('david_sim@caas.gov.sg')

    await service.saveAssessment(itStaff, {
      appId: id,
      checklist: {},
      summary: '',
    })
    expect(sent.at(-1)?.recipient).toBe(officer.email)

    await service.recommend(itStaff, {
      appId: id,
      checklist: fullChecklist(),
      summary: 'Looks fine',
      recommendation: 'approved',
    })
    const decision = await service.decide(itStaff, {
      appId: id,
      decision: 'approved',
      comment: '',
    })
    expect(decision).toMatchObject({ status: 'approved', emailFailed: false })

    const { app } = await service.getAppDetail(id, officer)
    expect(app.status).toBe('approved')
    expect(app.decidedAt).not.toBe('')
  })

  it('blocks submission when data is above Restricted / Sensitive Normal', async () => {
    const { id } = await service.saveDraft(officer.email, undefined, {
      ...details,
      dataClassification: 'above_restricted',
    })
    await expect(service.submitApp(officer.email, id)).rejects.toThrow(
      'cannot hold data above',
    )
  })

  it('requires every checklist item to be rated before recommending', async () => {
    const id = await submitNewApp()
    await service.saveAssessment(itStaff, {
      appId: id,
      checklist: {},
      summary: '',
    })
    await expect(
      service.recommend(itStaff, {
        appId: id,
        checklist: {},
        summary: '',
        recommendation: 'approved',
      }),
    ).rejects.toThrow('rate every checklist item')
  })

  it('keeps round history when changes are required and the officer resubmits', async () => {
    const id = await submitNewApp()
    await service.saveAssessment(itStaff, {
      appId: id,
      checklist: {},
      summary: '',
    })
    await service.recommend(itStaff, {
      appId: id,
      checklist: fullChecklist(),
      summary: '',
      recommendation: 'changes_required',
    })
    await service.decide(itStaff, {
      appId: id,
      decision: 'changes_required',
      comment: 'Add a retention policy',
    })

    const resubmitted = await service.submitApp(officer.email, id)
    expect(resubmitted.roundNumber).toBe(2)

    const detail = await service.getAppDetail(id, officer)
    expect(detail.app.status).toBe('submitted')
    expect(detail.rounds.map((r) => r.roundNumber)).toEqual([1, 2])
    expect(detail.rounds[0]?.decisionComment).toBe('Add a retention policy')
  })

  it('stops IT users assessing or deciding on their own apps', async () => {
    const { id } = await service.saveDraft(itStaff.email, undefined, details)
    await service.submitApp(itStaff.email, id)
    await expect(
      service.saveAssessment(itStaff, {
        appId: id,
        checklist: {},
        summary: '',
      }),
    ).rejects.toThrow('you registered yourself')
  })

  it('hides unfinished assessments from the officer and other officers', async () => {
    const id = await submitNewApp()
    await service.saveAssessment(itStaff, {
      appId: id,
      checklist: fullChecklist(),
      summary: 'Draft notes',
    })
    const asOfficer = await service.getAppDetail(id, officer)
    expect(asOfficer.rounds[0]?.assessorSummary).toBe('')
    expect(asOfficer.rounds[0]?.checklist).toEqual({})
    await expect(
      service.getAppDetail(id, getAccess('other@open.gov.sg')),
    ).rejects.toThrow('App not found')
  })

  it('rejects documents that are too large or have the wrong type', async () => {
    const { id } = await service.saveDraft(officer.email, undefined, details)
    const pdf = Buffer.from('%PDF-1.4 test').toString('base64')
    await expect(
      service.uploadDocument(officer.email, {
        appId: id,
        fileName: 'notes.pdf',
        dataBase64: pdf,
      }),
    ).resolves.toMatchObject({ document: { fileName: 'notes.pdf' } })
    await expect(
      service.uploadDocument(officer.email, {
        appId: id,
        fileName: 'script.exe',
        dataBase64: pdf,
      }),
    ).rejects.toThrow('Only PDF')
    await expect(
      service.uploadDocument(officer.email, {
        appId: id,
        fileName: 'big.pdf',
        dataBase64: Buffer.alloc(251 * 1024, 1).toString('base64'),
      }),
    ).rejects.toThrow('larger than')
  })

  it('summarises counts and average days to decision', async () => {
    const id = await submitNewApp()
    await service.saveAssessment(itStaff, {
      appId: id,
      checklist: {},
      summary: '',
    })
    await service.recommend(itStaff, {
      appId: id,
      checklist: fullChecklist(),
      summary: '',
      recommendation: 'rejected',
    })
    await service.decide(itStaff, {
      appId: id,
      decision: 'rejected',
      comment: 'No',
    })

    const stats = await service.getSummary(itStaff)
    expect(stats.counts.rejected).toBe(1)
    expect(stats.decidedCount).toBe(1)
    expect(stats.firstRoundDecisionShare).toBe(1)
    await expect(service.getSummary(officer)).rejects.toThrow('Only IT staff')
  })
})
