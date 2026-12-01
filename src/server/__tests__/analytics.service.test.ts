import { afterEach, describe, expect, it, vi } from 'vitest'

async function load(configured: boolean) {
  vi.resetModules()
  vi.unstubAllEnvs()
  if (configured) {
    vi.stubEnv(
      'SPACESHIP_PROJECT_SERVICES_API_BASE_URL',
      'http://proxy.test/v1',
    )
    vi.stubEnv('SPACESHIP_PROJECT_SERVICES_API_KEY', 'secret')
  }
  return (await import('#/server/analytics.service')).postAnalytics
}

describe('postAnalytics', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('reports api_not_configured without calling out', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const post = await load(false)
    expect(await post('track', {})).toEqual({
      success: false,
      reason: 'api_not_configured',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('posts to the analytics endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null))
    vi.stubGlobal('fetch', fetchMock)
    const post = await load(true)
    expect(await post('event', { eventName: 'x' })).toEqual({ success: true })
    expect(fetchMock).toHaveBeenCalledWith(
      'http://proxy.test/v1/analytics/event',
      expect.objectContaining({ body: JSON.stringify({ eventName: 'x' }) }),
    )
  })

  it('maps HTTP and network failures without throwing', async () => {
    const post = await load(true)
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 500 })),
    )
    expect(await post('track', {})).toEqual({
      success: false,
      reason: 'api_error',
    })
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')))
    expect(await post('track', {})).toEqual({
      success: false,
      reason: 'network_error',
    })
  })
})
