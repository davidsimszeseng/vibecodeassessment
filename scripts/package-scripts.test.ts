import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

// The Spaceship backend and frontend prompts fall back to these script names when
// the agents file doesn't document a command, and they are shared with the
// Next.js starter kit. Renaming either one breaks prototype warmup.
const pkg = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { scripts: Record<string, string> }

describe('package.json script contract', () => {
  it('defines dev:build-serve and honours PORT', () => {
    expect(pkg.scripts['dev:build-serve']).toBeDefined()
    expect(pkg.scripts['dev:build-serve']).toContain('PORT=${PORT')
  })

  it('defines dev:ddb (DB-only start)', () => {
    expect(pkg.scripts['dev:ddb']).toBeDefined()
  })

  it('defines dev:web (documented run command in AGENTS.md)', () => {
    expect(pkg.scripts['dev:web']).toBeDefined()
  })
})
