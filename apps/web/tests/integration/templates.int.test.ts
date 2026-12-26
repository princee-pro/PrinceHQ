import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { TEMPLATES } from '@/content/templates'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// Templates and the words in them (ADR-0040): his alone, copied into a page,
// and never published before he wrote his own.

let payload: Payload
let project = 0
beforeAll(async () => {
  payload = await startTestPayload()
  project = Number((await payload.create({ collection: 'projects', data: { title: 'A', slug: 'a', gallery: 'collection', tier: 'standard', visibility: 'public', verification: 'unverified', summary: 'First.', _status: 'published' } as never, ...quiet })).id)
})
afterAll(() => stopTestPayload(payload))

describe('templates', () => {
  it('are for him only, and hold at least one part', async () => {
    const template = await payload.create({ collection: 'templates', data: { name: 'Mine', parts: [{ id: 'x', blockType: 'pipeline', stages: [] }, { blockType: 'unknown' }] } as never })
    expect(template.parts).toEqual([{ blockType: 'pipeline', stages: [] }])
    await expect(payload.find({ collection: 'templates', overrideAccess: false })).rejects.toThrow()
    await expect(payload.create({ collection: 'templates', data: { name: 'Empty', parts: [] } as never })).rejects.toThrow(/at least one part/)
  })

  it('every ready-made one can stand in a draft, and none can be published with its questions in it', async () => {
    for (const { key, parts } of TEMPLATES) {
      const page = { title: key, slug: key, project, visibility: 'public', verification: 'unverified', blocks: parts }
      const draft = await payload.create({ collection: 'rooms', draft: true, data: { ...page, _status: 'draft' } as never, ...quiet })
      const kept = await payload.findByID({ collection: 'rooms', id: draft.id, draft: true, depth: 0 })
      expect(kept.blocks?.map(({ blockType }) => blockType), key).toEqual(parts.map(({ blockType }) => blockType))
      await expect(payload.update({ collection: 'rooms', id: draft.id, data: { _status: 'published' }, ...quiet }), key).rejects.toThrow(/words of the template/)
    }
  })

  it('lets it go once the last question is answered, and keeps how the part stands', async () => {
    const words = [{ blockType: 'principles', look: 'apart across', items: [{ statement: 'A test that cannot fail tells you nothing.' }] }]
    const room = await payload.create({ collection: 'rooms', data: { title: 'Mine', slug: 'mine', project, visibility: 'public', verification: 'unverified', blocks: words, _status: 'published' } as never, ...quiet })
    expect([room._status, room.blocks?.[0].look]).toEqual(['published', 'apart across'])
  })
})
