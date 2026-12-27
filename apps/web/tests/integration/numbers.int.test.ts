import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { countNumbers, listAbsentNumbers, listNumbers } from '@/server/public-data'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// Every number with what it rests on (ADR-0047), and a history that names its
// basis (ADR-0046). Only from what visitors can open.

let payload: Payload
const LIVE = { visibility: 'public', verification: 'verified', _status: 'published' }
const project = (slug: string, data: Record<string, unknown>) => payload.create({ collection: 'projects', data: { ...LIVE, title: slug, slug, gallery: 'collection', tier: 'standard', summary: 'A thing.', ...data } as never, ...quiet, draft: data._status === 'draft' })
const metrics = (...items: Record<string, unknown>[]) => ({ blockType: 'metrics', items })

beforeAll(async () => {
  payload = await startTestPayload()
  await project('a', { nature: 'independent-engineering', blocks: [metrics({ value: 12, label: 'tests', source: 'The report', link: 'https://example.com/r', countedOn: '2026-10-22T00:00:00.000Z' }, { value: 3, label: 'private', source: 'A private report' })] })
  await project('b', { nature: 'design-study' })
  await project('c', { nature: 'initiative' })
  await project('hidden', { visibility: 'private', blocks: [metrics({ value: 99, label: 'hidden', source: 'x' })] })
  await payload.updateGlobal({ slug: 'wings', data: { uncounted: [{ what: 'Visitors', why: 'Nobody counts them.' }], _status: 'published' }, ...quiet })
})
afterAll(() => stopTestPayload(payload))

describe('numbers', () => {
  it('names the document, the day and the place, and offers a link only where there is one', async () => {
    const groups = await listNumbers()
    expect(groups.map(({ title, href }) => [title, href])).toEqual([['a', '/projects/a']])
    expect(groups[0].claims).toMatchObject([
      { value: 12, source: 'The report', sourceUrl: 'https://example.com/r', countedOn: '2026-10-22' },
      { value: 3, sourceUrl: null, countedOn: null },
    ])
    expect(groups[0].places[0]).toEqual({ title: 'Its first page', href: '/projects/a#exhibit-1' })
  })

  it('counts what exists, and calls neither a design nor a plan a project that exists', async () => {
    const counts = await countNumbers()
    expect(counts.find(({ of }) => of === 'projects that exist')).toMatchObject({ value: 1, how: expect.stringContaining('1 design') })
    expect(counts.every(({ value }) => value > 0)).toBe(true)
    expect(await listAbsentNumbers()).toEqual([{ what: 'Visitors', why: 'Nobody counts them.' }])
  })

  it('refuses a number without a source, and a history whose parts begin nowhere', async () => {
    await expect(project('d', { blocks: [metrics({ value: 1, label: 'no source' })] })).rejects.toThrow()
    await expect(project('g', { blocks: [metrics({ value: 1, label: 'a bad address', source: 'x', link: 'javascript:alert(1)' })] })).rejects.toThrow()
    const steps = [{ name: 'One', was: 'It began.' }, { name: 'Two', was: 'It grew.' }]
    await expect(project('e', { blocks: [{ blockType: 'history', basis: 'Reports', steps, parts: [{ name: 'A', first: 5 }] }] })).rejects.toThrow()
    await expect(project('f', { blocks: [{ blockType: 'history', basis: 'Reports', steps, parts: [{ name: 'A', first: 2 }] }] })).resolves.toMatchObject({ slug: 'f' })
  })
})
