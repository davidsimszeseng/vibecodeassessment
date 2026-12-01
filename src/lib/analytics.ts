export const VISITOR_COOKIE = '_vid'
export const SESSION_COOKIE = '_vsid'

export const VISITOR_EXPIRY_DAYS = 365
export const SESSION_EXPIRY_MINUTES = 30

export const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null
  const cookies = document.cookie.split(';')
  for (const cookie of cookies) {
    const [key, value] = cookie.trim().split('=')
    if (key === name) return value ?? null
  }
  return null
}

export const setCookie = (
  name: string,
  value: string,
  expiryDays?: number,
  expiryMinutes?: number,
): void => {
  if (typeof document === 'undefined') return
  let expires = ''
  if (expiryDays !== undefined) {
    const date = new Date()
    date.setTime(date.getTime() + expiryDays * 24 * 60 * 60 * 1000)
    expires = `; expires=${date.toUTCString()}`
  } else if (expiryMinutes !== undefined) {
    const date = new Date()
    date.setTime(date.getTime() + expiryMinutes * 60 * 1000)
    expires = `; expires=${date.toUTCString()}`
  }
  document.cookie = `${name}=${value}${expires}; path=/; SameSite=Lax`
}

/** Returns the visitor ID from the _vid cookie, or null if not yet set. */
export const getVisitorId = (): string | null => getCookie(VISITOR_COOKIE)

/** Returns the session ID from the _vsid cookie, or null if not yet set. */
export const getSessionId = (): string | null => getCookie(SESSION_COOKIE)
