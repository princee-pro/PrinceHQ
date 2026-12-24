// How to refer to a page of the site (ADR-0024). Pure functions.

export type Citation = { author: string; year: number; title: string; version: string | null; kind: string; site: string; url: string }

/** "Prince Gisubizo Mazimpaka" as "Mazimpaka, P. G.". */
export function authorName(name: string): string {
  const parts = name.trim().split(/\s+/)
  const family = parts.pop() ?? ''
  return parts.length === 0 ? family : `${family}, ${parts.map((part) => `${part[0].toUpperCase()}.`).join(' ')}`
}

/** One line of text, in the author-date form most journals know. */
export function citationText({ author, year, title, version, kind, site, url }: Citation): string {
  return `${authorName(author)} (${year}). ${title}${version ? ` (${version})` : ''} [${kind}]. ${site}. ${url}`
}

/** In one pass: braces and backslashes would change the entry and are left out, the rest is escaped. */
const TEX: Record<string, string> = { '{': '', '}': '', '\\': '', '&': '\\&', '%': '\\%', $: '\\$', '#': '\\#', _: '\\_', '~': '\\textasciitilde ', '^': '\\textasciicircum ' }
const escape = (value: string) => value.replace(/[{}\\&%$#_~^]/g, (sign) => TEX[sign])

/** The same for reference software. */
export function citationBibtex({ author, year, title, version, kind, site, url }: Citation): string {
  const family = author.trim().split(/\s+/).pop() ?? 'author'
  const word = title.toLowerCase().match(/[a-z]{4,}/)?.[0] ?? 'page'
  return [
    `@misc{${family.toLowerCase()}${year}${word},`,
    `  author = {${escape(author)}},`,
    `  title = {${escape(title)}},`,
    `  year = {${year}},`,
    `  howpublished = {${escape(site)}},`,
    `  note = {${escape([kind, version].filter(Boolean).join(', '))}},`,
    `  url = {${url}}`,
    '}',
  ].join('\n')
}
