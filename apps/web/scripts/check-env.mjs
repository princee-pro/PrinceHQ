#!/usr/bin/env node
// Checks apps/web/.env.local without ever printing a value (ADR-0008 R13).
// Prints, for each required variable, only "present" or "missing", plus the
// Neon endpoint ID of each database URL (the first label of the host, without
// "-pooler"). An endpoint ID is not a secret; passwords and full URLs are.
//
// Run (PowerShell, from apps/web): node scripts/check-env.mjs
// Exit codes: 0 ok, 1 file or variable missing, 2 production endpoint detected.

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseEnv } from 'node:util'

export const REQUIRED_VARS = ['DATABASE_URL', 'DATABASE_URL_UNPOOLED', 'PAYLOAD_SECRET']
export const DATABASE_VARS = ['DATABASE_URL', 'DATABASE_URL_UNPOOLED']

// The Neon production branch. Development and tests must never point at it.
export const PRODUCTION_ENDPOINT_ID = 'ep-lively-dawn-bgtujb6k'

/**
 * Returns the Neon endpoint ID of a Postgres URL, or null if the value is not
 * a parseable URL. Never throws, and never includes the input in any message.
 * @param {string | undefined} value
 * @returns {string | null}
 */
export function endpointId(value) {
  if (!value) return null
  let host
  try {
    host = new URL(value).hostname
  } catch {
    return null
  }
  const firstLabel = host.split('.')[0]?.toLowerCase()
  if (!firstLabel) return null
  return firstLabel.endsWith('-pooler') ? firstLabel.slice(0, -'-pooler'.length) : firstLabel
}

/**
 * Builds the report lines and the exit code for a parsed environment.
 * @param {Record<string, string | undefined>} env
 * @returns {{ lines: string[], exitCode: 0 | 1 | 2, endpoints: Record<string, string | null> }}
 */
export function checkEnv(env) {
  const lines = []
  /** @type {Record<string, string | null>} */
  const endpoints = {}
  let missing = false
  let production = false

  for (const name of REQUIRED_VARS) {
    const value = env[name]
    const present = typeof value === 'string' && value.trim() !== ''
    if (!present) missing = true
    let line = `${name.padEnd(22)} ${present ? 'present' : 'missing'}`
    if (DATABASE_VARS.includes(name) && present) {
      const id = endpointId(value)
      endpoints[name] = id
      line += id ? `  endpoint ${id}` : '  endpoint (unparseable URL)'
      if (id === PRODUCTION_ENDPOINT_ID) {
        production = true
        line += '  <- PRODUCTION BRANCH'
      }
      if (!id) missing = true
    }
    lines.push(line)
  }

  const ids = DATABASE_VARS.map((name) => endpoints[name]).filter(Boolean)
  if (ids.length === 2) {
    lines.push(`same endpoint for both URLs: ${ids[0] === ids[1] ? 'yes' : 'NO'}`)
  }

  if (production) {
    lines.push(
      'STOP: a database URL points at the Neon production branch. Re-run the secrets script with the dev branch connection strings.',
    )
    return { lines, exitCode: 2, endpoints }
  }
  return { lines, exitCode: missing ? 1 : 0, endpoints }
}

function main() {
  const here = dirname(fileURLToPath(import.meta.url))
  const envPath = resolve(here, '..', '.env.local')
  if (!existsSync(envPath)) {
    console.log(
      'apps/web/.env.local: missing (copy it from PrinceHQ/secrets/web.env.local, see docs/engineering/local-development.md)',
    )
    process.exit(1)
  }
  const env = parseEnv(readFileSync(envPath, 'utf8'))
  const { lines, exitCode } = checkEnv(env)
  console.log('apps/web/.env.local: found')
  for (const line of lines) console.log(line)
  process.exit(exitCode)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main()
}
