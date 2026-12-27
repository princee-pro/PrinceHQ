import { describe, expect, it } from 'vitest'

import { readShares, remarksOn, withShare } from '@/content/shares'

// Other words for a shared link (ADR-0045).

describe('the words of a link', () => {
  it('keeps one entry for each page, and none that says nothing', () => {
    expect(readShares(null)).toEqual([])
    expect(readShares([{ address: '/a', title: ' A  title ' }, { address: '/b', title: '', sentence: null }, { title: 'No page' }, { address: '/a', sentence: 'Later.' }])).toEqual([{ address: '/a', title: null, sentence: 'Later.' }])
  })

  it('takes the place of the old one, and goes away when it is empty', () => {
    const shares = withShare([{ address: '/b', title: 'B', sentence: null }], { address: '/a', title: 'A', sentence: '' })
    expect(shares).toEqual([{ address: '/a', title: 'A', sentence: null }, { address: '/b', title: 'B', sentence: null }])
    expect(withShare(shares, { address: '/a', title: '', sentence: null })).toEqual([{ address: '/b', title: 'B', sentence: null }])
  })

  it('remarks on what a place would cut, and on a page that says nothing', () => {
    expect(remarksOn('Short', 'A sentence of a length that says enough about the page.')).toEqual([])
    expect(remarksOn('T'.repeat(80), null)).toEqual(['long-title', 'no-sentence'])
    expect([remarksOn('T', 'Too short.'), remarksOn('T', 'w '.repeat(150))]).toEqual([['short-sentence'], ['long-sentence']])
  })
})
