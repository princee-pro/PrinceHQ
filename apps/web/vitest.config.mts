import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

const fromHere = (relativePath: string) => fileURLToPath(new URL(relativePath, import.meta.url))

// Same switch as "@exhibits-entry" in next.config.ts: the P2-02 exhibits
// module when it exists, the fallback otherwise.
const exhibitsEntry = existsSync(fromHere('./src/exhibits/index.ts'))
  ? fromHere('./src/exhibits/index.ts')
  : fromHere('./src/server/exhibits-fallback.ts')

export default defineConfig({
  resolve: {
    alias: [
      { find: '@payload-config', replacement: fromHere('./src/payload.config.ts') },
      { find: '@exhibits-entry', replacement: exhibitsEntry },
      { find: /^@\/(.*)$/, replacement: `${fromHere('./src')}/$1` },
      // 'server-only' throws outside Next.js's react-server environment; the
      // tests import server-only modules on purpose.
      { find: 'server-only', replacement: fromHere('./tests/support/server-only.ts') },
    ],
  },
  test: {
    environment: 'node',
    // Integration files share one isolated schema per file; run files one by one.
    fileParallelism: false,
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['tests/unit/**/*.test.{ts,tsx}'],
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['tests/integration/**/*.int.test.ts'],
          setupFiles: ['tests/integration/setup.ts'],
          testTimeout: 120_000,
          hookTimeout: 600_000,
        },
      },
      {
        // The P2-02 flagship exhibits' own tests, so `pnpm test` runs them too.
        extends: true,
        test: {
          name: 'exhibits',
          include: ['src/exhibits/**/*.test.tsx'],
        },
      },
    ],
  },
})
