import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

// ADR-0050: the four colours, and WCAG 2.x contrast of every pair a ground
// declares, read from the tokens file itself, so a changed token is checked
// without anyone copying it here. Text needs 4.5:1; a control's boundary and
// the focus ring need 3:1.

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
/** Each ground, with every older name that means the same one. */
const GROUNDS = { ivory: ['ivory', 'dark', 'navy'], white: ['white', 'paper'], beige: ['beige', 'stone', 'brass'], ink: ['ink'] } as const

describe('the four colours (ADR-0050)', () => {
  it('computes the WCAG ratio', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
  })

  it('are the ones the owner chose', () => {
    expect(['--ivory', '--beige', '--white', '--ink'].map((name) => resolveColour(ROOT, name))).toEqual(['#f3f0e8', '#e6dfcf', '#ffffff', '#0c0c0c'])
  })

  // Near-black mixed into ivory keeps the warm hue of ivory and never gets more colourful than beige.
  const spread = (value: string) => {
    const [r, g, b] = rgb(value)
    return { colour: Math.max(r, g, b) - Math.min(r, g, b), warm: r >= g && g >= b }
  }
  const opaque = (css: string) => [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map(([, value]) => `#${value.length === 3 ? [...value].map((digit) => digit + digit).join('') : value}`.toLowerCase())

  it('are the only hue in the tokens', () => {
    for (const value of opaque(TOKENS)) {
      const { colour, warm } = spread(value)
      expect(colour, value).toBeLessThanOrEqual(23)
      expect(warm, value).toBe(true)
    }
    expect(TOKENS).not.toMatch(/gradient\(/)
  })

  it('are not joined by a colour written into a style sheet or a component', () => {
    const roots = ['components', 'figures', 'exhibits', 'app/(frontend)'].map((folder) => resolve(import.meta.dirname, '../../src', folder))
    const sheets = roots.flatMap((root) => readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.css')).map((file) => resolve(root, file)))
    expect(sheets.length).toBeGreaterThan(30)
    for (const sheet of sheets) {
      const css = readFileSync(sheet, 'utf8')
      expect(opaque(css), sheet).toEqual([])
      expect(css.replace(/\/\*[\s\S]*?\*\//g, ''), sheet).not.toMatch(/\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\((?!from)/)
    }
  })
})

const PAIRS = Object.entries(GROUNDS).flatMap(([ground, names]) => {
  const tokens = palette(`[data-surface='${names[0]}']`)
  return [
    ...['--bg', '--bg-raised', '--bg-overlay'].flatMap((background) => [
      ...['--fg', '--fg-muted', '--fg-quiet', '--accent'].map((text) => ({ ground, tokens, text, background, minimum: TEXT })),
      ...['--line-strong', '--focus'].map((text) => ({ ground, tokens, text, background, minimum: NON_TEXT })),
    ]),
    { ground, tokens, text: '--button-fg', background: '--button-bg', minimum: TEXT },
    { ground, tokens, text: '--button-fg-hover', background: '--button-bg-hover', minimum: TEXT },
    { ground, tokens, text: '--selection-fg', background: '--selection-bg', minimum: TEXT },
  ]
})

describe('every ground', () => {
  it.each(PAIRS)('$ground: $text on $background is at least $minimum:1', ({ tokens, text, background, minimum }) => {
    const ratio = contrast(resolveColour(tokens, text), resolveColour(tokens, background))
    expect(ratio, `${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(minimum)
  })

  it.each(Object.values(GROUNDS).flatMap(([first, ...others]) => others.map((other) => ({ first, other }))))('$other means the same as $first', ({ first, other }) => {
    expect([...palette(`[data-surface='${other}']`)]).toEqual([...palette(`[data-surface='${first}']`)])
  })
})
