import { AUTHENTICATED_HOME } from '#/lib/routes'

/**
 * Returns `url` if it is a same-origin relative path (e.g. `/admin?x=1`),
 * otherwise the authenticated home. Guards against open redirects like
 * `//evil.com` or `https://evil.com`.
 */
export const safeCallbackUrl = (url: unknown): string => {
  if (
    typeof url === 'string' &&
    url.startsWith('/') &&
    !url.startsWith('//') &&
    !url.startsWith('/\\')
  ) {
    return url
  }
  return AUTHENTICATED_HOME
}
