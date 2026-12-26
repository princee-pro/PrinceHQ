import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

import { headingIds, minutesToRead, shapeOf } from '@/content/article'
import { askedTwice, chosenFrom, compareHref, saysTogether, skillsBeside } from '@/content/compare'

const words = (text: string) => [{ type: 'text', text }]
const paragraph = (text: string) => ({ type: 'paragraph', children: words(text) })
const heading = (text: string, tag = 'h2') => ({ type: 'heading', tag, children: words(text) })
const body = (...children: unknown[]) => ({ root: { type: 'root', children } })

describe('an article (S7-D)', () => {
  it('gives every heading an address of its own', () => {
    const ids = [...headingIds(body(heading('What was asked?'), paragraph('x'), heading('What was asked?', 'h3'), heading('Kigali, à pied'), heading('   '))).values()]
    expect(ids.map(({ id }) => id)).toEqual(['what-was-asked', 'what-was-asked-2', 'kigali-a-pied'])
    expect(ids[1].tag).toBe('h3')
  })
  it('is drawn from its own paragraphs', () => {
    expect(shapeOf(body(paragraph('one two three'), heading('Four'), paragraph(''), paragraph('five six')))).toEqual([3, 0, 2])
    expect(shapeOf(null)).toEqual([])
  })
  it('says at least one minute, and counts every part', () => {
    expect(minutesToRead('a few words')).toBe(1)
    expect(minutesToRead(Array(660).fill('word').join(' '), Array(440).fill('word').join(' '))).toBe(5)
  })
})

describe('projects side by side (S7-D)', () => {
  const skill = (slug: string) => ({ slug, name: slug.toUpperCase() })
  const project = (slug: string, skills: string[], stack: string[] = []) => ({ slug, title: slug, skills: skills.map(skill), stack: stack.map(skill) })
  const a = project('a', ['sql', 'python'], ['sql'])
  const b = project('b', ['python', 'react'])
  const c = project('c', ['react'])

  it('takes known projects only, each once, at most three', () => {
    expect(chosenFrom([a, b, c], ['b', null, 'nothing', 'b', 'a']).map(({ slug }) => slug)).toEqual(['b', 'a'])
    expect(chosenFrom([a, b, c, project('d', [])], ['a', 'b', 'c', 'd'])).toHaveLength(3)
  })
  it('notices the same project chosen twice, and only then', () => {
    expect(askedTwice([a, b], ['a', 'a', null])?.slug).toBe('a')
    for (const asked of [['a', 'b'], ['a', null], ['a', 'a', 'b'], ['x', 'x'], []]) expect(askedTwice([a, b], asked)).toBeNull()
  })
  it('puts what they share first, and counts a skill named twice once', () => {
    const { of, all } = skillsBeside([a, b])
    expect(all.map(({ slug }) => slug)).toEqual(['python'])
    expect(of.get('a')).toEqual({ shared: [skill('python')], own: [skill('sql')] })
  })
  it('says what is true of all of them, and only that', () => {
    expect(saysTogether([a, b])).toBe('Both call on PYTHON.')
    expect(saysTogether([a, b, c])).toBe('No skill is in all three. PYTHON and REACT are each in two of them.')
    expect(saysTogether([a, c])).toContain('no skill on record')
  })
  it('has an address', () => expect(compareHref(['a', 'b'])).toBe('/projects/compare?a=a&b=b'))
})

describe('reading comfort (ADR-0028)', () => {
  const read = (path: string) => readFileSync(resolve(import.meta.dirname, '../..', path), 'utf8')
  it('uses the same entry and the same attributes before and after the first paint', () => {
    const [first, later, css] = [read('public/enhance/comfort-first.js'), read('public/enhance/comfort.js'), read('src/app/(frontend)/global.css')]
    expect(first).toContain("'princehq-comfort'")
    expect(later).toContain("'princehq-comfort'")
    for (const rule of ["[data-text='large']", "[data-text='largest']", "[data-lines='wide']", "[data-contrast='more']", '[data-still]']) expect(css).toContain(rule)
    // It keeps the choice here and tells nobody.
    for (const source of [first, later]) expect(source).not.toMatch(/fetch|sendBeacon|XMLHttp|cookie/)
  })
})
