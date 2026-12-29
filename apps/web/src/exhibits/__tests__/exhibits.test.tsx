import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { EXHIBIT_CARDS } from '@/content/exhibit-cards'
import { EXHIBIT_NAMES } from '@/content/exhibit-names'

import { EXHIBIT_KEYS, getExhibit } from '../index'

// ADR-0021: the exhibits a visitor can work.
const labKeys = ['axiis-request', 'axiis-models', 'axiis-generations', 'fxil-fills', 'fxil-overfit', 'fxil-ledger', 'dhs-weights', 'dhs-decomposition', 'dhs-timing', 'dhs-gate', 'realmall-last-one', 'renz-desk', 'princehq-reader', 'princehq-scale', 'marketpulse-gap', 'impactlab-anyway', 'retailsignal-clever', 'flowdesk-message', 'veritylab-silence', 'doculens-place', 'visioninspect-light', 'linguabridge-mixed', 'explore-grid']
const expectedKeys = labKeys
const forbiddenStrings = /127\.0\.0\.1|localhost|D:\\|:800|api_key/i
// Names of private projects and providers are kept out of this public repository.
// They arrive through PRINCEHQ_PRIVATE_TERMS (comma-separated): a repository secret in CI,
// a user environment variable locally. The test reports only a count, never a term,
// because a failure message would otherwise print a private name in a public log.
const privateTerms = (process.env.PRINCEHQ_PRIVATE_TERMS ?? '')
  .split(',')
  .map((term) => term.trim().toLowerCase())
  .filter(Boolean)

function renderExhibit(key: string): string {
  const Exhibit = getExhibit(key)
  if (!Exhibit) throw new Error(`Missing exhibit: ${key}`)
  return renderToStaticMarkup(<Exhibit />)
}

describe('flagship exhibit registry', () => {
  it('lists every exhibit, offers each one by name in the Control Room, and returns null for unknown keys', () => {
    expect([...EXHIBIT_NAMES].sort()).toEqual([...EXHIBIT_KEYS].sort())
    expect([...EXHIBIT_KEYS].sort()).toEqual([...expectedKeys].sort())
    expect(getExhibit('')).toBeNull()
    expect(getExhibit('constructor')).toBeNull()
    expect(getExhibit('missing-exhibit')).toBeNull()
  })

  it.each(expectedKeys)('%s renders public HTML without scripts or private references', (key) => {
    const html = renderExhibit(key)
    expect(html).not.toBe('')
    expect(html).not.toMatch(/<script\b|\son\w+=/i)
    expect(html).not.toMatch(forbiddenStrings)
    const privateHits = privateTerms.filter((term) => html.toLowerCase().includes(term)).length
    expect(privateHits, 'private terms found in exhibit output').toBe(0)
  })
})

describe('the exhibits a visitor can work (ADR-0021)', () => {
  it.each(labKeys)('%s names its script, says what it is made of, and explains itself in words', (key) => {
    const html = renderExhibit(key)
    expect(html).toContain(`data-lab="${key}"`)
    // The drawing is skipped by assistive technology, so the words must carry the point.
    for (const [, attributes] of html.matchAll(/<svg\b([^>]*)>/g)) expect(attributes).toContain('aria-hidden="true"')
    expect(html).toMatch(/invented|chance|illustration|simplified|example|not data|not invented|notebook’s own/i)
    expect(html.replace(/<[^>]+>/g, ' ').split(/\s+/).length).toBeGreaterThan(60)
    // Styles belong to the stylesheet: the CSP refuses inline ones.
    expect(html).not.toMatch(/\sstyle="/)
  })

  it('is listed under its own title, with what it teaches', () => {
    expect(Object.keys(EXHIBIT_CARDS).sort()).toEqual([...EXHIBIT_NAMES].sort())
    for (const [key, card] of Object.entries(EXHIBIT_CARDS)) {
      expect(card.hands, key).toBe(labKeys.includes(key))
      if (card.hands) expect(renderExhibit(key), key).toContain(`>${card.title}</h2>`)
      // Without a theme it would be missing from the page that lists them.
      expect(Boolean(card.theme), key).toBe(card.hands)
      expect(card.lesson, key).toMatch(/^[A-Z].{20,90}\.$/)
    }
  })

  it('gives every control a name', () => {
    for (const key of labKeys) {
      const html = renderExhibit(key)
      for (const [input] of html.matchAll(/<input\b[^>]*>/g)) {
        const at = html.indexOf(input)
        const inLabel = html.lastIndexOf('<label', at) > html.lastIndexOf('</label>', at)
        expect(inLabel || /aria-label=/.test(input), `${key}: ${input}`).toBe(true)
      }
      for (const [, words] of html.matchAll(/<button\b[^>]*>([^<]*)<\/button>/g)) expect(words.trim()).not.toBe('')
    }
  })
})

// P2-03 section 5: an h2 title on its own, an h3 title inside an interfaceStudy block.
describe('exhibit heading level', () => {
  it.each(expectedKeys)('%s titles itself h2 by default and h3 at level 3, sub-headings one below', (key) => {
    const Exhibit = getExhibit(key)
    if (!Exhibit) throw new Error(`Missing exhibit: ${key}`)
    const standalone = renderToStaticMarkup(<Exhibit />)
    const nested = renderToStaticMarkup(<Exhibit headingLevel={3} />)

    expect(standalone).toMatch(/<h2\b/)
    expect(standalone).not.toMatch(/<h4\b/)
    expect(nested).not.toMatch(/<h2\b/)
    expect(nested).toMatch(/<h3\b/)
    expect(nested.match(/<h4\b/g)?.length ?? 0).toBe(standalone.match(/<h3\b/g)?.length ?? 0)
  })
})
