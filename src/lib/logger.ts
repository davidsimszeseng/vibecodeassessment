import { pino } from 'pino'

import { env } from '#/env'

// syslog protocol levels as per https://datatracker.ietf.org/doc/html/rfc5424#page-10
const levels = {
  emerg: 80,
  alert: 70,
  crit: 60,
  error: 50,
  warn: 40,
  notice: 30,
  info: 20,
  debug: 10,
}

const base = pino(
  {
    level: env.PINO_LOG_LEVEL,
    customLevels: levels,
    useOnlyCustomLevels: true,
    timestamp: () => `,"timestamp":"${new Date().toISOString()}"`,
    formatters: {
      bindings: () => ({ env: env.NODE_ENV }),
      level: (label) => ({ level: label.toUpperCase() }),
    },
  },
  pino.destination(1),
)

/** Child logger carrying a `name` binding, e.g. `createLogger('todos')`. */
export const createLogger = (name: string) => base.child({ name })
