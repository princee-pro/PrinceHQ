/** All words of a value, without addresses, ids and private notes. */
export function wordsOf(value: unknown, name = ''): string {
  if (['internalNotes', 'sources', 'searchTerms', 'slug', 'id', 'blockType', 'updatedAt', 'createdAt', '_status', 'visibility', 'verification', 'exhibitKey'].includes(name) || /(?:url|href|website)$/i.test(name)) return ''
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map((item) => wordsOf(item)).join(' \n ')
  if (typeof value === 'object' && value !== null) return Object.entries(value).map(([key, item]) => wordsOf(item, key)).join(' \n ')
  return ''
}
