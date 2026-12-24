// Technical words in plain language (S6-C). Pure functions, shared by the
// pages and the tests.

export type Word = { word: string; also: string[]; plain: string; slug: string }

export const wordSlug = (word: string): string =>
  word
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Whole words only, in any case; a plural "s" still counts, except for short forms in capitals. */
function pattern(term: string): RegExp {
  const short = /^[A-Z0-9-]{2,5}$/.test(term)
  return new RegExp(`(?<![\\p{L}\\p{N}])${escape(term)}${short ? '' : "(?:s|es|’s)?"}(?![\\p{L}\\p{N}])`, short ? 'u' : 'iu')
}

/** The words a text uses, in the order of the glossary. */
export const wordsIn = (text: string, words: readonly Word[]): Word[] => words.filter((entry) => [entry.word, ...entry.also].some((term) => pattern(term).test(text)))
