import { describe, expect, it } from 'vitest'

import { isOwnOrigin, isSafeMethod } from '#/server/csrf'

const req = (
  headers: Record<string, string>,
  url = 'http://internal.test/_serverFn/x',
) => new Request(url, { headers })

describe('isOwnOrigin', () => {
  it('accepts the origin matching X-Forwarded-Host', () => {
    const r = req({ 'x-forwarded-host': 'app.on.staging.spaceship.gov.sg' })
    expect(isOwnOrigin('https://app.on.staging.spaceship.gov.sg', r)).toBe(true)
  })

  it('accepts the first host of a forwarded chain', () => {
    const r = req({ 'x-forwarded-host': 'app.example.com, cdn.internal' })
    expect(isOwnOrigin('https://app.example.com', r)).toBe(true)
  })

  it('accepts the origin matching the request URL', () => {
    expect(isOwnOrigin('http://internal.test', req({}))).toBe(true)
  })

  it('accepts Spaceship prototype origins even when the proxy rewrote the host', () => {
    const r = req({
      host: 'main.abc.amplifyapp.com',
      'x-forwarded-host': 'main.abc.amplifyapp.com',
    })
    expect(
      isOwnOrigin('https://subeesh-ts-test.on.staging.spaceship.gov.sg', r),
    ).toBe(true)
    expect(isOwnOrigin('https://subeesh-ts-test.on.spaceship.gov.sg', r)).toBe(
      true,
    )
  })

  it('rejects look-alike Spaceship origins', () => {
    const r = req({})
    for (const o of [
      'http://app.on.spaceship.gov.sg',
      'https://app.on.spaceship.gov.sg.evil.com',
      'https://evil.com/.on.spaceship.gov.sg',
      'https://app.spaceship.gov.sg',
      'https://app.on.notspaceship.gov.sg',
      'https://app@evil.com',
    ]) {
      expect(isOwnOrigin(o, r)).toBe(false)
    }
  })

  it('rejects other origins', () => {
    const r = req({ 'x-forwarded-host': 'app.example.com' })
    expect(isOwnOrigin('https://evil.example.com', r)).toBe(false)
    expect(isOwnOrigin('https://app.example.com.evil.com', r)).toBe(false)
  })

  it('rejects malformed origins', () => {
    expect(isOwnOrigin('null', req({}))).toBe(false)
  })
})

describe('isSafeMethod', () => {
  it('exempts only GET and HEAD', () => {
    expect(['GET', 'HEAD'].every(isSafeMethod)).toBe(true)
    expect(['POST', 'PUT', 'PATCH', 'DELETE'].some(isSafeMethod)).toBe(false)
  })
})
