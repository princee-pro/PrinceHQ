// @ts-check
/**
 * How PrinceHQ finds things (ADR-0020). Pure functions, used by the search
 * palette in the browser and by the search page on the server, so both give
 * the same answers. No library, no service: the words are the site's own.
 */

/**
 * @typedef {{
 *   title: string,
 *   group: string,
 *   url: string,
 *   note?: string | null,
 *   summary?: string | null,
 *   terms?: string | null,
 *   figure?: string | null,
 *   body?: string | null,
 *   facts?: [string, string][],
 *   links?: { label: string, items: { title: string, url: string }[] }[],
 *   check?: { title: string, url: string } | null,
 * }} Entry
 */
/** @typedef {[string, string][]} Meanings Pairs: what a visitor may type, and what the site calls it. */
/** @typedef {{ entry: Entry, score: number, order: number }} Hit */

export const MAX_QUERY = 100

/** Lower case, without accents. @param {string} value */
export const fold = (value) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const SMALL = new Set(['a', 'an', 'the', 'of', 'in', 'on', 'for', 'and', 'or', 'to', 'with', 'my', 'your', 'his', 'is', 'are', 'what', 'where', 'how', 'did', 'does', 'do', 'he', 'you', 'about', 'show', 'me', 'find'])

/** The words of a query. Small words are dropped unless nothing else is left. @param {string} query */
export function wordsOf(query) {
  const words = [...new Set(fold(query.slice(0, MAX_QUERY)).split(/[^\p{L}\p{N}+#]+/u).filter(Boolean))]
  const strong = words.filter((word) => !SMALL.has(word))
  return strong.length > 0 ? strong : words
}

/** Whether two words differ by one slip of the hand (two in a long word). @param {string} a @param {string} b */
export function slip(a, b) {
  const allowed = Math.min(a.length, b.length) >= 8 ? 2 : Math.min(a.length, b.length) >= 4 ? 1 : 0
  if (allowed === 0 || Math.abs(a.length - b.length) > allowed) return false
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  let before = previous
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i]
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1)
    }
    before = previous
    previous = row
  }
  return previous[b.length] <= allowed
}

const split = (/** @type {string} */ value) => value.split(/[^\p{L}\p{N}+#]+/u).filter(Boolean)

/** What else a word can mean on this site. @param {string} word @param {Meanings} meanings */
function meaningsOf(word, meanings) {
  return meanings.flatMap(([said, means]) => (fold(said) === word ? means.split(',').map((other) => fold(other).trim()).filter(Boolean) : []))
}

/** @param {{ title: string, titleWords: string[], terms: string, near: string, body: string }} text @param {string} word */
function wordScore(text, word) {
  if (text.titleWords.includes(word)) return 34
  if (text.titleWords.some((other) => other.startsWith(word))) return 26
  if (word.length > 2 && text.title.includes(word)) return 18
  const starts = (/** @type {string} */ value) => value.startsWith(word) || value.includes(` ${word}`) || value.includes(`(${word}`) || value.includes(`-${word}`)
  if (starts(text.terms)) return 13
  if (starts(text.near)) return 7
  if (starts(text.body)) return 3
  return 0
}

/** @type {WeakMap<Entry, { title: string, titleWords: string[], terms: string, near: string, body: string }>} */
const prepared = new WeakMap()

/** An entry as it is compared: folded once, for as long as the entry lives. @param {Entry} entry */
function readable(entry) {
  const known = prepared.get(entry)
  if (known) return known
  const title = fold(entry.title)
  const text = {
    title,
    titleWords: split(title),
    terms: fold(`${entry.terms ?? ''} ${entry.group}`),
    near: fold(`${entry.summary ?? ''} ${entry.note ?? ''}`),
    body: fold(entry.body ?? ''),
  }
  prepared.set(entry, text)
  return text
}

/**
 * The entries that answer a query, the best first. Every word must be found,
 * by itself, by what it means here, or with one slip; if no entry has them
 * all, entries with some of them are given instead.
 *
 * @param {Entry[]} entries
 * @param {string} query
 * @param {Meanings} [meanings]
 * @returns {{ hits: Hit[], partial: boolean }}
 */
export function rank(entries, query, meanings = []) {
  const words = wordsOf(query)
  if (words.length === 0) return { hits: [], partial: false }
  const whole = fold(query).trim()
  const wholeMeans = words.length > 1 ? meaningsOf(whole, meanings) : []
  /** @type {(Hit & { found: number })[]} */
  const scored = []
  entries.forEach((entry, order) => {
    const text = readable(entry)
    const { title } = text
    let score = title === whole ? 60 : title.startsWith(whole) ? 22 : 0
    // Of two that match alike, a page of the site comes first, and something to do last.
    if (entry.group === 'pages') score += 1
    if (entry.group === 'actions') score -= 2
    if (wholeMeans.some((other) => title.includes(other) || text.terms.includes(other))) score += 40
    let found = 0
    for (const word of words) {
      let best = wordScore(text, word)
      for (const other of meaningsOf(word, meanings)) {
        const parts = split(other)
        const each = parts.map((part) => wordScore(text, part))
        if (each.length > 0 && each.every((value) => value > 0)) best = Math.max(best, Math.min(...each) * 0.8)
      }
      if (best === 0 && text.titleWords.some((other) => slip(word, other))) best = 9
      if (best > 0) found += 1
      score += best
    }
    if (found > 0 || score >= 38) scored.push({ entry, score, order, found: score >= 38 && found === 0 ? words.length : found })
  })
  const full = scored.filter(({ found }) => found >= words.length)
  const partial = full.length === 0 && scored.length > 0
  const hits = (partial ? scored.map((hit) => ({ ...hit, score: hit.score * (hit.found / words.length) })) : full).sort((a, b) => b.score - a.score || a.order - b.order)
  // “Explore AXIIS” adds nothing next to AXIIS itself.
  const own = new Set(hits.filter(({ entry }) => entry.group !== 'actions').map(({ entry }) => entry.url))
  return { hits: hits.filter(({ entry }) => entry.group !== 'actions' || !own.has(entry.url)), partial }
}

/**
 * Why an entry is here, when its line does not show it: the first of its
 * other words that a word of the query begins, or null when the line speaks
 * for itself.
 * @param {Entry} entry
 * @param {string[]} words
 */
export function why(entry, words) {
  const line = fold(`${entry.title} ${entry.summary ?? ''} ${entry.note ?? ''} ${entry.group}`)
  if (words.some((word) => split(line).some((other) => other.startsWith(word)))) return null
  const terms = (entry.terms ?? '').split(/[,;]\s*/)
  const found = terms.find((term) => split(fold(term)).some((other) => words.some((word) => word.length > 1 && other.startsWith(word))))
  return found && found.length <= 48 ? found.trim() : null
}

/** The closest titles to a query that found nothing. @param {Entry[]} entries @param {string} query @param {number} [limit] */
export function suggest(entries, query, limit = 3) {
  const grams = (/** @type {string} */ value) => {
    const padded = ` ${fold(value)} `
    return new Set(Array.from({ length: Math.max(0, padded.length - 1) }, (_, index) => padded.slice(index, index + 2)))
  }
  const wanted = grams(query)
  return entries
    .map((entry, order) => {
      const own = grams(entry.title)
      const shared = [...wanted].filter((gram) => own.has(gram)).length
      return { entry, order, score: (2 * shared) / (wanted.size + own.size) }
    })
    .filter(({ score }) => score > 0.3)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map(({ entry }) => entry)
}

/**
 * A text cut where the query's words are, so they can be marked.
 * @param {string} value
 * @param {string[]} words
 * @returns {{ text: string, hit: boolean }[]}
 */
export function pieces(value, words) {
  const useful = words.filter((word) => word.length > 1)
  if (useful.length === 0) return [{ text: value, hit: false }]
  // Accents are kept in the text: only a word that folds without changing length is marked.
  const folded = fold(value)
  if (folded.length !== value.length) return [{ text: value, hit: false }]
  /** @type {{ text: string, hit: boolean }[]} */
  const out = []
  let at = 0
  while (at < value.length) {
    let next = -1
    let length = 0
    for (const word of useful) {
      let index = folded.indexOf(word, at)
      while (index > 0 && /[\p{L}\p{N}]/u.test(folded[index - 1])) index = folded.indexOf(word, index + 1)
      if (index >= 0 && (next < 0 || index < next || (index === next && word.length > length))) {
        next = index
        length = word.length
      }
    }
    if (next < 0) break
    if (next > at) out.push({ text: value.slice(at, next), hit: false })
    out.push({ text: value.slice(next, next + length), hit: true })
    at = next + length
  }
  if (at < value.length) out.push({ text: value.slice(at), hit: false })
  return out
}
