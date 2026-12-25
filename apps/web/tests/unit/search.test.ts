import { describe, expect, it } from 'vitest'

import { makeExcerpt } from '@/content/text-search'

import { type Entry, pieces, rank, slip, suggest, why, wordsOf } from '../../public/enhance/search.js'

const entry = (title: string, group: string, more: Partial<Entry> = {}): Entry => ({ title, group, url: `/${title}`, ...more })
const SITE: Entry[] = [
  entry('FX Intelligence Lab', 'projects', { terms: 'backtesting, Statistics', summary: 'What would a forex result have to survive?' }),
  entry('MarketPulse', 'projects', { terms: 'Python, Statistics' }),
  entry('Statistics', 'skills'),
  entry('Research', 'pages', { summary: 'The questions and the methods.' }),
  entry('CV', 'pages'),
  entry('Rwanda Teenage Pregnancy Research', 'research', { body: 'A causal forest stays closed until the timing is known.' }),
]
const titles = (query: string, meanings: [string, string][] = []) => rank(SITE, query, meanings).hits.map((hit) => hit.entry.title)

describe('search (ADR-0020)', () => {
  it('reads the words of a query, without the small ones', () => {
    expect(wordsOf('Where did he learn Statistics?')).toEqual(['learn', 'statistics'])
    expect(wordsOf('who is he')).toEqual(['who'])
    expect(wordsOf('about')).toEqual(['about'])
    expect(wordsOf('x'.repeat(500))[0].length).toBe(100)
  })

  it('puts the thing itself first, then what uses it', () => {
    expect(titles('statistics')).toEqual(['Statistics', 'FX Intelligence Lab', 'MarketPulse'])
    expect(titles('research')[0]).toBe('Research')
  })

  it('needs every word; without one full match it gives partial ones and says so', () => {
    expect(rank(SITE, 'python statistics').hits.map((hit) => hit.entry.title)).toEqual(['MarketPulse'])
    expect(rank(SITE, 'python statistics').partial).toBe(false)
    const { hits, partial } = rank(SITE, 'python opera')
    expect(partial).toBe(true)
    expect(hits.map((hit) => hit.entry.title)).toEqual(['MarketPulse'])
  })

  it('understands other words, and one slip of the hand', () => {
    expect(titles('resume')).toEqual([])
    expect(titles('resume', [['resume', 'cv']])).toEqual(['CV'])
    expect(titles('trading', [['trading', 'FX Intelligence Lab']])).toEqual(['FX Intelligence Lab'])
    expect(titles('statistcs')[0]).toBe('Statistics')
    expect(slip('reserch', 'research')).toBe(true)
    expect(slip('sql', 'sqa')).toBe(false)
  })

  it('finds words that are only in the text of a page', () => {
    expect(titles('causal forest')).toEqual(['Rwanda Teenage Pregnancy Research'])
  })

  it('offers the closest titles when nothing matches', () => {
    expect(suggest(SITE, 'markit puls').map((found) => found.title)).toContain('MarketPulse')
    expect(suggest(SITE, 'zzzz')).toEqual([])
  })

  it('marks words where they begin, and gives the text back unchanged', () => {
    const cut = pieces('Statistics and Python', ['stat', 'python'])
    expect(cut.filter((piece) => piece.hit).map((piece) => piece.text)).toEqual(['Stat', 'Python'])
    expect(cut.map((piece) => piece.text).join('')).toBe('Statistics and Python')
    expect(pieces('restated', ['stat'])).toEqual([{ text: 'restated', hit: false }])
  })

  it('cuts an excerpt between words', () => {
    const excerpt = makeExcerpt(`${'alpha '.repeat(40)}needle ${'omega '.repeat(40)}`, ['needle'])
    expect(excerpt.replace(/…/g, '').split(' ').every((word) => ['alpha', 'needle', 'omega', ''].includes(word))).toBe(true)
  })
})

describe('why a result is here (ADR-0027)', () => {
  const entry = { title: 'What it remembers', group: 'projects', url: '/projects/axiis/memory', note: 'AXIIS', summary: 'Identity should live in what is remembered.', terms: 'Memory, RAG, local models, embeddings, a very long piece of a summary that nobody would want to read in a narrow column' }

  it('says so when the line does not show it', () => {
    expect(why(entry, ['rag'])).toBe('RAG')
    expect(why(entry, ['embed'])).toBe('embeddings')
  })

  it('says nothing when the line speaks for itself, or there is nothing short to say', () => {
    expect(why(entry, ['remembers'])).toBeNull()
    expect(why(entry, ['axiis', 'rag'])).toBeNull()
    expect(why(entry, ['narrow'])).toBeNull()
    expect(why(entry, ['nothing'])).toBeNull()
  })
})
