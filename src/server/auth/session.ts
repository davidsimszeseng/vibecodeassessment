import {
  deleteCookie,
  getCookie,
  setCookie,
} from '@tanstack/react-start/server'
import { getIronSession, type SessionOptions } from 'iron-session'

import { env } from '#/env'

export type SessionData = {
  userId?: string // the user's email address
}

const sessionOptions: SessionOptions = {
  password: { '1': env.SESSION_SECRET },
  cookieName: 'auth.session-token',
  ttl: 60 * 60 * 24 * 7, // 7 days
  cookieOptions: {
    secure: env.NODE_ENV === 'production',
    path: '/',
    sameSite: 'lax',
    httpOnly: true,
  },
}

/** Reads/writes the iron-session cookie of the current request. */
export const getSession = () =>
  getIronSession<SessionData>(
    {
      get: (name) => {
        const value = getCookie(name)
        return value === undefined ? undefined : { name, value }
      },
      set: (name, value, options) =>
        value === ''
          ? deleteCookie(name)
          : setCookie(name, value, {
              ...options,
              expires:
                typeof options.expires === 'number'
                  ? new Date(options.expires)
                  : options.expires,
            }),
    },
    sessionOptions,
  )
