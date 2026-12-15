import { resolve } from 'node:path'

import type { Config, Payload, SanitizedConfig } from 'payload'

import { ContentPackageError, formatReport, importContentPackage } from '../src/import/content-package'

// `pnpm import:content <folder> [--dry-run] [--verbose]` (repository root).
// Imports a content package as drafts (new records private); see
// docs/content/content-package.md. The folder is resolved against the
// directory the command was typed in.

const USAGE = 'usage: pnpm import:content <folder> [--dry-run] [--verbose]'

function parseArguments(argv: string[]): { folder: string; dryRun: boolean; verbose: boolean } | null {
  const flags = new Set(argv.filter((arg) => arg.startsWith('--')))
  const positional = argv.filter((arg) => !arg.startsWith('--'))
  const unknown = [...flags].filter((flag) => flag !== '--dry-run' && flag !== '--verbose')
  if (unknown.length > 0 || positional.length !== 1 || !positional[0]) return null
  const base = process.env.INIT_CWD ?? process.cwd()
  return { folder: resolve(base, positional[0]), dryRun: flags.has('--dry-run'), verbose: flags.has('--verbose') }
}

async function run(): Promise<number> {
  let payload: Payload | undefined
  let exitCode = 0
  try {
    const options = parseArguments(process.argv.slice(2))
    if (!options) {
      console.error(`USAGE_INVALID\n${USAGE}`)
      return 2
    }

    const { default: config } = await import('@payload-config')
    const { getPayload } = await import('payload')
    // Payload can log an error before throwing it. Keep that logger silent for this CLI.
    // The sanitized type deep-requires Pino options that Payload still accepts as optional.
    const logger = { options: { level: 'silent' } } satisfies Config['logger']
    payload = await getPayload({ config: { ...(await config), logger: logger as SanitizedConfig['logger'] } })
    const report = await importContentPackage(payload, options.folder, { dryRun: options.dryRun })
    console.log(formatReport(report, options.verbose))
  } catch (error) {
    exitCode = 1
    if (error instanceof ContentPackageError) {
      console.error('IMPORT_REFUSED')
      for (const problem of error.problems) console.error(`  - ${problem}`)
    } else {
      console.error('IMPORT_FAILED')
    }
  } finally {
    try {
      await payload?.destroy()
    } catch {
      console.error('IMPORT_CLEANUP_FAILED')
      exitCode = 1
    }
  }
  return exitCode
}

process.exit(await run())
