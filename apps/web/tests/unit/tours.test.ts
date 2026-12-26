import { describe, expect, it } from 'vitest'

import { minutesOf, openStops, shortWay, type StopSource, validAddressOf, validPart } from '@/content/tours'

// Guided tours (ADR-0038).

const stop = (address: string | null, more: Partial<StopSource> = {}): StopSource => ({ address, part: null, title: null, say: 'Look.', minutes: null, short: false, ...more })

describe('a stop', () => {
  const titles = new Map([['/', 'Homepage'], ['/projects/a', 'A'], ['/credentials', 'Credentials']])
  it('is there while its page is, with the name of the page or its own', () => {
    expect(openStops([stop('/projects/a'), stop('/gone'), stop(null), stop('/credentials', { part: 'library', title: 'Proof', minutes: 3, short: true }), stop('/', { say: null })], titles)).toEqual([
      { href: '/projects/a', path: '/projects/a', title: 'A', say: 'Look.', minutes: 2, short: false },
      { href: '/credentials#library', path: '/credentials', title: 'Proof', say: 'Look.', minutes: 3, short: true },
    ])
  })

  it('holds an address of this site, and no other', () => {
    for (const good of ['/', '/cv', '/projects/axiis/request']) expect(validAddressOf(good), good).toBe(true)
    for (const bad of ['', 'projects', 'https://example.org', '//example.org', '/projects/', '/Projects', '/a?b=1', '/a#b', '/admin', '/admin/map', '/api/users', '/refresh', '/downloads/1', null, 4]) expect(validAddressOf(bad), String(bad)).not.toBe(true)
  })

  it('names a part by its plain id', () => {
    for (const good of [null, '', 'exhibit-3', 'library']) expect(validPart(good)).toBe(true)
    for (const bad of ['#x', 'a b', '"><script>', '-a']) expect(validPart(bad)).not.toBe(true)
  })
})

describe('the short way', () => {
  const stops = [{ minutes: 2, short: true }, { minutes: 3, short: false }, { minutes: 1, short: true }]
  it('is offered when it is a choice', () => {
    expect(shortWay(stops)).toEqual([stops[0], stops[2]])
    expect(shortWay([stops[0]])).toBeNull()
    expect(shortWay([stops[1]])).toBeNull()
    expect(minutesOf(stops)).toBe(6)
  })
})
