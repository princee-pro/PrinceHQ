import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

// ADR-0008 R2: code under the public route group, and the shared components
// it renders (P2-01), may not reach the database directly. They get data only
// from src/server/public-data/ (the Correspondence desk also calls its own
// server-side modules in src/server/correspondence/).
const FRONTEND_DIR = resolve(import.meta.dirname, '../../src/app/(frontend)')
const COMPONENTS_DIR = resolve(import.meta.dirname, '../../src/components')
const CODE_FILE = /\.(?:[cm]?[jt]sx?)$/

// The rich-text renderer is a pure React component with no data access.
const ALLOWED_SPECIFIERS = new Set(['@payloadcms/richtext-lexical/react'])

const SPECIFIER_PATTERNS = [
  /\bfrom\s*['"]([^'"]+)['"]/g, // import x from '...', export * from '...'
  /\bimport\s*['"]([^'"]+)['"]/g, // import '...'
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g, // import('...')
  /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g, // require('...')
]

function isBannedSpecifier(specifier: string): boolean {
  if (ALLOWED_SPECIFIERS.has(specifier)) return false
  return (
    specifier === 'payload' ||
    specifier.startsWith('payload/') ||
    specifier.startsWith('@payloadcms/') ||
    specifier === '@payload-config' ||
    /(^|\/)payload\.config(\.[cm]?[jt]s)?$/.test(specifier)
  )
}

function findViolations(source: string): string[] {
  const violations: string[] = []
  for (const pattern of SPECIFIER_PATTERNS) {
    for (const match of source.matchAll(pattern)) {
      const specifier = match[1]
      if (specifier && isBannedSpecifier(specifier)) violations.push(`imports "${specifier}"`)
    }
  }
  if (/\bgetPayload\b/.test(source)) violations.push('uses getPayload')
  return violations
}

function listCodeFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return listCodeFiles(path)
    return CODE_FILE.test(name) ? [path] : []
  })
}

describe('import ban detector', () => {
  it.each([
    "import { getPayload } from 'payload'",
    'import type { Where } from "payload"',
    "import config from '@payload-config'",
    "import config from '../../payload.config'",
    "import { x } from 'payload/shared'",
    "import { RootLayout } from '@payloadcms/next/layouts'",
    "const p = await import('payload')",
    "const c = require('@payload-config')",
    "export { default } from '@payload-config'",
    'const payload = await getPayload({ config })',
  ])('flags: %s', (source) => {
    expect(findViolations(source)).not.toEqual([])
  })

  it.each([
    "import { getProfile } from '@/server/public-data'",
    "import { RichText } from '@payloadcms/richtext-lexical/react'",
    "import type { Project } from '@/payload-types'",
    "import styles from './page.module.css'",
  ])('allows: %s', (source) => {
    expect(findViolations(source)).toEqual([])
  })
})

describe.each([
  ['src/app/(frontend)', FRONTEND_DIR],
  ['src/components', COMPONENTS_DIR],
])('%s', (_name, dir) => {
  it('contains code files to check', () => {
    expect(listCodeFiles(dir).length).toBeGreaterThan(0)
  })

  it('never imports Payload, the Payload config or getPayload directly', () => {
    const report = listCodeFiles(dir).flatMap((file) =>
      findViolations(readFileSync(file, 'utf8')).map((violation) => `${relative(dir, file)}: ${violation}`),
    )
    expect(report).toEqual([])
  })
})
