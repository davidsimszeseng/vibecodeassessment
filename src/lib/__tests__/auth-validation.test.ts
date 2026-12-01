import { describe, expect, it } from 'vitest'

import { isGovEmail } from '#/lib/email'
import { safeCallbackUrl } from '#/lib/url'
import { emailSignInSchema, emailVerifyOtpSchema } from '#/schemas/auth'

describe('isGovEmail', () => {
  it.each(['a@open.gov.sg', 'a@gov.sg', 'a@sgh.com.sg'])('accepts %s', (e) =>
    expect(isGovEmail(e)).toBe(true),
  )
  it.each(['a@gmail.com', 'a@evilgov.sg', 'a@gov.sg.evil.com', 'nope', 42])(
    'rejects %s',
    (e) => expect(isGovEmail(e)).toBe(false),
  )
})

describe('auth schemas', () => {
  it('normalises the email', () => {
    expect(
      emailSignInSchema.parse({ email: '  Jane@Open.GOV.sg ' }).email,
    ).toBe('jane@open.gov.sg')
  })
  it('requires a 6 char OTP', () => {
    const base = { email: 'a@open.gov.sg' }
    expect(
      emailVerifyOtpSchema.safeParse({ ...base, token: 'ABC' }).success,
    ).toBe(false)
    expect(
      emailVerifyOtpSchema.safeParse({ ...base, token: 'ABC234' }).success,
    ).toBe(true)
  })
})

describe('safeCallbackUrl', () => {
  it('keeps same-origin paths', () => {
    expect(safeCallbackUrl('/admin?x=1')).toBe('/admin?x=1')
  })
  it.each([undefined, '', 'https://evil.com', '//evil.com', '/\\evil.com'])(
    'falls back for %s',
    (u) => expect(safeCallbackUrl(u)).toBe('/admin'),
  )
})
