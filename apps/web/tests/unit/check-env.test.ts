import { describe, expect, it } from 'vitest'

import { checkEnv, endpointId, PRODUCTION_ENDPOINT_ID } from '../../scripts/check-env.mjs'

// Synthetic values only. None of these are real hosts or credentials. The
// URLs are assembled with the URL API so that no credential-shaped string
// appears in the source (the pre-commit guard rejects those, rightly).
const PASSWORD = 'synthetic-password-do-not-print'
const SECRET = 'synthetic-payload-secret-do-not-print'

function syntheticUrl(host: string): string {
  const url = new URL(`postgresql://${host}/app?sslmode=require`)
  url.username = 'app_user'
  url.password = PASSWORD
  return url.toString()
}

const pooled = (id: string) => syntheticUrl(`${id}-pooler.example-region.aws.neon.tech`)
const direct = (id: string) => syntheticUrl(`${id}.example-region.aws.neon.tech`)

describe('endpointId', () => {
  it('works on URLs that really carry a password (test precondition)', () => {
    expect(decodeURIComponent(new URL(pooled('ep-abc-123')).password)).toBe(PASSWORD)
  })

  it('returns the first host label without the -pooler suffix', () => {
    expect(endpointId(pooled('ep-abc-123'))).toBe('ep-abc-123')
    expect(endpointId(direct('ep-abc-123'))).toBe('ep-abc-123')
  })

  it('returns null for empty or unparseable values', () => {
    expect(endpointId(undefined)).toBeNull()
    expect(endpointId('')).toBeNull()
    expect(endpointId('not a url')).toBeNull()
  })
})

describe('checkEnv', () => {
  it('reports presence and endpoint IDs, and never a value', () => {
    const { lines, exitCode } = checkEnv({
      DATABASE_URL: pooled('ep-dev-111'),
      DATABASE_URL_UNPOOLED: direct('ep-dev-111'),
      PAYLOAD_SECRET: SECRET,
    })
    const output = lines.join('\n')
    expect(exitCode).toBe(0)
    expect(output).toContain('DATABASE_URL           present  endpoint ep-dev-111')
    expect(output).toContain('DATABASE_URL_UNPOOLED  present  endpoint ep-dev-111')
    expect(output).toContain('PAYLOAD_SECRET         present')
    expect(output).toContain('same endpoint for both URLs: yes')
    expect(output).not.toContain(PASSWORD)
    expect(output).not.toContain(SECRET)
    expect(output).not.toContain('postgresql://')
    expect(output).not.toContain('neon.tech')
  })

  it('reports missing variables with exit code 1', () => {
    const { lines, exitCode } = checkEnv({ DATABASE_URL: pooled('ep-dev-111'), PAYLOAD_SECRET: '  ' })
    expect(exitCode).toBe(1)
    expect(lines).toContain('DATABASE_URL_UNPOOLED  missing')
    expect(lines).toContain('PAYLOAD_SECRET         missing')
  })

  it('treats an unparseable database URL as a failure without printing it', () => {
    const { lines, exitCode } = checkEnv({
      DATABASE_URL: 'garbage value',
      DATABASE_URL_UNPOOLED: direct('ep-dev-111'),
      PAYLOAD_SECRET: SECRET,
    })
    expect(exitCode).toBe(1)
    expect(lines.join('\n')).not.toContain('garbage value')
  })

  it('stops with exit code 2 when either URL points at the production branch', () => {
    for (const env of [
      { DATABASE_URL: pooled(PRODUCTION_ENDPOINT_ID), DATABASE_URL_UNPOOLED: direct('ep-dev-111') },
      { DATABASE_URL: pooled('ep-dev-111'), DATABASE_URL_UNPOOLED: direct(PRODUCTION_ENDPOINT_ID) },
    ]) {
      const { lines, exitCode } = checkEnv({ ...env, PAYLOAD_SECRET: SECRET })
      expect(exitCode).toBe(2)
      expect(lines.at(-1)).toMatch(/^STOP: /)
      expect(lines.join('\n')).not.toContain(PASSWORD)
    }
  })

  it('flags URLs that point at different endpoints', () => {
    const { lines } = checkEnv({
      DATABASE_URL: pooled('ep-dev-111'),
      DATABASE_URL_UNPOOLED: direct('ep-other-222'),
      PAYLOAD_SECRET: SECRET,
    })
    expect(lines).toContain('same endpoint for both URLs: NO')
  })
})
