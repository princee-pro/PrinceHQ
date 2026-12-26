import { describe, expect, it } from 'vitest'

import { cardHref, clipped, described, feedXml, isSiteHost, pagesOf, pathOfCard, robotsTxt, sitemapXml } from '@/content/share'

// What the site tells other machines (ADR-0032).

const BASE = 'https://example.com'

describe('cards', () => {
  it('has one address per page, and finds the page again', () => {
    for (const path of ['/', '/projects', '/projects/axiis', '/projects/axiis/the-gate']) expect(pathOfCard(cardHref(path).slice('/share/'.length).split('/'))).toBe(path)
  })
  it('refuses what is not a card', () => {
    for (const slug of [[], ['projects'], ['..', 'secret.png'], ['a b.png'], ['%2e%2e.png'], ['.png'], ['projects', 'x.jpg']]) expect(pathOfCard(slug)).toBeNull()
  })
})

describe('sitemap', () => {
  it('lists each page once, and no place on a page, no query and no other site', () => {
    const urls = ['/projects/axiis', '/projects/axiis', '/colophon#adr-1', '/cv#print', '#comfort', '/search?q=x', 'https://other.example/x', '/cv']
    expect(pagesOf(urls.map((url) => ({ url }))).map(({ url }) => url)).toEqual(['/projects/axiis', '/cv'])
    expect(sitemapXml(BASE, ['/', '/cv'])).toContain('<loc>https://example.com/cv</loc>')
  })
})

describe('robots', () => {
  it('welcomes a crawler on the one address of the site only', () => {
    expect(robotsTxt(BASE, 'example.com')).toContain('Sitemap: https://example.com/sitemap.xml')
    for (const [base, host] of [[null, 'example.com'], [BASE, 'admin.example.com'], [BASE, null], [BASE, 'example.com.evil.test'], [BASE, 'localhost:3000']] as const) {
      expect(robotsTxt(base, host)).toBe('User-agent: *\nDisallow: /\n')
      expect(isSiteHost(base, host)).toBe(false)
    }
  })
  it('does not say where the Control Room is', () => {
    expect(robotsTxt(BASE, 'example.com')).not.toMatch(/admin|api/i)
  })
})

describe('the words of a result', () => {
  it('keeps whole sentences, and cuts between words when one alone is too long', () => {
    expect(described('One is short. Two is a little longer. Three does not fit any more.', 40)).toBe('One is short. Two is a little longer.')
    expect(described('Short.', 40)).toBe('Short.')
    expect(described('This only sentence goes on for much longer than there is room', 30)).toBe('This only sentence goes on…')
    expect(clipped('Exactly this', 12)).toBe('Exactly this')
  })
})

describe('feed', () => {
  const article = (slug: string, publishedOn: string | null) => ({ slug, title: `<${slug}> & more`, summary: null, publishedOn })
  it('is in the order of time, escapes its words, and leaves out what has no date', () => {
    const feed = feedXml(BASE, { name: 'Site', author: 'Name', description: null }, [article('old', '2026-01-01'), article('none', null), article('new', '2026-03-01')])
    expect(feed.indexOf('/writing/new')).toBeLessThan(feed.indexOf('/writing/old'))
    expect(feed).not.toContain('/writing/none')
    expect(feed).toContain('&lt;new&gt; &amp; more')
    expect(feed).toContain('<updated>2026-03-01T00:00:00.000Z</updated>')
  })
})
