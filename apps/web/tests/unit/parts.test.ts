import type { Field } from 'payload'
import { describe, expect, it } from 'vitest'

import { back, forward, remember, start } from '@/admin/history'
import { ROOM_BLOCKS } from '@/blocks/exhibit-blocks'
import { LOOKS, readLook } from '@/content/looks'
import { guideWords, PARTS, readParts } from '@/content/parts'
import { TEMPLATES } from '@/content/templates'
import { leftIn } from '@/hooks/guide-words'

// Parts to move, copy and keep, the looks of a part, and templates (ADR-0040).

const named = (fields: readonly Field[]): string[] => fields.flatMap((field) => ('name' in field ? [field.name] : 'fields' in field ? named(field.fields) : []))

describe('the parts', () => {
  it('knows every part a page can have, and gives each a look', () => {
    expect(ROOM_BLOCKS.map(({ slug }) => slug).sort()).toEqual(Object.keys(PARTS).sort())
    for (const block of ROOM_BLOCKS) expect(named(block.fields), block.slug).toContain('look')
  })

  it('reads only the four looks', () => {
    expect(LOOKS.map(({ value }) => readLook(value))).toEqual(['', 'across', 'apart', 'apart across'])
    expect([readLook('center'), readLook(null), readLook(7)]).toEqual(['', '', ''])
  })

  it('keeps a part without the ids of the page it comes from, and nothing it does not know', () => {
    const body = { root: { type: 'root', children: [{ id: 'kept' }] } }
    expect(readParts([{ id: 'a', blockType: 'pipeline', stages: [{ id: 'b', name: 'One' }] }, { blockType: 'narrative', body }, { blockType: 'iframe', src: 'x' }, null, 'text'])).toEqual([{ blockType: 'pipeline', stages: [{ name: 'One' }] }, { blockType: 'narrative', body }])
    expect(readParts('no list')).toEqual([])
  })
})

describe('the ready-made templates', () => {
  it('use fields that exist', () => {
    for (const { key, parts } of TEMPLATES) {
      for (const part of parts) {
        const fields = named(ROOM_BLOCKS.find(({ slug }) => slug === part.blockType)?.fields ?? [])
        for (const name of Object.keys(part).filter((name) => name !== 'blockType')) expect(fields, `${key}: ${part.blockType}`).toContain(name)
      }
    }
  })

  it('claim nothing: every sentence in them is a question to him', () => {
    const settled = new Set(['works', 'in-development', 'planned', 'ruled-out', 'done', 'document', 'across', 'apart', 'apart across', 'root', 'paragraph', 'text', 'ltr', 'normal', ''])
    const headings = new Set(['In short', 'How it is put together', 'Where it stands', 'Ask me about this', 'The question', 'What the data can answer', 'The method', 'What it will not claim', 'Sources', 'Where I changed my mind'])
    const loose = (value: unknown, key = ''): string[] => {
      if (typeof value === 'string') return key === 'blockType' || settled.has(value) || headings.has(value) || value.replace(/⟦[^⟧]*⟧/g, '').replace(/[|\s]/g, '') === '' ? [] : [value]
      if (Array.isArray(value)) return value.flatMap((item) => loose(item))
      return typeof value === 'object' && value !== null ? Object.entries(value).flatMap(([name, item]) => loose(item, name)) : []
    }
    for (const { key, parts } of TEMPLATES) {
      expect(loose(parts), key).toEqual([])
      expect(leftIn(parts).length, key).toBeGreaterThan(0)
    }
  })

  it('finds a word of a template wherever it is left, and one that lost its end', () => {
    expect(leftIn({ a: 'Done', b: [{ c: 'Half ⟦What?⟧ done' }], d: { root: { children: [{ text: '⟦Why' }] } } })).toEqual(['⟦What?⟧', '⟦Why'])
    expect(guideWords('An array [1] and ⟧ alone')).toEqual([])
  })
})

describe('the steps of a sitting', () => {
  const form = (title: string, more: Record<string, unknown> = {}) => JSON.stringify({ title, ...more })
  it('goes back and forward again', () => {
    let steps = remember(remember(start(form('a')), form('b')), form('c'))
    expect(steps.past).toHaveLength(2)
    steps = back(steps) ?? steps
    steps = back(steps) ?? steps
    expect([steps.now, back(steps)]).toEqual([form('a'), null])
    steps = forward(steps) ?? steps
    expect([steps.now, steps.future]).toEqual([form('b'), [form('c')]])
    // Something new after going back: the way forward is gone.
    expect(remember(steps, form('d')).future).toEqual([])
  })

  it('takes no step for what says nothing: empty fields, new ids, the time of a save', () => {
    const steps = start(form('a', { blocks: [{ id: '1', heading: 'H' }] }))
    expect(remember(steps, form('a', { updatedAt: '2026', note: '', look: null, blocks: [{ id: '2', heading: 'H', look: '' }] })).past).toEqual([])
    expect(remember(steps, form('b'), true).past).toEqual([])
    expect(remember(steps, form('a', { blocks: [{ id: '1', heading: 'G' }] })).past).toHaveLength(1)
  })

  it('forgets the oldest', () => {
    let steps = start(form('0'))
    for (let at = 1; at <= 80; at++) steps = remember(steps, form(String(at)))
    expect([steps.past.length, steps.past[0]]).toEqual([60, form('20')])
  })
})
