import { createMiddleware } from '@tanstack/react-start'

import { createLogger } from '#/lib/logger'

const logger = createLogger('server-fn-diagnostics')

/**
 * Logs server-function requests that end without a response ("Internal Server
 * Error" from Start's middleware runner) or whose request signal is aborted,
 * with timing and the headers a proxy may have set.
 */
export const diagnoseServerFnRequests = createMiddleware({
  type: 'request',
}).server(async ({ request, handlerType, next }) => {
  if (handlerType !== 'serverFn') return next()

  const started = Date.now()
  const h = request.headers
  const details = () => ({
    method: request.method,
    path: new URL(request.url).pathname,
    ms: Date.now() - started,
    aborted: request.signal.aborted,
    abortReason: String(request.signal.reason ?? ''),
    connection: h.get('connection'),
    contentLength: h.get('content-length'),
    transferEncoding: h.get('transfer-encoding'),
    expect: h.get('expect'),
  })

  request.signal.addEventListener('abort', () =>
    logger.warn(details(), 'server function request aborted'),
  )

  const result = await next()
  if (!(result as { response?: unknown } | undefined)?.response) {
    logger.error(details(), 'server function finished without a response')
  }
  return result
})
