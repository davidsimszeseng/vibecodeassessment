import { beforeEach, describe, expect, it } from 'vitest'

import { trackEventSchema } from '#/schemas/analytics'

describe('trackEventSchema', () => {
  const id = '3f6f8dd0-1eff-4eac-85be-4892125d2eb3'
  it('accepts a well-formed event', () => {
    expect(
      trackEventSchema.safeParse({
        visitorId: id,
        sessionId: id,
        eventName: 'task_created',
        properties: { taskId: '1' },
        url: 'http://x',
      }).success,
    ).toBe(true)
  })
  it('rejects non-uuid ids and empty names', () => {
    expect(
      trackEventSchema.safeParse({
        visitorId: 'x',
        sessionId: id,
        eventName: 'a',
        url: '',
      }).success,
    ).toBe(false)
    expect(
      trackEventSchema.safeParse({
        visitorId: id,
        sessionId: id,
        eventName: '',
        url: '',
      }).success,
    ).toBe(false)
  })
})

describe('cookie helpers', () => {
  beforeEach(() => {
    // no DOM in the node test environment
    delete (globalThis as { document?: unknown }).document
  })
  it('are no-ops on the server', async () => {
    const { getVisitorId, setCookie } = await import('#/lib/analytics')
    expect(getVisitorId()).toBeNull()
    expect(() => setCookie('a', 'b')).not.toThrow()
  })
})
