import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { z } from 'zod'

// On Amplify Hosting the build writes runtime variables to `.env.runtime`
// next to the server bundle (scripts/amplify-write-env.mjs). Variables already
// in process.env take precedence.
const here = dirname(fileURLToPath(import.meta.url))
for (const dir of [here, resolve(here, '..'), process.cwd()]) {
  const file = resolve(dir, '.env.runtime')
  if (existsSync(file)) {
    process.loadEnvFile(file)
    break
  }
}

// Server-side environment. Only import this from server code.
const schema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  LOCAL_DB: z.enum(['true', 'false']).default('false'),
  DDB_AWS_REGION: z.string().optional(),
  DDB_AWS_ACCESS_KEY_ID: z.string().optional(),
  DDB_AWS_SECRET_ACCESS_KEY: z.string().optional(),
  SPACESHIP_PROJECT_SERVICES_API_BASE_URL: z.string().url().optional(),
  SPACESHIP_PROJECT_SERVICES_API_KEY: z.string().optional(),
  // Signs the session cookie. Generate with `npx uuid` (or any 32+ char string).
  SESSION_SECRET: z.string().min(32),
  // Seconds before an emailed OTP expires.
  OTP_EXPIRY: z.coerce.number().int().positive().default(600),
  PINO_LOG_LEVEL: z
    .enum([
      'emerg',
      'alert',
      'crit',
      'error',
      'warn',
      'notice',
      'info',
      'debug',
    ])
    .default('info'),
})

export const envKeys = Object.keys(schema.shape)

export const env = schema.parse(process.env)
