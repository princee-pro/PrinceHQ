import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const { heard, mayAsk } = await import('@/admin/outside')

// Links that leave the site (ADR-0041): which may be asked, and what an answer means.

describe('links to other sites', () => {
  it('asks public https addresses only, never a machine of his own network', () => {
    expect(['https://www.coursera.org/verify/X', 'https://github.com/princee-pro?tab=repositories'].every(mayAsk)).toBe(true)
    for (const address of ['http://example.org/', 'https://localhost/', 'https://192.168.1.1/admin', 'https://[::1]/', 'https://10.0.0.4/', 'https://router.local/', 'https://example.org:8443/', 'https://me:secret@example.org/', 'mailto:a@b.co', '/projects', 'https://intranet/']) expect(mayAsk(address), address).toBe(false)
  })

  it('calls gone only what said so: a site that turns programs away has said nothing', () => {
    expect([200, 301, 404, 410, 'unknown-host' as const].map(heard)).toEqual(['there', 'there', 'gone', 'gone', 'gone'])
    expect([401, 403, 429, 500, 503, 999, 'no-answer' as const].map(heard)).toEqual(Array(7).fill('unsure'))
  })
})
