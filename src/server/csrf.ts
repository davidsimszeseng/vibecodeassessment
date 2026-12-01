import { createLogger } from '#/lib/logger'

const logger = createLogger('csrf')

/**
 * CSRF only needs to guard requests that change state. Safe methods are exempt:
 * the proxy strips Origin/Referer from same-origin GETs, and a cross-site page
 * can't read a GET response anyway. So server functions that mutate data must
 * use `method: 'POST'`; never put side effects in a GET server function.
 */
export const isSafeMethod = (method: string): boolean =>
  method === 'GET' || method === 'HEAD'

const firstValue = (value: string | null) => value?.split(',')[0]?.trim()

// Spaceship serves prototypes at https://<id>.on.<platform domain>, e.g.
// https://my-app.on.staging.spaceship.gov.sg. The Spaceship proxy rewrites
// Host / X-Forwarded-Host to the Amplify domain, so the app can't learn its
// public origin from the request; trust the platform's hostname pattern instead.
// The Spaceship preview proxy is different: it drops `Host` and forwards `Origin`
// unchanged (the backend's origin, not `*.on.<platform domain>`), so `isOwnOrigin`
// passes there only if `X-Forwarded-Host` survives CloudFront and the ALB and matches.
// Note: sibling prototypes are same-site, so this doesn't stop one prototype
// from calling another's server functions. Set an explicit origin list instead
// if that matters.
const SPACESHIP_ORIGIN =
  /^https:\/\/[a-z0-9-]+\.on\.([a-z0-9-]+\.)*spaceship\.gov\.sg$/

/**
 * Whether `origin` (an `Origin` header value) is this app's own public origin.
 *
 * Behind a reverse proxy (Spaceship in front of Amplify) the request URL
 * the server sees is the internal one, so Start's default check, which compares
 * `Origin` to the request URL, fails. Compare the origin's host to the hosts the
 * request was actually addressed to instead. Browsers won't let a cross-site
 * page set `Host` / `X-Forwarded-Host`, so this doesn't weaken the check.
 */
export const isOwnOrigin = (origin: string, request: Request): boolean => {
  let host: string
  try {
    const url = new URL(origin)
    host = url.host
    if (SPACESHIP_ORIGIN.test(url.origin)) return true
  } catch {
    return false
  }
  const { headers } = request
  const ownHosts = [
    firstValue(headers.get('x-forwarded-host')),
    firstValue(headers.get('host')),
    new URL(request.url).host,
  ]
  return ownHosts.includes(host)
}

/** 403 for a rejected server-function request, logging what was seen so a misconfigured proxy can be diagnosed. */
export const csrfFailureResponse = (request: Request): Response => {
  const h = request.headers
  logger.warn(
    {
      url: request.url,
      origin: h.get('origin'),
      secFetchSite: h.get('sec-fetch-site'),
      referer: h.get('referer'),
      host: h.get('host'),
      xForwardedHost: h.get('x-forwarded-host'),
      xForwardedProto: h.get('x-forwarded-proto'),
    },
    'server function request rejected by CSRF check',
  )
  return new Response('Forbidden', { status: 403 })
}
