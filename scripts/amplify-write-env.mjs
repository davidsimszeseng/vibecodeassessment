// Amplify Hosting exposes console environment variables at build time only,
// not to the SSR compute at runtime. Run after the build to copy the variables
// the server reads (see runtime-env-keys.json, kept in sync with src/env.ts by
// a test) into a file that src/env.ts loads on startup.
import { readFileSync, writeFileSync } from 'node:fs'

const keys = JSON.parse(
  readFileSync(new URL('./runtime-env-keys.json', import.meta.url), 'utf8'),
)
// The compute runtime doesn't set NODE_ENV itself, and the session cookie's
// `secure` flag depends on it, so always pin it to production.
const values = { ...process.env, NODE_ENV: 'production' }
const lines = keys
  .filter((key) => values[key] !== undefined)
  .map((key) => `${key}=${JSON.stringify(values[key])}`)

const target = '.amplify-hosting/compute/default/.env.runtime'
writeFileSync(target, lines.join('\n') + '\n', { mode: 0o600 })
console.log(`Wrote ${lines.length} variable(s) to ${target}`)
