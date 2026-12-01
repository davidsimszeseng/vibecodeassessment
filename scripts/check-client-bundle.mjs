// Fails if server-only code leaked into the browser bundle. That crashes
// hydration in production (forms fall back to native submits / page reloads).
// Run after `npm run build`.
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const dirs = ['.amplify-hosting/static/assets', '.output/public/assets']
const forbidden = ['loadEnvFile', 'existsSync', 'node:fs', 'pino']

let checked = 0
const leaks = []
for (const dir of dirs.filter(existsSync)) {
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    checked++
    const source = readFileSync(`${dir}/${file}`, 'utf8')
    for (const needle of forbidden) {
      if (source.includes(needle)) leaks.push(`${dir}/${file}: ${needle}`)
    }
  }
}

if (checked === 0) {
  console.error('No client bundles found; run the build first.')
  process.exit(1)
}
if (leaks.length) {
  console.error(
    'Server-only code found in client bundles:\n' + leaks.join('\n'),
  )
  process.exit(1)
}
console.log(`Client bundles OK (${checked} files checked).`)
