import { z } from 'zod'

export const trackVisitSchema = z.object({
  visitorId: z.uuid(),
})

export const trackEventSchema = z.object({
  visitorId: z.uuid(),
  sessionId: z.uuid(),
  eventName: z.string().min(1),
  properties: z.record(z.string(), z.unknown()).optional(),
  url: z.string(),
})
