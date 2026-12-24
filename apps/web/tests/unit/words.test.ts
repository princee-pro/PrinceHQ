import { describe, expect, it } from 'vitest'

import { wordsIn, wordSlug } from '@/content/words'

const word = (name: string, ...also: string[]) => ({ word: name, also, plain: 'x', slug: wordSlug(name) })
const found = (text: string, ...words: ReturnType<typeof word>[]) => wordsIn(text, words).map((entry) => entry.word)

describe('the words a page uses (S6-C)', () => {
  it('finds whole words in any case, plurals and other spellings', () => {
    const [migration, rag, gate] = [word('Migration'), word('Retrieval', 'RAG'), word('Approval gate')]
    expect(found('Two migrations ran, with RAG and an approval gate.', migration, rag, gate)).toEqual(['Migration', 'Retrieval', 'Approval gate'])
    expect(found('Immigration, dragging a ragged gate.', migration, rag, gate)).toEqual([])
    // A short form in capitals is not an ordinary word.
    expect(found('A rag on the floor.', rag)).toEqual([])
  })

  it('takes signs in a word literally', () => {
    expect(found('Written in C++ and .NET', word('C++'), word('.NET'), word('a.b'))).toEqual(['C++', '.NET'])
    expect(found('axb', word('a.b'))).toEqual([])
  })

  it('makes an address of it', () => {
    expect([wordSlug('Row-level security'), wordSlug('  Café & Co. ')]).toEqual(['row-level-security', 'cafe-co'])
  })
})
