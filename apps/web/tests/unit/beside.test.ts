import { existsSync, readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { ROOM_BLOCKS } from '@/blocks/exhibit-blocks'
import { publicPolicy } from '@/content/policy'
import { replaces } from '@/hooks/thin-versions'
import { mayBeFramed, readBoundaryConfig } from '@/server/host-boundary'

// Editing beside the page (ADR-0034): what a pause may remove, who may show a
// page in a frame, and a drawing for every part that can be added.

describe('one sitting leaves one version', () => {
  const at = 1_000_000
  it('a pause replaces the pause before it', () => {
    expect(replaces({ id: 7, at }, { id: 8, at: at + 5_000 }, true)).toBe(7)
  })
  it.each([
    ['nothing came before', undefined, { id: 8, at }, true],
    ['the save was a publication', { id: 7, at }, { id: 8, at }, false],
    ['the save made no version', { id: 7, at }, { id: 7, at }, true],
    ['it is another sitting', { id: 7, at }, { id: 8, at: at + 16 * 60_000 }, true],
  ])('keeps the older version when %s', (_, before, newest, draft) => {
    expect(replaces(before, newest, draft)).toBeNull()
  })
})

describe('a page in a frame', () => {
  const config = readBoundaryConfig({})
  const asked = { host: 'localhost:3000', cookie: '__prerender_bypass=x', 'sec-fetch-dest': 'iframe', 'sec-fetch-site': 'same-origin' }
  const may = (change: Record<string, string>, path = '/projects/a') => mayBeFramed(new Headers({ ...asked, ...change }), 'GET', path, config)

  it('only as the owner’s preview, inside a page of the same address', () => {
    expect(may({})).toBe(true)
    expect(may({ host: 'princehq.example' })).toBe(false)
    expect(may({ cookie: 'other=1' })).toBe(false)
    expect(may({ 'sec-fetch-site': 'cross-site' })).toBe(false)
    expect(may({ 'sec-fetch-dest': 'document' })).toBe(false)
    expect(may({}, '/admin')).toBe(false)
  })
  it('the policy of every other page names nobody', () => {
    expect(publicPolicy("'none'")).toContain("frame-ancestors 'none'")
    expect(publicPolicy("'none'").replace("'none'; base", '')).toBe(publicPolicy("'self'").replace("'none'; base", '').replace("frame-ancestors 'self'", "frame-ancestors 'none'"))
  })
})

describe('the picker of parts', () => {
  it.each(ROOM_BLOCKS.map((block) => [block.slug, block]))('%s has a group and a drawing', (slug, block) => {
    expect(typeof block === 'object' && block.admin?.group).toBeTruthy()
    const file = `public/parts/${slug}.svg`
    expect(existsSync(file)).toBe(true)
    expect(readFileSync(file, 'utf8')).toMatch(/^<svg xmlns/)
  })
})
