import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    environment: 'node',
    env: { SESSION_SECRET: 'test-secret-test-secret-test-secret-123' },
  },
})
