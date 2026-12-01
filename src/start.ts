import {
  createCsrfMiddleware,
  createIsomorphicFn,
  createStart,
} from '@tanstack/react-start'

import { diagnoseServerFnRequests } from '#/server/diagnostics'
import { logServerFnErrors } from '#/server/logging'
import { csrfFailureResponse, isOwnOrigin, isSafeMethod } from '#/server/csrf'

// Built inside `.server()` so the compiler strips it (and its server-only
// imports, e.g. the logger) from the client bundle.
const getCsrfMiddleware = createIsomorphicFn().server(() =>
  createCsrfMiddleware({
    filter: (ctx) =>
      ctx.handlerType === 'serverFn' && !isSafeMethod(ctx.request.method),
    origin: (origin, ctx) => isOwnOrigin(origin, ctx.request),
    failureResponse: (ctx) => csrfFailureResponse(ctx.request),
  }),
)

export const startInstance = createStart(() => ({
  functionMiddleware: [logServerFnErrors],
  requestMiddleware: [diagnoseServerFnRequests, getCsrfMiddleware()].filter(
    (m) => m !== undefined,
  ),
}))
