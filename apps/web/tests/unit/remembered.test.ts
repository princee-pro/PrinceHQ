import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { notePublished } from '@/hooks/published'
import { remembered } from '@/server/public-data/remembered'

const preview = vi.hoisted(() => ({ now: null as object | null }))
vi.mock('@/server/preview', () => ({ getPreview: async () => preview.now }))

let clock = 1_000
let name = ''
beforeEach(() => {
  clock += 1_000_000
  name = `test-${clock}`
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
})
afterEach(() => {
  preview.now = null
  vi.restoreAllMocks()
})
const counter = () => {
  let made = 0
  return async () => (made += 1)
}

describe('what is kept for the search (ADR-0027)', () => {
  it('is made once, and again as soon as something is published', async () => {
    const make = counter()
    expect([await remembered(name, make), await remembered(name, make)]).toEqual([1, 1])
    clock += 5
    notePublished()
    clock += 5
    expect(await remembered(name, make)).toBe(2)
  })

  it('is old after a minute, for changes made outside this process', async () => {
    const make = counter()
    await remembered(name, make)
    clock += 59_000
    expect(await remembered(name, make)).toBe(1)
    clock += 2_000
    expect(await remembered(name, make)).toBe(2)
  })

  it('is old at once when something changed while it was being read', async () => {
    let finish: (value: string) => void = () => undefined
    const slow = remembered(name, () => new Promise<string>((resolve) => (finish = resolve)))
    await Promise.resolve()
    clock += 10
    notePublished()
    finish('before the change')
    expect(await slow).toBe('before the change')
    clock += 10
    expect(await remembered(name, async () => 'after the change')).toBe('after the change')
  })

  it('never answers with something old because something new could not be read', async () => {
    await remembered(name, async () => 'old')
    clock += 61_000
    await expect(remembered(name, () => Promise.reject(new Error('no database')))).rejects.toThrow('no database')
    await expect(remembered(name, () => Promise.reject(new Error('still none')))).rejects.toThrow('still none')
    expect(await remembered(name, async () => 'new')).toBe('new')
  })

  it('neither gives a preview what it keeps, nor keeps what a preview read', async () => {
    await remembered(name, async () => 'for visitors')
    preview.now = {}
    expect(await remembered(name, async () => 'a private draft')).toBe('a private draft')
    preview.now = null
    expect(await remembered(name, async () => 'made again')).toBe('for visitors')
  })
})
