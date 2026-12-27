import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'

import { describe, expect, it } from 'vitest'

import { PROJECT_FIGURES } from '@/content/project-figures'
import { drawing, drawingHref, DRAWINGS, EDITION, labName, objectName, STANDINGS } from '@/drawing'

// The drawing hand (ADR-0049): the same picture every time, light enough for
// a phone, and three states nobody can mix up.

/** A browser keeps a drawing for a year, so a changed picture needs a new edition: raise EDITION and write the new sum here. */
const SUMS: Record<number, string> = { 1: '2811f79c6749a6a5' }

const all = [...DRAWINGS, labName({}), labName({ clocks: 'runs', quotes: 'design' })]
const file = (name: string) => drawing(name)!.file

describe('the drawings', () => {
  it('are the ones of this edition', () => {
    const sum = createHash('sha256').update(all.map(file).join('\n')).digest('hex').slice(0, 16)
    expect(sum, 'A drawing changed. Look at it, then raise EDITION in src/drawing/index.ts and add the sum here').toBe(SUMS[EDITION])
  })

  it.each(all)('%s is a complete, quiet and light file', (name) => {
    const svg = file(name)
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="-?[\d. -]+" width="\d+" height="\d+"><g [^>]*>.+<\/g><\/svg>$/)
    expect(svg).not.toMatch(/NaN|undefined|Infinity|<script|<style|href|on\w+=/)
    expect(gzipSync(svg).length).toBeLessThan(36_000)
  })

  it('say how far a thing is: solid, cut, or an outline', () => {
    const shaded = (name: string) => (file(name).match(/stroke-width="\.8"\/><\/g>/g) ?? []).length
    for (const { value } of PROJECT_FIGURES) {
      const [runs, building, design] = STANDINGS.map((standing) => shaded(objectName(value, standing, 'dark')))
      expect(runs, value).toBeGreaterThan(design)
      expect(building, value).toBeGreaterThanOrEqual(design)
      expect(file(objectName(value, 'building', 'dark')), value).not.toBe(file(objectName(value, 'runs', 'dark')))
      expect(file(objectName(value, 'building', 'dark')), value).not.toBe(file(objectName(value, 'design', 'dark')))
    }
  })

  it('answer only to names of ours', () => {
    for (const name of ['', 'lab-xxxxxx', 'lab-rrr', 'storefront-runs', 'storefront-live-dark', 'nothing-runs-dark', 'constructor-runs-dark', '../palette', 'toString-runs-dark']) expect(drawing(name), name).toBeNull()
    expect(drawingHref('core')).toBe(`/drawings/core.svg?e=${EDITION}`)
  })
})
