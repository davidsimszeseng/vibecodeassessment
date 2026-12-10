import { describe, expect, it, vi } from 'vitest'

// Start only recognises a server function call by the `x-tsr-serverFn` header,
// which the Spaceship proxy strips. Without it a non-object result (undefined,
// null, primitive) produces no response and a 500. Every server function must
// therefore return an object or array.

type Handler = (opts: { data: unknown }) => unknown

vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => {
    const builder = {
      validator: () => builder,
      handler: (fn: Handler) => {
        const marker = { handler: fn }
        return marker
      },
    }
    return builder
  },
}))

vi.mock('#/server/analytics.service', () => ({
  postAnalytics: async () => ({ success: true }),
}))
vi.mock('#/server/auth/auth.service', () => ({
  issueOtp: async () => ({ otpPrefix: 'ABC' }),
  verifyToken: async () => undefined,
  getOrCreateUser: async () => ({
    email: 'a@open.gov.sg',
    name: 'a',
    image: null,
  }),
  getUser: async () => null,
}))
vi.mock('#/server/auth/session', () => ({
  getSession: async () => ({
    userId: 'a@open.gov.sg',
    save: async () => undefined,
  }),
}))
vi.mock('#/server/apps.service', () => ({
  listMyApps: async () => [],
  listAllApps: async () => [],
  getAppDetail: async () => ({}),
  saveDraft: async () => ({ id: 'x' }),
  submitApp: async () => ({ id: 'x' }),
  uploadDocument: async () => ({}),
  deleteDocument: async () => ({ id: 'x' }),
  downloadDocument: async () => ({}),
  saveAssessment: async () => ({}),
  recommend: async () => ({}),
  decide: async () => ({}),
  getSummary: async () => ({}),
}))

const data = {
  email: 'a@open.gov.sg',
  token: 'ABC234',
  visitorId: 'v',
  sessionId: 's',
  eventName: 'e',
  url: 'u',
}

const modules = {
  auth: () => import('#/server/auth'),
  analytics: () => import('#/server/analytics'),
  apps: () => import('#/server/apps'),
}

describe.each(Object.entries(modules))('%s server functions', (_name, load) => {
  it('return objects, never undefined/null/primitives', async () => {
    const mod = (await load()) as Record<string, { handler?: Handler }>
    const fns = Object.entries(mod).filter(
      ([, v]) => typeof v?.handler === 'function',
    )
    expect(fns.length).toBeGreaterThan(0)
    for (const [fnName, fn] of fns) {
      const result = await fn.handler!({ data })
      expect(typeof result, `${fnName} result`).toBe('object')
      expect(result, `${fnName} result`).not.toBeNull()
    }
  })
})
