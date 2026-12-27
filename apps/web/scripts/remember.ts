import config from '@payload-config'
import { getPayload } from 'payload'

import { beginChronicle } from '../src/server/chronicle'

// pnpm remember: begins "What was public" (ADR-0048) with what the kept
// versions still know. Safe to run again: a record that has entries is left
// alone. It changes no record and nothing that visitors see.

const payload = await getPayload({ config })
try {
  const { records, entries } = await beginChronicle(payload)
  console.log(entries === 0 ? 'Everything was written down already.' : `${entries} past versions of ${records} records are written down.`)
  process.exit(0)
} catch (error) {
  console.log(`It could not be written down: ${error instanceof Error ? error.message.slice(0, 300) : 'unknown'}`)
  process.exit(1)
}
