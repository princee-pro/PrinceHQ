import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { EXHIBIT_CARDS } from '@/content/exhibit-cards'
import { EXHIBIT_NAMES } from '@/content/exhibit-names'

import { EXHIBIT_KEYS, getExhibit } from '../index'

const reconstructionLabel = 'Interface study: a reconstruction for illustration, not a screenshot.'
const drawnKeys = ['axiis-console', 'axiis-architecture', 'fxil-pipeline', 'princehq-ledger']
// ADR-0021: the exhibits a visitor can work.
const labKeys = ['axiis-request', 'axiis-models', 'axiis-generations', 'fxil-fills', 'fxil-overfit', 'fxil-ledger', 'dhs-weights', 'dhs-decomposition', 'dhs-timing', 'dhs-gate', 'realmall-last-one', 'renz-desk', 'princehq-reader', 'princehq-scale', 'marketpulse-gap', 'impactlab-anyway', 'retailsignal-clever', 'flowdesk-message', 'veritylab-silence', 'doculens-place', 'visioninspect-light', 'linguabridge-mixed']
const expectedKeys = [...drawnKeys, ...labKeys]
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

  it('gives every rendered SVG an accessible title and an associated description', () => {
    const html = drawnKeys.map(renderExhibit).join('')
    const images = [...html.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/g)]
    expect(images.length).toBeGreaterThan(0)

    for (const [, attributes, svg] of images) {
      const titleId = attributes.match(/aria-labelledby="([^"]+)"/)?.[1]
      const descriptionId = attributes.match(/aria-describedby="([^"]+)"/)?.[1]
      const title = svg.match(/<title id="([^"]+)">([^<]+)<\/title>/)

      expect(attributes).toContain('role="img"')
      expect(title?.[1]).toBe(titleId)
      expect(title?.[2]?.trim()).toBeTruthy()
      expect(descriptionId).toBeTruthy()
      expect(html.match(/<p id="([^"]+)">[^<]+<\/p>/g)?.some(
        (paragraph) => paragraph.startsWith(`<p id="${descriptionId}">`),
      )).toBe(true)
    }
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

describe('AXIIS Signal Console', () => {
  it('places the reconstruction label alongside the console', () => {
    expect(renderExhibit('axiis-console')).toContain(reconstructionLabel)
  })

  it('links each console tab to a focusable panel in the same document', () => {
    const html = renderExhibit('axiis-console')
    const targets = [...html.matchAll(/<a\b[^>]*href="#([^"]+)"/g)].map((link) => link[1])

    expect(new Set(targets).size).toBe(7)
    for (const target of targets) {
      expect(html).toMatch(new RegExp(`<section\\b[^>]*id="${target}"[^>]*tabindex="-1"`))
    }
  })

  it('assigns distinct fragment targets if a page renders two consoles', () => {
    const Console = getExhibit('axiis-console')
    if (!Console) throw new Error('Missing AXIIS console')
    const html = renderToStaticMarkup(<><Console /><Console /></>)
    const targets = [...html.matchAll(/<a\b[^>]*href="#([^"]+)"/g)].map((link) => link[1])

    expect(new Set(targets).size).toBe(14)
  })
})

describe('AXIIS module architecture', () => {
  it('provides a text equivalent for the path through the approval gate', () => {
    const html = renderExhibit('axiis-architecture')
    const alternative = html.match(/<details\b[^>]*>[\s\S]*?<\/details>/)?.[0]

    expect(alternative).toBeDefined()
    expect(alternative).toContain('Governance Engine to Approval gate')
    expect(alternative).toContain('Approval gate to Integration Layer')
    expect(alternative).toContain('Integration Layer to External action')
    expect(alternative).not.toContain('Brain to External action')
  })
})

describe('FXIL research method', () => {
  it('lets a visitor expand each of the seven research stages with native disclosure controls', () => {
    const html = renderExhibit('fxil-pipeline')
    expect(html.match(/<details\b/g)).toHaveLength(7)
    expect(html.match(/<summary\b/g)).toHaveLength(7)
    expect(html).toContain('Evaluation discipline')
  })
})

describe('PrinceHQ engineering ledger', () => {
  it('shows both baseline phases and puts review before the owner merges', () => {
    const html = renderExhibit('princehq-ledger')
    expect(html).toContain('Phase Zero')
    expect(html).toContain('Foundation')
    expect(html).toMatch(/<ol\b[^>]*>[\s\S]*?<li\b[^>]*>Reviewer<\/li>[\s\S]*?<li\b[^>]*>Owner merges<\/li>[\s\S]*?<\/ol>/)
  })
})
