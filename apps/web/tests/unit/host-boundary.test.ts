import { describe, expect, it } from 'vitest'

import {
  DEFAULT_ADMIN_HOSTS,
  isPrivilegedPath,
  parseList,
  readBoundaryConfig,
  shouldBlock,
} from '@/server/host-boundary'

const defaults = readBoundaryConfig({})

describe('readBoundaryConfig', () => {
  it('defaults to localhost:3000 and 127.0.0.1:3000 with an empty allow-list', () => {
    expect([...defaults.adminHosts]).toEqual(['localhost:3000', '127.0.0.1:3000'])
    expect(defaults.publicApiAllowlist.size).toBe(0)
    expect(parseList(DEFAULT_ADMIN_HOSTS).size).toBe(2)
  })

  it('reads ADMIN_HOSTS and PUBLIC_API_ALLOWLIST, trimming and lower-casing', () => {
    const config = readBoundaryConfig({
      ADMIN_HOSTS: ' Admin.Example , localhost:4000 ',
      PUBLIC_API_ALLOWLIST: '/api/health',
    })
    expect([...config.adminHosts]).toEqual(['admin.example', 'localhost:4000'])
    expect([...config.publicApiAllowlist]).toEqual(['/api/health'])
  })

  it('falls back to the default when ADMIN_HOSTS is blank', () => {
    expect([...readBoundaryConfig({ ADMIN_HOSTS: '   ' }).adminHosts]).toEqual(['localhost:3000', '127.0.0.1:3000'])
  })
})

describe('isPrivilegedPath', () => {
  it.each(['/admin', '/admin/', '/admin/collections/users', '/api', '/api/users', '/api/users/me', '/ADMIN', '/%61dmin', '//admin', '/%2Fapi/users'])(
    '%s is privileged',
    (path) => {
      expect(isPrivilegedPath(path)).toBe(true)
    },
  )

  it.each(['/', '/experience', '/projects/example-flagship-a', '/_next/static/chunk.js', '/favicon.ico'])('%s is public', (path) => {
    expect(isPrivilegedPath(path)).toBe(false)
  })

  it('treats an undecodable path as privileged (fail closed)', () => {
    expect(isPrivilegedPath('/%E0%A4%A')).toBe(true)
  })
})

describe('shouldBlock', () => {
  it.each([
    ['localhost:3000', '/admin', false],
    ['127.0.0.1:3000', '/api/users', false],
    ['LOCALHOST:3000', '/admin', false],
    ['public.example', '/admin', true],
    ['public.example', '/api/users', true],
    ['public.example', '/api/graphql', true],
    ['localhost', '/admin', true],
    ['localhost:3001', '/admin', true],
    ['localhost:3000.evil.example', '/admin', true],
    ['evil.example', '/%61dmin', true],
    ['', '/admin', true],
    [null, '/api/users', true],
    [undefined, '/admin', true],
    ['public.example', '/', false],
    ['public.example', '/experience', false],
    ['public.example', '/projects/example-flagship-a', false],
    [null, '/', false],
  ] as const)('host %s, path %s -> blocked %s', (host, path, blocked) => {
    expect(shouldBlock(host, path, defaults)).toBe(blocked)
  })

  it('lets an allow-listed public API path through on any host, and nothing else', () => {
    const config = readBoundaryConfig({ PUBLIC_API_ALLOWLIST: '/api/health' })
    expect(shouldBlock('public.example', '/api/health', config)).toBe(false)
    expect(shouldBlock('public.example', '/api/health/extra', config)).toBe(true)
    expect(shouldBlock('public.example', '/api/users', config)).toBe(true)
    expect(shouldBlock('public.example', '/admin', config)).toBe(true)
  })

  it('honours a custom ADMIN_HOSTS value', () => {
    const config = readBoundaryConfig({ ADMIN_HOSTS: 'admin.example' })
    expect(shouldBlock('admin.example', '/admin', config)).toBe(false)
    expect(shouldBlock('localhost:3000', '/admin', config)).toBe(true)
  })
})
