import { describe, expect, it } from 'vitest'

import keys from '../../../scripts/runtime-env-keys.json'
import { envKeys } from '#/env'

describe('Amplify runtime env keys', () => {
  it('match the variables src/env.ts reads', () => {
    expect([...keys].sort()).toEqual([...envKeys].sort())
  })
})
