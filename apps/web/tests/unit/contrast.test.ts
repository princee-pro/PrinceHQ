import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

// P2-04 section 6: WCAG contrast of every declared text and background pair,
// across the museum and each climate, read from the tokens file itself, so a
// changed token is checked without anyone copying it here. Text needs 4.5:1;
// display text (24 px and above) needs 3:1.

const TOKENS = readFileSync(resolve(import.meta.dirname, '../../src/styles/tokens.css'), 'utf8')

type Declarations = Map<string, string>

/** Every innermost rule of the file, in order: its selectors and its custom properties. */
function rules(css: string): { selectors: string[]; declarations: Declarations }[] {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const found: { selectors: string[]; declarations: Declarations }[] = []
  for (const match of source.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const selectors = match[1].split(',').map((selector) => selector.trim().replace(/\s+/g, ' ')).filter(Boolean)
    const declarations: Declarations = new Map()
    for (const declaration of match[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) declarations.set(declaration[1], declaration[2].trim())
    found.push({ selectors, declarations })
  }
  return found
}

const RULES = rules(TOKENS)

/** The custom properties in force inside an element matching `selector`, on top of :root. */
function palette(selector: string): Declarations {
  const merged: Declarations = new Map()
  for (const target of [':root', selector]) {
    for (const rule of RULES) {
      if (rule.selectors.includes(target)) for (const [name, value] of rule.declarations) merged.set(name, value)
    }
  }
  return merged
}

function resolveColour(tokens: Declarations, name: string, seen = new Set<string>()): string {
  if (seen.has(name)) throw new Error(`circular token ${name}`)
  seen.add(name)
  const value = tokens.get(name)
  if (!value) throw new Error(`undefined token ${name}`)
  const reference = value.match(/^var\((--[\w-]+)\)$/)
  if (reference) return resolveColour(tokens, reference[1], seen)
  if (!/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`${name} is not an opaque hex colour: ${value}`)
  return value
}

function luminance(hex: string): number {
  const channel = (offset: number) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

const TEXT = 4.5
const DISPLAY = 3

const PALETTES: Record<string, string> = {
  museum: ':root',
  'museum on paper': "[data-tone='paper']",
  axiis: "[data-climate='axiis']",
  fxil: "[data-climate='fxil']",
  princehq: "[data-climate='princehq']",
}

// The semantic tokens every public component uses.
const BACKGROUNDS = ['--c-bg', '--c-surface', '--c-alt', '--c-plaque-top', '--c-plaque-bottom', '--c-chip', '--c-hover']
const TEXT_TOKENS = ['--c-heading', '--c-text', '--c-soft', '--c-now', '--c-muted', '--c-quiet', '--c-accent', '--c-signal', '--c-live', '--c-brand']
const DISPLAY_TOKENS = ['--c-struck']

const SEMANTIC_PAIRS = Object.entries(PALETTES).flatMap(([name, selector]) => [
  ...BACKGROUNDS.flatMap((background) =>
    [...TEXT_TOKENS.map((text) => ({ text, minimum: TEXT })), ...DISPLAY_TOKENS.map((text) => ({ text, minimum: DISPLAY }))].map(
      ({ text, minimum }) => ({ palette: name, selector, text, background, minimum }),
    ),
  ),
  { palette: name, selector, text: '--c-button-ink', background: '--c-button-bg', minimum: TEXT },
])

// Fixed pieces that do not follow a climate: the Atrium's strata, the
// archive's cabinet and index cards, the AXIIS approval gate.
const FIXED_PAIRS: { text: string; background: string; minimum: number }[] = [
  ...['--band-work-a', '--band-collections-a', '--band-laboratory-a', '--band-archive-a', '--band-record-b', '--band-writing'].flatMap(
    (background) => [
      { text: '--museum-bone', background, minimum: TEXT },
      { text: '--museum-muted', background, minimum: TEXT },
      { text: '--museum-lamp', background, minimum: TEXT },
    ],
  ),
  ...['--drawer-top', '--drawer-bottom'].flatMap((background) => [
    { text: '--drawer-text', background, minimum: TEXT },
    { text: '--brass-text', background, minimum: TEXT },
  ]),
  ...['--museum-card', '--museum-card-rule', '--museum-paper-2', '--museum-paper'].flatMap((background) => [
    { text: '--museum-ink', background, minimum: TEXT },
    { text: '--museum-prose-paper', background, minimum: TEXT },
    { text: '--museum-caption-paper', background, minimum: TEXT },
    { text: '--museum-muted-paper', background, minimum: TEXT },
    { text: '--museum-lamp-paper', background, minimum: TEXT },
  ]),
  { text: '--museum-paper', background: '--museum-ink', minimum: TEXT },
  { text: '--axiis-gate-text', background: '--axiis-bg', minimum: TEXT },
  { text: '--axiis-amber', background: '--axiis-layer', minimum: TEXT },
  { text: '--axiis-teal', background: '--axiis-layer-2', minimum: TEXT },
  { text: '--axiis-soft', background: '--axiis-bg', minimum: TEXT },
  { text: '--axiis-lede', background: '--axiis-bg', minimum: TEXT },
  { text: '--axiis-violet-soft', background: '--axiis-deep', minimum: TEXT },
]

describe('Strata II token contrast (WCAG 2.2)', () => {
  it('finds the semantic tokens of every palette', () => {
    for (const selector of Object.values(PALETTES)) {
      const tokens = palette(selector)
      for (const name of [...BACKGROUNDS, ...TEXT_TOKENS, ...DISPLAY_TOKENS, '--c-button-ink', '--c-button-bg']) {
        expect(() => resolveColour(tokens, name), `${selector} ${name}`).not.toThrow()
      }
    }
  })

  it('computes the WCAG ratio', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
  })

  it.each(SEMANTIC_PAIRS)('$palette: $text on $background is at least $minimum:1', ({ selector, text, background, minimum }) => {
    const tokens = palette(selector)
    const ratio = contrast(resolveColour(tokens, text), resolveColour(tokens, background))
    expect(ratio, `${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(minimum)
  })

  it.each(FIXED_PAIRS)('$text on $background is at least $minimum:1', ({ text, background, minimum }) => {
    const tokens = palette(':root')
    const ratio = contrast(resolveColour(tokens, text), resolveColour(tokens, background))
    expect(ratio, `${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(minimum)
  })
})
