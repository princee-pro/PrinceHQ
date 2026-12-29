import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { getPublicationBySlug, listPublications, listSearchIndex } from '@/server/public-data'

import { quiet, startTestPayload, stopTestPayload } from './helpers'

// ADR-0051 against the real access rules: nothing is public before its owner
// has read it, nothing private leaves the database, and a result always
// comes with its data, its limits and a way to repeat it.

const LIVE = { _status: 'published', visibility: 'public', verification: 'unverified' } as const
const WHOLE = {
  kind: 'investigation',
  progress: 'complete',
  abstract: 'What was asked, done and found.',
  question: 'Is it so?',
  finding: 'It is so.',
  dataSource: 'Simulated.',
  limitations: ['It was small.'],
  reproduce: 'python run.py',
  references: [{ authors: 'Kaufman, S.', title: 'A paper', year: 2011, url: 'https://example.org/paper' }, { authors: 'X', title: 'Unsafe', url: 'javascript:alert(1)' }],
  subjects: ['evaluation'],
  methods: ['Simulation'],
  reviewed: true,
} as const
const CHART = { blockType: 'chart', title: 'A chart', kind: 'lines', xLabel: 'x', yLabel: 'y', source: 'run/results.json', data: 'A, 1, 0.5\nA, 2, 0.6' } as const

let payload: Payload
const make = (slug: string, data: Record<string, unknown> = {}, context: Record<string, unknown> = {}) =>
  payload.create({ collection: 'publications', data: { ...LIVE, ...WHOLE, title: `Title ${slug}`, slug, ...data } as never, ...quiet, context: { ...quiet.context, ...context } })

beforeAll(async () => {
  payload = await startTestPayload()
  await make('whole', { internalNotes: 'NOTE-SECRET', blocks: [{ blockType: 'equation', tex: 'x^2', words: 'A square.' }, CHART, { blockType: 'callout', text: 'Take care.' }] })
  await make('hidden', { visibility: 'private', title: 'HIDDEN-TITLE' })
  await make('draft', { _status: 'draft', title: 'DRAFT-TITLE' })
})
afterAll(() => stopTestPayload(payload))

describe('research publications (ADR-0051)', () => {
  it('leave the database only when they are published and public, without the owner’s notes', async () => {
    expect((await listPublications()).map(({ slug }) => slug)).toEqual(['whole'])
    for (const slug of ['hidden', 'draft', 'nowhere', '../whole']) expect(await getPublicationBySlug(slug)).toBeNull()
    const whole = await getPublicationBySlug('whole')
    expect(JSON.stringify([whole, await listPublications(), await listSearchIndex()])).not.toMatch(/NOTE-SECRET|HIDDEN-TITLE|DRAFT-TITLE|internalNotes/)
    expect(whole?.references.map(({ number, url }) => [number, url])).toEqual([[1, 'https://example.org/paper'], [2, null]])
  })

  it('stand in the search with their address', async () => {
    expect((await listSearchIndex()).find(({ url }) => url === '/research/whole')?.title).toBe('Title whole')
  })

  it('show their first chart in a list, read from its rows', async () => {
    const [card] = await listPublications()
    expect(card.chart).toMatchObject({ title: 'A chart', source: 'run/results.json', points: [{ series: 'A', x: '1', y: 0.5 }, { series: 'A', x: '2', y: 0.6 }] })
  })

  it('are refused in public until the owner has read them, and say what is missing', async () => {
    await expect(make('unread', { reviewed: false })).rejects.toThrow(/your own reading/)
    await expect(make('no-limits', { limitations: [] })).rejects.toThrow(/its limitations/)
    await expect(make('no-data', { dataSource: '' })).rejects.toThrow(/where the data comes from/)
    // The same text as a private record or as a draft is no trouble.
    await expect(make('unread-private', { reviewed: false, visibility: 'private' })).resolves.toBeTruthy()
  })

  it('may be shown unread only by a program on the owner’s own computer, and then say so', async () => {
    await make('preview', { reviewed: false }, { unreviewedPreview: true })
    expect((await getPublicationBySlug('preview'))?.reviewed).toBe(false)
    // Everything else is still asked for.
    await expect(make('preview-bare', { reviewed: false, references: [] }, { unreviewedPreview: true })).rejects.toThrow(/references/)
  })

  it('refuse a formula, a chart or an exhibit that cannot be shown', async () => {
    const blocks = (block: Record<string, unknown>) => ({ visibility: 'private', blocks: [block] })
    await expect(make('bad-formula', blocks({ blockType: 'equation', tex: '\\frac{1}{', words: 'x' }))).rejects.toThrow()
    await expect(make('bad-chart', blocks({ ...CHART, data: 'A, one, 2\nA, two, 3' }))).rejects.toThrow()
    await expect(make('bad-exhibit', blocks({ blockType: 'interfaceStudy', exhibitKey: 'nothing-of-the-kind' }))).rejects.toThrow()
    await expect(make('diagram', blocks({ blockType: 'interfaceStudy', exhibitKey: 'diagram-fxil-times' }))).resolves.toBeTruthy()
  })
})
