import { resolve } from 'node:path'

import config from '@payload-config'
import { getPayload } from 'payload'

import { ContentPackageError, formatReport, importContentPackage } from '../src/import/content-package'

// `pnpm import:content <folder> [--dry-run] [--verbose]` (repository root).
// Imports a content package as drafts (new records private); see
// docs/content/content-package.md. The folder is resolved against the
// directory the command was typed in.

const USAGE = 'usage: pnpm import:content <folder> [--dry-run] [--verbose]'

function parseArguments(argv: string[]): { folder: string; dryRun: boolean; verbose: boolean } {
  const flags = new Set(argv.filter((arg) => arg.startsWith('--')))
  const positional = argv.filter((arg) => !arg.startsWith('--'))
  const unknown = [...flags].filter((flag) => flag !== '--dry-run' && flag !== '--verbose')
  if (unknown.length > 0 || positional.length !== 1 || !positional[0]) {
    console.error(unknown.length > 0 ? `unknown option ${unknown.join(', ')}\n${USAGE}` : USAGE)
    process.exit(2)
  }
  const base = process.env.INIT_CWD ?? process.cwd()
  return { folder: resolve(base, positional[0]), dryRun: flags.has('--dry-run'), verbose: flags.has('--verbose') }
}

const options = parseArguments(process.argv.slice(2))
const payload = await getPayload({ config })
let exitCode = 0
try {
  const report = await importContentPackage(payload, options.folder, { dryRun: options.dryRun })
  console.log(formatReport(report, options.verbose))
} catch (error) {
  exitCode = 1
  if (error instanceof ContentPackageError) {
    // Problems name files, record positions and field paths, never field values.
    console.error(`Nothing was written: ${error.message}.`)
    for (const problem of error.problems) console.error(`  - ${problem}`)
  } else {
    console.error('The import stopped on an unexpected error.')
    console.error(error instanceof Error ? error.message : error)
  }
} finally {
  await payload.destroy()
}
process.exit(exitCode)
