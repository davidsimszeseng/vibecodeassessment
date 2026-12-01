import { createServerFn } from '@tanstack/react-start'

import { trackEventSchema, trackVisitSchema } from '#/schemas/analytics'
import { postAnalytics } from '#/server/analytics.service'

export const trackVisit = createServerFn({ method: 'POST' })
  .validator(trackVisitSchema)
  .handler(({ data }) => postAnalytics('track', { visitorId: data.visitorId }))

export const trackEvent = createServerFn({ method: 'POST' })
  .validator(trackEventSchema)
  .handler(({ data }) => postAnalytics('event', data))
