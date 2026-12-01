import { afterEach, describe, expect, it, vi } from 'vitest'

const ai = vi.hoisted(() => ({
  generateText: vi.fn(async () => ({ text: 'hi' })),
  generateObject: vi.fn(async () => ({ object: { ok: true } })),
  streamText: vi.fn(() => ({})),
}))
vi.mock('ai', () => ai)

const chatModel = vi.hoisted(() => vi.fn((id: string) => ({ id })))
const createOpenAICompatible = vi.hoisted(() =>
  vi.fn((_opts: unknown) => ({ chatModel })),
)
vi.mock('@ai-sdk/openai-compatible', () => ({ createOpenAICompatible }))

async function loadClient(configured = true) {
  vi.resetModules()
  vi.unstubAllEnvs()
  if (configured) {
    vi.stubEnv(
      'SPACESHIP_PROJECT_SERVICES_API_BASE_URL',
      'http://proxy.test/v1',
    )
    vi.stubEnv('SPACESHIP_PROJECT_SERVICES_API_KEY', 'secret')
  }
  return (await import('#/lib/llm/LLMClient')).LLMClient
}

const messages = [{ role: 'user' as const, content: 'hello' }]

describe('LLMClient', () => {
  afterEach(() => vi.clearAllMocks())

  it('throws without project services credentials', async () => {
    const LLMClient = await loadClient(false)
    expect(() => new LLMClient('gpt4o:rsn')).toThrow('no API key')
  })

  it('points the provider at the project services LLM proxy', async () => {
    const LLMClient = await loadClient()
    new LLMClient('gpt4o:rsn')
    expect(createOpenAICompatible).toHaveBeenCalledWith(
      expect.objectContaining({
        baseURL: 'http://proxy.test/v1/llm',
        apiKey: 'secret',
      }),
    )
  })

  it('reroutes deprecated models', async () => {
    const LLMClient = await loadClient()
    new LLMClient('claude-sonnet-4-20250514-v1:rsn').getModel()
    expect(chatModel).toHaveBeenCalledWith('claude-sonnet-4-5-20250929-v1:rsn')
  })

  it('applies system prompt, temperature and max tokens', async () => {
    const LLMClient = await loadClient()
    await new LLMClient('gpt4o:rsn')
      .withSystemPrompt('be brief')
      .withTemperature(0.5)
      .withMaxTokens(100)
      .generateText(messages)
    expect(ai.generateText).toHaveBeenCalledWith(
      expect.objectContaining({
        temperature: 0.5,
        maxOutputTokens: 100,
        messages: [{ role: 'system', content: 'be brief' }, ...messages],
      }),
    )
  })

  it('applies max tokens when streaming', async () => {
    const LLMClient = await loadClient()
    new LLMClient('gpt4o:rsn').withMaxTokens(50).streamText(messages)
    expect(ai.streamText).toHaveBeenCalledWith(
      expect.objectContaining({ maxOutputTokens: 50 }),
    )
  })
})
