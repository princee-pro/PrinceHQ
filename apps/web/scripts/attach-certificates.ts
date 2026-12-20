import { resolve } from 'node:path'

import type { Config, Payload, SanitizedConfig } from 'payload'

import { AttachRefusedError, attachCertificates, formatAttachReport } from '../src/import/attach-certificates'

// `pnpm attach:certificates <folder>` (repository root; S2 part C). Reads
// <folder>/map.json, `[{ "credential": "<slug>", "file": "<name>.webp" }]`,
// uploads each image to Media and sets it as the credential's certificate,
// as a draft change: nothing is published. The folder is resolved against
// the directory the command was typed in. Exit codes: 0 done, 1 refused or
// failed (nothing written when refused), 2 usage.

const USAGE = 'usage: pnpm attach:certificates <folder>'

async function run(): Promise<number> {
  const argv = process.argv.slice(2)
  if (argv.length !== 1 || !argv[0] || argv[0].startsWith('--')) {
    console.error(`USAGE_INVALID\n${USAGE}`)
    return 2
  }
  const folder = resolve(process.env.INIT_CWD ?? process.cwd(), argv[0])

  let payload: Payload | undefined
  let exitCode = 0
  try {
    const { default: config } = await import('@payload-config')
    const { getPayload } = await import('payload')
    // Payload can log an error before throwing it. Keep that logger silent for this CLI.
    // The sanitized type deep-requires Pino options that Payload still accepts as optional.
    const logger = { options: { level: 'silent' } } satisfies Config['logger']
    payload = await getPayload({ config: { ...(await config), logger: logger as SanitizedConfig['logger'] } })
    console.log(formatAttachReport(await attachCertificates(payload, folder)))
  } catch (error) {
    exitCode = 1
    if (error instanceof AttachRefusedError) {
      console.error('ATTACH_REFUSED: nothing was written')
      for (const problem of error.problems) console.error(`  - ${problem}`)
    } else {
      console.error('ATTACH_FAILED')
    }
  } finally {
    try {
      await payload?.destroy()
    } catch {
      console.error('ATTACH_CLEANUP_FAILED')
      exitCode = 1
    }
  }
  return exitCode
}

process.exit(await run())
