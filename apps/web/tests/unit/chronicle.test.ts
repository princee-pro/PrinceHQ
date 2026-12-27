import { describe, expect, it } from 'vitest'

import { nextEntry, saidOf, saysTheSame } from '@/content/chronicle'

// What is written down when what visitors read changes (ADR-0048).

const live = { id: 4, title: 'One', summary: 'Words.', visibility: 'public', _status: 'published', updatedAt: '2026-12-01', createdAt: '2026-11-01', internalNotes: 'Mine.', sources: [{ what: 'A letter' }] }

describe('what was public', () => {
  it('never keeps what only he could read', () => {
    expect(saidOf(live)).toEqual({ title: 'One', summary: 'Words.', visibility: 'public' })
  })

  it('writes the first time, each change, and the end', () => {
    const shown = nextEntry(null, live)
    expect(shown).toEqual({ what: 'shown', said: saidOf(live) })
    expect(nextEntry({ what: 'shown', said: saidOf(live) }, { ...live, title: 'Two' })).toMatchObject({ what: 'changed', said: { title: 'Two' } })
    expect(nextEntry({ what: 'changed', said: saidOf(live) }, null)).toEqual({ what: 'withdrawn', said: null })
    expect(nextEntry({ what: 'withdrawn', said: null }, live)).toMatchObject({ what: 'shown' })
  })

  it('writes nothing for what visitors never saw, or cannot tell apart', () => {
    expect(nextEntry(null, null)).toBeNull()
    expect(nextEntry({ what: 'withdrawn', said: null }, null)).toBeNull()
    expect(nextEntry({ what: 'shown', said: saidOf(live) }, { ...live, updatedAt: '2026-12-05', internalNotes: 'Other.' })).toBeNull()
  })

  it('takes nothing, an empty list and a missing field for the same', () => {
    expect(saysTheSame({ a: 'x', b: null, c: [], d: false }, { a: 'x' })).toBe(true)
    expect(saysTheSame({ rows: [{ id: '1', says: 'x' }] }, { rows: [{ says: 'x', id: '2' }] })).toBe(true)
    expect(saysTheSame({ rows: ['a', 'b'] }, { rows: ['b', 'a'] })).toBe(false)
  })
})
