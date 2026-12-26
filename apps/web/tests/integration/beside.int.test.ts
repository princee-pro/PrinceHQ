import { REST_PATCH } from '@payloadcms/next/routes'
import config from '@payload-config'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// The automatic saves of the panel beside the form (ADR-0034), through the
// same address the panel uses.

let payload: Payload
let id: number
let token = ''

beforeAll(async () => {
  payload = await startTestPayload()
  await payload.create({ collection: 'users', data: { email: 'owner@example.com', password: 'synthetic-Password-1' } as never })
  token = (await payload.login({ collection: 'users', data: { email: 'owner@example.com', password: 'synthetic-Password-1' } })).token ?? ''
  id = Number((await payload.create({ collection: 'projects', data: { title: 'A', slug: 'a', gallery: 'collection', tier: 'standard', visibility: 'public', verification: 'unverified', summary: 'First.', _status: 'published' } as never, ...quiet })).id)
})
afterAll(() => stopTestPayload(payload))

const patch = REST_PATCH(config)
async function save(summary: string, address: string, status = 'draft') {
  const request = new Request(`http://localhost:3000/api/projects/${id}?${address}`, {
    method: 'PATCH',
    headers: { Authorization: `JWT ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ summary, _status: status }),
  })
  expect((await patch(request, { params: Promise.resolve({ slug: ['projects', String(id)] }) })).status).toBe(200)
}
const kept = async () => (await payload.findVersions({ collection: 'projects', where: { parent: { equals: id } }, sort: 'createdAt', limit: 0, depth: 0 })).docs.map(({ version }) => version.summary)

describe('versions while he writes', () => {
  it('keeps one for a sitting, and every one he made on purpose', async () => {
    const first = await kept()
    for (const text of ['One', 'One tw', 'One two']) await save(text, 'draft=true&beside=1')
    expect(await kept()).toEqual([...first, 'One two'])

    await save('By hand', 'draft=true')
    for (const text of ['After', 'After that']) await save(text, 'draft=true&beside=1')
    expect(await kept()).toEqual([...first, 'One two', 'By hand', 'After that'])

    await save('Published', '', 'published')
    await save('Next', 'draft=true&beside=1')
    expect(await kept()).toEqual([...first, 'One two', 'By hand', 'After that', 'Published', 'Next'])
  })

  it('visitors keep what was published', async () => {
    expect((await payload.findByID({ collection: 'projects', id, depth: 0 })).summary).toBe('Published')
  })
})
