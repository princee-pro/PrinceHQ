import 'server-only'

import { type Word, wordSlug } from '@/content/words'

import { findPublishedGlobal } from './global-read'
import { text } from './values'

/** The glossary, sorted, each word once. */
export async function listWords(): Promise<Word[]> {
  const doc = await findPublishedGlobal('words', { words: true })
  const rows = Array.isArray(doc?.words) ? (doc.words as Record<string, unknown>[]) : []
  const words = rows.flatMap((row) => {
    const [word, plain] = [text(row.word), text(row.plain)]
    if (!word || !plain) return []
    const also = (text(row.also) ?? '').split(',').map((term) => term.trim()).filter(Boolean)
    return [{ word, also, plain, slug: wordSlug(word) }]
  })
  return [...new Map(words.filter(({ slug }) => slug !== '').map((entry) => [entry.slug, entry])).values()].sort((a, b) => a.word.localeCompare(b.word, 'en', { sensitivity: 'base' }))
}
