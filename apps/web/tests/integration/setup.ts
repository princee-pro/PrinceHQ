import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

import { vi } from 'vitest'

import { endpointId, PRODUCTION_ENDPOINT_ID } from '../../scripts/check-env.mjs'

// Runs before each integration test file (vitest.config.mts).

// 1. Load the env file into this process without printing anything.
const envFile = resolve(import.meta.dirname, '../../.env.local')
if (!existsSync(envFile)) {
  throw new Error('apps/web/.env.local is missing: see docs/engineering/local-development.md, "Secrets"')
}
process.loadEnvFile(envFile)

// 2. Never touch the production branch.
for (const name of ['DATABASE_URL', 'DATABASE_URL_UNPOOLED']) {
  if (endpointId(process.env[name]) === PRODUCTION_ENDPOINT_ID) {
    throw new Error(`${name} points at the Neon production branch; integration tests refuse to run`)
  }
}

// 3. A throwaway schema for this file. The demo data in "public" is never
// read or written. Created before Payload connects, dropped afterwards
// (tests/integration/helpers.ts).
process.env.PAYLOAD_DB_SCHEMA = `test_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`

// 4. revalidatePath needs Next.js's request context; the hook tests assert on this mock.
vi.mock('next/cache', () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }))
