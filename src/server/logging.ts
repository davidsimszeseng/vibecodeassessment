import { createMiddleware } from '@tanstack/react-start'

import { createLogger } from '#/lib/logger'

const logger = createLogger('server-fn')

/** Logs errors thrown by server functions (otherwise the host only sees a bare 500). */
export const logServerFnErrors = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    try {
      return await next()
    } catch (err) {
      // Redirects and not-founds are thrown as non-Error values on purpose.
      if (err instanceof Error) {
        logger.error({ err }, 'server function failed')
      }
      throw err
    }
  },
)
