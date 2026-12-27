import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { saveShare } from '@/admin/shares-store'
import { shared } from '@/app/(frontend)/_components/shared'
import { getShares } from '@/server/public-data'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// Other words for a shared link are a draft like everything else, and a page
// says them only once they are published (ADR-0045).

let payload: Payload
let signedIn: Headers

beforeAll(async () => {
  payload = await startTestPayload()
  await payload.create({ collection: 'users', data: { email: 'owner@example.com', password: 'synthetic-Password-1' } as never })
  const { token } = await payload.login({ collection: 'users', data: { email: 'owner@example.com', password: 'synthetic-Password-1' } })
  signedIn = new Headers({ Authorization: `JWT ${token}` })
  await payload.updateGlobal({ slug: 'site-settings', data: { siteName: 'A site', _status: 'published' }, ...quiet })
  vi.stubEnv('SITE_URL', 'https://example.com')
})
afterAll(async () => {
  vi.unstubAllEnvs()
  await stopTestPayload(payload)
})

const page = () => shared('/projects/a', { title: 'A project', description: 'What the page says about itself.' })

describe('shared links', () => {
  it('refuses anybody who is not signed in, and what is not a page', async () => {
    expect(await saveShare(payload, new Headers(), { address: '/projects/a', title: 'X', sentence: null })).toMatchObject({ ok: false })
    for (const address of ['https://other.example', '/admin', '/api/x', '/projects/a?x=1', null]) expect(await saveShare(payload, signedIn, { address, title: 'X', sentence: null })).toMatchObject({ ok: false })
  })

  it('waits as a draft, then speaks for the page in a message, and leaves the title of the tab alone', async () => {
    expect(await saveShare(payload, signedIn, { address: '/projects/a', title: 'Read this first', sentence: 'Three minutes about a gate that stops me.' })).toMatchObject({ ok: true })
    expect((await getShares()).size).toBe(0)
    expect((await page()).openGraph).toMatchObject({ title: 'A project', description: 'What the page says about itself.' })

    await payload.updateGlobal({ slug: 'site-settings', data: { _status: 'published' }, ...quiet })
    const said = await page()
    expect(said).toMatchObject({ title: 'A project', description: 'Three minutes about a gate that stops me.', openGraph: { title: 'Read this first', description: 'Three minutes about a gate that stops me.' } })

    // Without words the page speaks for itself again.
    expect(await saveShare(payload, signedIn, { address: '/projects/a', title: '', sentence: ' ' })).toMatchObject({ ok: true, shares: [] })
    await payload.updateGlobal({ slug: 'site-settings', data: { _status: 'published' }, ...quiet })
    expect((await page()).openGraph).toMatchObject({ title: 'A project' })
  })
})
