import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const { ask, heard, mayAsk } = await import('@/admin/outside')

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

  it('follows a site to its new page, and never into his own network', async () => {
    const asked: string[] = []
    const site: Record<string, [number, string?]> = { 'https://old.dev/': [301, 'https://new.dev/page'], 'https://new.dev/page': [404], 'https://trap.dev/': [302, 'http://192.168.1.1/admin'], 'https://shy.dev/': [405] }
    vi.stubGlobal('fetch', async (to: string, { method }: { method: string }) => {
      asked.push(`${method} ${to}`)
      const [status, location] = site[to]
      return new Response(null, { status: method === 'GET' && status === 405 ? 200 : status, headers: location ? { location } : {} })
    })
    expect([await ask('https://old.dev/'), await ask('https://trap.dev/'), await ask('https://shy.dev/')]).toEqual([404, 302, 200])
    expect(asked.some((one) => one.includes('192.168'))).toBe(false)
    vi.unstubAllGlobals()
  })
})
