import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

// S1 section 1 (DESIGN.md §2.2): WCAG 2.x contrast of every declared pair,
// read from the tokens file itself, so a changed token is checked without
// anyone copying it here. The parser comes from P2-04 (archive/P2-04-strata-ii).
// Text needs 4.5:1; a control's boundary and the focus ring need 3:1.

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

function resolveValue(tokens: Declarations, name: string, seen = new Set<string>()): string {
  if (seen.has(name)) throw new Error(`circular token ${name}`)
  seen.add(name)
  const value = tokens.get(name)
  if (!value) throw new Error(`undefined token ${name}`)
  const reference = value.match(/^var\((--[\w-]+)\)$/)
  return reference ? resolveValue(tokens, reference[1], seen) : value
}

function resolveColour(tokens: Declarations, name: string): string {
  const value = resolveValue(tokens, name).toLowerCase()
  if (!/^#[0-9a-f]{6}$/.test(value)) throw new Error(`${name} is not an opaque hex colour: ${value}`)
  return value
}

type Rgb = [number, number, number]

const channel = (value: number) => {
  const unit = value / 255
  return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4
}
const rgb = (hex: string): Rgb => [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16)) as Rgb
const luminanceOf = ([r, g, b]: Rgb) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)

function contrastOf(a: Rgb, b: Rgb): number {
  const [light, dark] = [luminanceOf(a), luminanceOf(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}
const contrast = (a: string, b: string) => contrastOf(rgb(a), rgb(b))

const TEXT = 4.5
const NON_TEXT = 3

const ROOT = palette(':root')
const DARK = palette("[data-surface='dark']")
const PAPER = palette("[data-surface='paper']")
const STONE = palette("[data-surface='stone']")
const BRASS = palette("[data-surface='brass']")
const NAVY = palette("[data-surface='navy']")
const hex = (name: string) => resolveColour(ROOT, name)

describe('Strata / Studio tokens: contrast (DESIGN.md §2.2)', () => {
  it('computes the WCAG ratio', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
  })

  // The measured table of DESIGN.md §2.2, exactly as written there.
  const MEASURED: { text: string; background: string; ratio: number; rule: 'text' | 'never-text' | 'decorative' }[] = [
    { text: '--paper-100', background: '--ink-950', ratio: 16.04, rule: 'text' },
    { text: '--stone-400', background: '--ink-950', ratio: 7.19, rule: 'text' },
    { text: '--stone-400', background: '--ink-900', ratio: 6.61, rule: 'text' },
    { text: '--stone-400', background: '--ink-800', ratio: 5.59, rule: 'text' },
    { text: '--brass-400', background: '--ink-950', ratio: 8.4, rule: 'text' },
    { text: '--brass-400', background: '--ink-800', ratio: 6.53, rule: 'text' },
    { text: '--ink-text', background: '--paper-50', ratio: 15.92, rule: 'text' },
    { text: '--brass-700', background: '--paper-50', ratio: 5.41, rule: 'text' },
    { text: '--stone-600', background: '--paper-50', ratio: 5.03, rule: 'text' },
    { text: '--brass-400', background: '--paper-50', ratio: 2.03, rule: 'never-text' },
    { text: '--stone-400', background: '--paper-50', ratio: 2.38, rule: 'never-text' },
    { text: '--ink-700', background: '--ink-950', ratio: 1.57, rule: 'decorative' },
    { text: '--paper-300', background: '--paper-50', ratio: 1.31, rule: 'decorative' },
  ]

  it.each(MEASURED)('$text on $background measures $ratio:1 ($rule)', ({ text, background, ratio, rule }) => {
    const measured = contrast(hex(text), hex(background))
    expect(Math.round(measured * 100) / 100, `${measured.toFixed(3)}:1`).toBe(ratio)
    if (rule === 'text') expect(measured).toBeGreaterThanOrEqual(TEXT)
    else expect(measured).toBeLessThan(NON_TEXT)
  })
})

// Semantic tokens of each surface (§2.3): every text token on every
// background of that surface, the control and focus colours, and the buttons.
const SURFACES = { dark: DARK, paper: PAPER } as const
// The grounds of ADR-0049 carry no success, warning or danger of their own.
const GROUNDS = { stone: STONE, brass: BRASS, navy: NAVY } as const
const BACKGROUNDS = ['--bg', '--bg-raised', '--bg-overlay']
const TEXT_TOKENS = ['--fg', '--fg-muted', '--accent', '--success', '--warning', '--danger']
const NON_TEXT_TOKENS = ['--line-strong', '--focus']

const SEMANTIC = Object.entries(SURFACES).flatMap(([surface, tokens]) => [
  ...BACKGROUNDS.flatMap((background) => [
    ...TEXT_TOKENS.map((text) => ({ surface, tokens, text, background, minimum: TEXT })),
    ...NON_TEXT_TOKENS.map((text) => ({ surface, tokens, text, background, minimum: NON_TEXT })),
  ]),
  { surface, tokens, text: '--button-fg', background: '--button-bg', minimum: TEXT },
  { surface, tokens, text: '--button-fg-hover', background: '--button-bg-hover', minimum: TEXT },
  { surface, tokens, text: '--selection-fg', background: '--selection-bg', minimum: TEXT },
])

const ON_GROUNDS = Object.entries(GROUNDS).flatMap(([surface, tokens]) => [
  ...BACKGROUNDS.flatMap((background) => [
    ...['--fg', '--fg-muted', '--accent'].map((text) => ({ surface, tokens, text, background, minimum: TEXT })),
    ...NON_TEXT_TOKENS.map((text) => ({ surface, tokens, text, background, minimum: NON_TEXT })),
  ]),
  { surface, tokens, text: '--button-fg', background: '--button-bg', minimum: TEXT },
  { surface, tokens, text: '--button-fg-hover', background: '--button-bg-hover', minimum: TEXT },
  { surface, tokens, text: '--selection-fg', background: '--selection-bg', minimum: TEXT },
])

describe('the grounds of ADR-0049', () => {
  it.each(ON_GROUNDS)('$surface: $text on $background is at least $minimum:1', ({ tokens, text, background, minimum }) => {
    const ratio = contrast(resolveColour(tokens, text), resolveColour(tokens, background))
    expect(ratio, `${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(minimum)
  })

  it.each(['--plate-ink', '--plate-oxblood', '--plate-slate', '--plate-olive', '--axiis-bg'].flatMap((plate) => ['--on-plate', '--on-plate-2', '--on-plate-3'].map((text) => ({ plate, text }))))('$text on $plate', ({ plate, text }) => {
    expect(contrast(hex(text), hex(plate))).toBeGreaterThanOrEqual(TEXT)
  })
})

describe('Strata / Studio tokens: semantic surfaces (DESIGN.md §2.3)', () => {
  it('the dark surface is also the default (:root)', () => {
    for (const name of [...BACKGROUNDS, ...TEXT_TOKENS, ...NON_TEXT_TOKENS]) {
      expect(resolveColour(ROOT, name), name).toBe(resolveColour(DARK, name))
    }
  })

  it.each(SEMANTIC)('$surface: $text on $background is at least $minimum:1', ({ tokens, text, background, minimum }) => {
    const ratio = contrast(resolveColour(tokens, text), resolveColour(tokens, background))
    expect(ratio, `${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(minimum)
  })

  it('brass-400 and stone-400 are never a text, accent or focus token on paper', () => {
    const forbidden = new Set([hex('--brass-400'), hex('--stone-400')])
    for (const name of [...TEXT_TOKENS, ...NON_TEXT_TOKENS, '--button-fg', '--button-fg-hover', '--selection-fg']) {
      expect(forbidden.has(resolveColour(PAPER, name)), `${name} on paper`).toBe(false)
    }
  })
})

// Project identities (§2.4): the documented ratios, and every derived text
// colour on the identity's backgrounds.
const IDENTITIES: { text: string; background: string; ratio?: number }[] = [
  { text: '--axiis-sky', background: '--axiis-bg', ratio: 10.52 },
  { text: '--axiis-teal', background: '--axiis-bg', ratio: 11.43 },
  { text: '--axiis-amber', background: '--axiis-bg', ratio: 10.61 },
  { text: '--fxil-brass', background: '--fxil-bg', ratio: 7.87 },
  ...['--axiis-sky', '--axiis-teal', '--axiis-amber', '--axiis-fg', '--axiis-muted'].flatMap((text) =>
    ['--axiis-bg', '--axiis-surface'].map((background) => ({ text, background })),
  ),
  ...['--fxil-brass', '--fxil-fg', '--fxil-olive-300'].flatMap((text) =>
    ['--fxil-bg', '--fxil-surface'].map((background) => ({ text, background })),
  ),
]

describe('Strata / Studio tokens: project identities (DESIGN.md §2.4)', () => {
  it.each(IDENTITIES)('$text on $background', ({ text, background, ratio }) => {
    const measured = contrast(hex(text), hex(background))
    if (ratio !== undefined) expect(Math.round(measured * 100) / 100).toBe(ratio)
    expect(measured, `${measured.toFixed(2)}:1`).toBeGreaterThanOrEqual(TEXT)
  })
})

// The pages S2 has not redesigned yet still use the legacy names.
describe('Strata / Studio tokens: legacy aliases', () => {
  it.each([
    ['--color-text-on-ink', '--color-ink'],
    ['--color-muted', '--color-ink'],
    ['--color-accent', '--color-ink'],
  ])('%s on %s', (text, background) => {
    expect(contrast(hex(text), hex(background))).toBeGreaterThanOrEqual(TEXT)
  })
})

// §2.2: text over the portrait is measured against the lightest pixel behind
// it after the scrim. Studio II (S2): the portrait is shown graded, not
// dimmed, and the hero's copy column never reaches past the point where the
// side fade covers it with --ink-950 at --hero-fade-copy. The worst case is a
// white pixel under that fade. The name sits over the portrait's dark garment
// (DESIGN.md §0), and the scrim strength sets the fade under it.
describe('Strata / Studio tokens: the hero fade (DESIGN.md §2.2, S2)', () => {
  const unit = (name: string) => {
    const value = Number.parseFloat(resolveValue(ROOT, name))
    if (!(value >= 0 && value <= 1)) throw new Error(`${name} is not a 0–1 number`)
    return value
  }
  const ink = rgb(hex('--ink-950'))
  const over = (top: Rgb, alpha: number, bottom: Rgb) => top.map((value, index) => alpha * value + (1 - alpha) * bottom[index]) as Rgb
  const white: Rgb = [255, 255, 255]

  it('the copy column keeps --paper-100 at 7:1 and stone, the nav colour and brass at 4.5:1 over a white pixel', () => {
    const behind = over(ink, unit('--hero-fade-copy'), white)
    expect(contrastOf(rgb(hex('--paper-100')), behind)).toBeGreaterThanOrEqual(7)
    expect(contrastOf(rgb(hex('--stone-400')), behind)).toBeGreaterThanOrEqual(TEXT)
    expect(contrastOf(rgb(hex('--bone-dim')), behind)).toBeGreaterThanOrEqual(TEXT)
    expect(contrastOf(rgb(hex('--brass-400')), behind)).toBeGreaterThanOrEqual(TEXT)
  })

  it('the outlined button keeps its 3:1 boundary over the same pixel', () => {
    const behind = over(ink, unit('--hero-fade-copy'), white)
    expect(contrastOf(rgb(hex('--control-line-dark')), behind)).toBeLessThan(contrastOf(rgb(hex('--paper-100')), behind))
    expect(contrast(hex('--control-line-dark'), hex('--ink-950'))).toBeGreaterThanOrEqual(NON_TEXT)
  })

  it('the scrims get stronger in order', () => {
    expect(unit('--scrim-soft')).toBeLessThan(unit('--scrim-standard'))
    expect(unit('--scrim-standard')).toBeLessThan(unit('--scrim-strong'))
  })
})

// Studio II (S2): every new text pair of the reference, as opaque tokens on
// the band it is used on, and the boundaries of its controls.
const STUDIO_TEXT: { text: string; background: string }[] = [
  ...['--paper-100', '--bone-dim', '--stone-400'].map((text) => ({ text, background: '--ink-950' })),
  ...['--paper-100', '--stone-400'].map((text) => ({ text, background: '--ink-925' })),
  ...['--axiis-quiet', '--axiis-text', '--axiis-strong', '--axiis-fg', '--axiis-sky', '--axiis-teal', '--axiis-amber'].map((text) => ({
    text,
    background: '--axiis-bg',
  })),
  ...['--axiis-gate-text', '--axiis-amber'].map((text) => ({ text, background: '--axiis-gate-bg' })),
  ...['--fxil-olive', '--fxil-text', '--fxil-brass', '--paper-100'].map((text) => ({ text, background: '--fxil-bg' })),
  ...['--ink-text', '--ink-text-2', '--ink-text-3', '--stone-600', '--brass-700'].map((text) => ({ text, background: '--paper-50' })),
  ...['--ink-text', '--ink-text-2', '--ink-text-3', '--stone-650', '--brass-700'].map((text) => ({ text, background: '--paper-200' })),
  { text: '--ink-950', background: '--paper-100' },
  { text: '--ink-950', background: '--button-hover-light' },
  { text: '--paper-50', background: '--ink-text' },
  { text: '--paper-50', background: '--ink-text-3' },
]

const STUDIO_BOUNDARIES: { line: string; background: string }[] = [
  { line: '--control-line-dark', background: '--ink-950' },
  { line: '--control-line-paper', background: '--paper-50' },
  { line: '--brass-400', background: '--ink-950' },
  { line: '--brass-700', background: '--paper-50' },
  { line: '--brass-700', background: '--paper-200' },
  { line: '--axiis-sky', background: '--axiis-bg' },
  { line: '--fxil-brass', background: '--fxil-bg' },
]

describe('Studio II tokens: text and controls (S2)', () => {
  it.each(STUDIO_TEXT)('$text on $background is at least 4.5:1', ({ text, background }) => {
    const measured = contrast(hex(text), hex(background))
    expect(measured, `${measured.toFixed(2)}:1`).toBeGreaterThanOrEqual(TEXT)
  })

  it.each(STUDIO_BOUNDARIES)('$line on $background is at least 3:1 (a boundary or the focus ring)', ({ line, background }) => {
    const measured = contrast(hex(line), hex(background))
    expect(measured, `${measured.toFixed(2)}:1`).toBeGreaterThanOrEqual(NON_TEXT)
  })

  it('the muted paper text is darker on linen, where --stone-600 falls short', () => {
    expect(contrast(hex('--stone-600'), hex('--paper-200'))).toBeLessThan(TEXT)
  })
})
