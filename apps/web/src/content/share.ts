// The addresses a page gives to other machines: search engines, feeds, and
// the places where a link to it is shown (ADR-0032). Plain functions.

/** "/projects/axiis" has its card at "/share/projects/axiis.png". */
export const cardHref = (path: string): string => `/share${path === '/' ? '/home' : path}.png`

/** The page a card's address belongs to, or null when it is not one. */
export function pathOfCard(slug: string[]): string | null {
  const last = slug[slug.length - 1] ?? ''
  if (!last.endsWith('.png') || slug.some((part) => !/^[a-z0-9][a-z0-9.-]*$/.test(part))) return null
  const path = `/${[...slug.slice(0, -1), last.slice(0, -4)].join('/')}`
  return path === '/home' ? '/' : path
}

type Entry = { url: string }

/** The pages of the site, each once: the homepage, then every address of the index that is a page and not a place on one. */
export function pagesOf<E extends Entry>(entries: E[]): E[] {
  const seen = new Set<string>()
  return entries.filter(({ url }) => {
    if (!/^\/[a-z0-9/-]+$/.test(url) || seen.has(url)) return false
    seen.add(url)
    return true
  })
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }
export const xml = (value: string): string => value.replace(/[&<>"']/g, (character) => ESCAPES[character])

export const sitemapXml = (base: string, paths: string[]): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `<url><loc>${xml(base + path)}</loc></url>`).join('\n')}\n</urlset>\n`

/**
 * What crawlers may do. Everything, on the site's own address; nothing on any
 * other: not before the site has an address, and not on the owner's.
 */
export function robotsTxt(base: string | null, host: string | null): string {
  if (!isSiteHost(base, host)) return 'User-agent: *\nDisallow: /\n'
  return `User-agent: *\nAllow: /\nDisallow: /search?\n\nSitemap: ${base}/sitemap.xml\n`
}

/** Whether a request came to the site's own address. */
export const isSiteHost = (base: string | null, host: string | null): boolean => base !== null && host !== null && new URL(base).host === host.trim().toLowerCase()

export type FeedArticle = { slug: string; title: string; summary: string | null; publishedOn: string | null }

/** Atom, newest first. An article without its date is left out: a feed is an order in time. */
export function feedXml(base: string, site: { name: string; author: string; description: string | null }, articles: FeedArticle[]): string {
  const dated = articles
    .flatMap((article) => (article.publishedOn ? [{ ...article, at: new Date(article.publishedOn).toISOString() }] : []))
    .sort((a, b) => b.at.localeCompare(a.at))
  const entries = dated.map(
    ({ slug, title, summary, at }) =>
      `<entry><title>${xml(title)}</title><link href="${base}/writing/${slug}"/><id>${base}/writing/${slug}</id><published>${at}</published><updated>${at}</updated>${summary ? `<summary>${xml(summary)}</summary>` : ''}</entry>`,
  )
  return `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en"><title>${xml(site.name)}</title>${site.description ? `<subtitle>${xml(site.description)}</subtitle>` : ''}<link href="${base}/writing"/><link rel="self" href="${base}/feed.xml"/><id>${base}/</id><updated>${dated[0]?.at ?? '1970-01-01T00:00:00.000Z'}</updated><author><name>${xml(site.author)}</name></author>\n${entries.join('\n')}\n</feed>\n`
}

/** At most this many characters, cut between words. */
export function clipped(value: string, length: number): string {
  if (value.length <= length) return value
  const cut = value.slice(0, length - 1)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), length / 2)).replace(/[\s,;:.]+$/, '')}…`
}

/** The first sentences of a text that fit a search result, or its first words when not even one does. */
export function described(value: string, length = 200): string {
  if (value.length <= length) return value
  const sentences = value.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? []
  let text = ''
  for (const sentence of sentences) {
    if (text.length + sentence.length > length) break
    text += sentence
  }
  return text.trim() || clipped(value, length)
}
