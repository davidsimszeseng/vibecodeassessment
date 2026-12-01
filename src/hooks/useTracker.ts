import { useEffect } from 'react'

import {
  getCookie,
  SESSION_COOKIE,
  SESSION_EXPIRY_MINUTES,
  setCookie,
  VISITOR_COOKIE,
  VISITOR_EXPIRY_DAYS,
} from '#/lib/analytics'
import { trackVisit } from '#/server/analytics'

/**
 * Tracks page visits with visitor and session identification.
 *
 * Only tracks when:
 * - running in production (hostname ends with .spaceship.gov.sg)
 * - on the first page load of a session (tracked via the session cookie)
 */
export const useTracker = (): void => {
  useEffect(() => {
    if (!window.location.hostname.endsWith('.spaceship.gov.sg')) return

    let visitorId = getCookie(VISITOR_COOKIE)
    if (!visitorId) {
      visitorId = crypto.randomUUID()
      setCookie(VISITOR_COOKIE, visitorId, VISITOR_EXPIRY_DAYS)
    }

    if (getCookie(SESSION_COOKIE)) return
    setCookie(
      SESSION_COOKIE,
      crypto.randomUUID(),
      undefined,
      SESSION_EXPIRY_MINUTES,
    )

    trackVisit({ data: { visitorId } }).catch(() => {})
  }, [])
}
