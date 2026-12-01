import { useCallback } from 'react'

import { getSessionId, getVisitorId } from '#/lib/analytics'
import { trackEvent } from '#/server/analytics'

/**
 * Returns a `trackUserEvent(eventName, properties?)` function that records a
 * named event against the current visitor and session. Fire-and-forget: it
 * never blocks the caller or throws. Silently dropped until the session
 * has been established by the pageview tracker.
 *
 * Usage:
 *   const trackUserEvent = useTrackUserEvent()
 *   trackUserEvent('task_created', { taskId: '123' })
 */
export const useTrackUserEvent = () =>
  useCallback((eventName: string, properties?: Record<string, unknown>) => {
    const visitorId = getVisitorId()
    const sessionId = getSessionId()
    if (!visitorId || !sessionId) return

    trackEvent({
      data: {
        visitorId,
        sessionId,
        eventName,
        properties,
        url: window.location.href,
      },
    }).catch(() => {})
  }, [])
