import { describe, expect, it } from 'vitest'

import type { Doc, Entry } from '@/admin/content'
import { MANY_FIELDS, type ManyChange, outcomeOf, readChange, readKeys, readViews, replaceIn, sameValue, sayChange } from '@/admin/many'
import { pairsAlike } from '@/admin/suggest'
import config from '@payload-config'

// One change to many records (ADR-0044).

const names = (_: string, id: number) => `no. ${id}`
const has = () => true
const of = (collection: Entry['collection'], latest: Doc, change: ManyChange, index = 0) => outcomeOf({ collection, latest }, change, names, has, index)

describe('what a change does to a record', () => {
  it('adds what is new, takes away what is there, and leaves alone what it would not change', () => {
    expect(of('credentials', { skills: [1] }, { field: 'skills', way: 'add', values: [1, 2] })).toEqual({ data: { skills: [1, 2] }, before: 'no. 1', after: 'no. 1, no. 2' })
    expect(of('credentials', { skills: [{ id: 1 }, 2] }, { field: 'skills', way: 'remove', values: [1] })).toMatchObject({ data: { skills: [2] } })
    expect(of('credentials', { skills: [1] }, { field: 'skills', way: 'add', values: [1] })).toEqual({ skip: 'It has them already.' })
    expect(of('experience', { stack: [] }, { field: 'skills', way: 'add', values: [3] })).toMatchObject({ data: { stack: [3] }, before: null })
    // A project lists it among its tools: it is not added a second time as a skill.
    expect(of('projects', { skills: [], stack: [3] }, { field: 'skills', way: 'add', values: [3] })).toEqual({ skip: 'It has them already.' })
  })

  it('knows which records a field belongs to', () => {
    expect(of('notes', {}, { field: 'skills', way: 'add', values: [1] })).toMatchObject({ skip: expect.stringContaining('no such field') })
    expect(of('credentials', { kind: 'single' }, { field: 'parent', way: 'set', value: 4 })).toEqual({ skip: 'Only a course belongs to a programme.' })
    expect(of('credentials', { kind: 'course', parent: 3 }, { field: 'parent', way: 'set', value: 4 })).toEqual({ data: { parent: 4 }, before: 'no. 3', after: 'no. 4' })
  })

  it('numbers them in the order they were chosen in', () => {
    const change: ManyChange = { field: 'order', way: 'number', from: 10, step: 5 }
    expect([0, 1, 2].map((index) => of('projects', { order: 15 }, change, index))).toMatchObject([{ data: { order: 10 } }, { skip: 'It is there already.' }, { data: { order: 20 } }])
  })

  it('writes one word for another in texts, and never in an address, a note of his or a state', () => {
    const doc = { title: 'The shop', slug: 'the-shop', internalNotes: 'shop', body: { root: { children: [{ type: 'text', text: 'A shop, a shop.' }] } }, links: [{ label: 'shop', url: 'https://shop.example' }], updatedAt: 'shop' }
    const outcome = of('projects', doc, { field: 'text', way: 'replace', find: 'shop', put: 'store' })
    expect(outcome).toEqual({ data: { title: 'The store', body: { root: { children: [{ type: 'text', text: 'A store, a store.' }] } }, links: [{ label: 'store', url: 'https://shop.example' }] }, before: 'The shop (4 places)', after: 'The store' })
    expect(replaceIn('nothing', 'shop', 'store').hits).toBe(0)
  })

  it('can take a record from visitors, and cannot show one to them', () => {
    expect(of('notes', { visibility: 'public' }, { field: 'visibility', way: 'private' })).toMatchObject({ data: { visibility: 'private' } })
    expect(of('notes', { visibility: 'private' }, { field: 'visibility', way: 'private' })).toEqual({ skip: 'It is private already.' })
  })
})

describe('what a browser may ask for', () => {
  it('reads the changes there are, and nothing that publishes', () => {
    expect(readChange({ field: 'skills', way: 'add', values: [1, 1, 2] })).toEqual({ field: 'skills', way: 'add', values: [1, 2] })
    expect(readChange({ field: 'groups', way: 'add', values: ['no-such-group'] })).toBeNull()
    for (const change of [null, {}, { field: '_status', way: 'set', value: 'published' }, { field: 'visibility', way: 'set', value: 'public' }, { field: 'visibility', way: 'public' }, { field: 'skills', way: 'set', values: [1] }, { field: 'skills', way: 'add', values: [] }, { field: 'text', way: 'replace', find: '', put: 'x' }, { field: 'text', way: 'replace', find: 'x', put: 'x' }, { field: 'order', way: 'number', from: -1, step: 1 }, { field: 'gallery', way: 'set', value: 'front' }]) expect(readChange(change)).toBeNull()
  })

  it('reads keys of content, and of nothing else', () => {
    expect(readKeys(['projects:1', 'projects:1', 'decision-records:2'])).toHaveLength(2)
    for (const keys of [[], ['users:1'], ['inquiries:1'], ['projects:1;'], 'projects:1', ['projects:1', 'projects:2', 'projects:3']]) expect(readKeys(keys, 2)).toBeNull()
  })

  it('has a field in the database for each one it offers', async () => {
    const { collections } = await config
    for (const field of MANY_FIELDS) {
      for (const [collection, name] of Object.entries(field.on)) {
        if (name === '') continue
        const own = collections.find(({ slug }) => slug === collection)
        const names = own ? JSON.stringify(own.fields, (key, value) => (key === 'validate' || key === 'admin' || key === 'hooks' ? undefined : value)) : ''
        expect([field.key, collection, names.includes(`"name":"${name}"`)]).toEqual([field.key, collection, true])
      }
    }
  })
})

describe('what he keeps', () => {
  it('reads a filter and a selection, and drops what is neither', () => {
    const view = { id: 'a', name: 'Research', workspace: 'work', query: 'dhs', kind: 'rooms', state: 'live', order: 'title', keys: ['rooms:1', 'users:x', 4] }
    expect(readViews({ views: [view, { name: 'no id' }, null] })).toEqual([{ ...view, keys: ['rooms:1'] }])
    expect(readViews(undefined)).toEqual([])
  })

  it('says a change in one line, and knows when two values say the same', () => {
    expect(sayChange({ field: 'skills', way: 'add', values: [7] }, names)).toBe('Added to skills: no. 7')
    expect(sayChange({ field: 'text', way: 'replace', find: 'a', put: 'b' }, names)).toBe('Wrote “b” in place of “a”')
    expect([sameValue([], null), sameValue([{ id: 'x', a: 1 }], [{ a: 1 }]), sameValue([1, 2], [2, 1])]).toEqual([true, true, false])
  })
})

it('finds records that may be there twice, each pair once', () => {
  const entry = (id: number, title: string, latest: Doc = {}): Entry => ({ collection: 'credentials', id, title, state: 'published', visible: true, kept: false, updatedAt: '', latest, live: latest, above: null })
  const pairs = pairsAlike([entry(1, 'Introduction to Containers'), entry(2, 'Containers, an Introduction'), entry(3, 'Python', { verificationUrl: 'https://a.example/1/' }), entry(4, 'Something else', { verificationUrl: 'http://www.a.example/1' }), entry(5, 'Cooking')])
  expect(pairs.map(({ one, other, because }) => [one.id, other.id, because])).toEqual([[1, 2, 'nearly the same name'], [3, 4, 'the same link']])
})
