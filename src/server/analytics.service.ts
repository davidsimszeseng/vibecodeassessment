import { env } from '#/env'
import { createLogger } from '#/lib/logger'

const logger = createLogger('analytics')

export type TrackResult = { success: boolean; reason?: string }

/** POSTs to the Spaceship analytics proxy. Never throws: analytics must not break the app. */
export async function postAnalytics(
  path: 'track' | 'event',
  payload: Record<string, unknown>,
): Promise<TrackResult> {
  const baseUrl = env.SPACESHIP_PROJECT_SERVICES_API_BASE_URL
  const apiKey = env.SPACESHIP_PROJECT_SERVICES_API_KEY
  if (!baseUrl || !apiKey) {
    return { success: false, reason: 'api_not_configured' }
  }

  try {
    const response = await fetch(`${baseUrl}/analytics/${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })
    if (!response.ok) {
      logger.error(
        { status: response.status, path },
        'analytics request failed',
      )
      return { success: false, reason: 'api_error' }
    }
    return { success: true }
  } catch (err) {
    logger.error({ err, path }, 'analytics request errored')
    return { success: false, reason: 'network_error' }
  }
}
