import { beforeEach, describe, expect, it, vi } from 'vitest'

type Row = { email: string; token: string; attempts: number; expires: string }
const rows = vi.hoisted(() => new Map<string, Row>())
const sent = vi.hoisted(() => [] as Array<{ body: string; recipient: string }>)

vi.mock('#/models', () => ({
  User: {},
  VerificationToken: {
    exists: async (email: string) => rows.has(email),
    get: async (email: string) => rows.get(email) ?? null,
    create: async (row: Row) => void rows.set(row.email, row),
    update: async (email: string, _range: undefined, data: Partial<Row>) => {
      const row = rows.get(email)
      if (!row) return null
      Object.assign(row, data)
      return row
    },
    delete: async (email: string) => void rows.delete(email),
  },
}))
vi.mock('#/server/db', () => ({ ensureDatabase: async () => true }))
vi.mock('#/lib/mail', () => ({
  sendMail: async (m: { body: string; recipient: string }) => void sent.push(m),
}))

const { issueOtp, verifyToken } = await import('#/server/auth/auth.service')

const email = 'jane@open.gov.sg'
const lastOtp = () => /<b>([A-Z0-9]{6})<\/b>/.exec(sent.at(-1)!.body)![1]!

describe('email OTP', () => {
  beforeEach(() => {
    rows.clear()
    sent.length = 0
  })

  it('issues an OTP by email and accepts it once', async () => {
    const { otpPrefix } = await issueOtp(email)
    expect(otpPrefix).toMatch(/^[A-Z]{3}$/)
    expect(sent[0]!.recipient).toBe(email)
    expect(rows.get(email)!.token).not.toContain(lastOtp()) // stored hashed

    await verifyToken({ email, token: lastOtp() })
    await expect(verifyToken({ email, token: lastOtp() })).rejects.toThrow(
      'Invalid login email',
    )
  })

  it('rejects a wrong OTP', async () => {
    await issueOtp(email)
    await expect(verifyToken({ email, token: 'AAAAAA' })).rejects.toThrow(
      'Token is invalid or has expired',
    )
  })

  it('rejects an expired OTP', async () => {
    await issueOtp(email)
    rows.get(email)!.expires = new Date(Date.now() - 1000).toISOString()
    await expect(verifyToken({ email, token: lastOtp() })).rejects.toThrow(
      'Token is invalid or has expired',
    )
  })

  it('locks out after too many attempts', async () => {
    await issueOtp(email)
    const good = lastOtp()
    for (let i = 0; i < 5; i++) {
      await expect(verifyToken({ email, token: 'AAAAAA' })).rejects.toThrow()
    }
    await expect(verifyToken({ email, token: good })).rejects.toThrow(
      'Too many attempts',
    )
  })

  it('resets attempts when a new OTP is issued', async () => {
    await issueOtp(email)
    await expect(verifyToken({ email, token: 'AAAAAA' })).rejects.toThrow()
    await issueOtp(email)
    expect(rows.get(email)!.attempts).toBe(0)
  })
})
