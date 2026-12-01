import { afterEach, describe, expect, it, vi } from 'vitest'

const mail = { recipient: 'a@open.gov.sg', subject: 'Hi', body: '<p>Hi</p>' }

async function loadMail(vars: Record<string, string>) {
  vi.resetModules()
  vi.unstubAllEnvs()
  for (const [k, v] of Object.entries(vars)) vi.stubEnv(k, v)
  return (await import('#/lib/mail')).sendMail
}

const configured = {
  SPACESHIP_PROJECT_SERVICES_API_BASE_URL: 'http://proxy.test/v1',
  SPACESHIP_PROJECT_SERVICES_API_KEY: 'secret',
}

describe('sendMail', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('skips the network when unconfigured', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const sendMail = await loadMail({})
    await sendMail(mail)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('posts to the proxy with the bearer key', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const sendMail = await loadMail(configured)
    await sendMail(mail)
    expect(fetchMock).toHaveBeenCalledWith(
      'http://proxy.test/v1/email/send',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer secret' }),
        body: JSON.stringify(mail),
      }),
    )
  })

  it('throws the proxy error message on failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ message: 'bad sender' }), {
            status: 400,
          }),
        ),
    )
    const sendMail = await loadMail(configured)
    await expect(sendMail(mail)).rejects.toThrow('bad sender')
  })
})
