import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

import { describe, expect, it } from 'vitest'

import CeilingCache from '../../cache-handler.mjs'

// ADR-0010 D2: after a failed regeneration, Next.js must not re-serve the old
// HTML with a fresh timestamp.

// The handler is untyped JavaScript; this is the part of Next.js's cache
// handler interface the tests use.
type Entry = { value: { html: string }; lastModified: number; cacheControl: unknown }
type Handler = {
  get(key: string, ctx: object): Promise<Entry>
  set(key: string, data: object, ctx: object): Promise<void>
}

const page = (html: string) => ({ kind: 'APP_PAGE', html, headers: {}, status: 200 })
const read = (cache: Handler, key: string) => cache.get(key, { kind: 'APP_PAGE', isFallback: false })

describe('cache handler', () => {
  const Cache = CeilingCache as unknown as new (ctx: object) => Handler
  const cache = new Cache({ flushToDisk: false, revalidatedTags: [], maxMemoryCacheSize: 1024 * 1024 })

  it('keeps the original entry when Next.js writes back the old value after a failed regeneration', async () => {
    await cache.set('/example-retain', page('<p>Example</p>'), { cacheControl: { revalidate: 60, expire: 300 } })
    const first = await read(cache, '/example-retain')
    await new Promise((resolve) => setTimeout(resolve, 5))
    // What retainPreviousCacheEntry does: the same value object, a shorter
    // lifetime, and a new timestamp.
    await cache.set('/example-retain', first.value, { cacheControl: { revalidate: 30, expire: 300 } })
    const after = await read(cache, '/example-retain')
    expect(after.lastModified).toBe(first.lastModified)
    expect(after.cacheControl).toEqual({ revalidate: 60, expire: 300 })
  })

  it('stores a freshly rendered value', async () => {
    await cache.set('/example-fresh', page('<p>Old</p>'), { cacheControl: { revalidate: 60, expire: 300 } })
    const first = await read(cache, '/example-fresh')
    await new Promise((resolve) => setTimeout(resolve, 5))
    await cache.set('/example-fresh', page('<p>New</p>'), { cacheControl: { revalidate: 60, expire: 300 } })
    const after = await read(cache, '/example-fresh')
    expect(after.value.html).toBe('<p>New</p>')
    expect(after.lastModified).toBeGreaterThan(first.lastModified)
  })

  it('still matches how the installed Next.js retains a failed regeneration', () => {
    // The handler recognises a retain by object identity. If an upgrade
    // changes this call, the handler must be revisited.
    const require = createRequire(import.meta.url)
    const source = readFileSync(require.resolve('next/dist/server/response-cache/index.js'), 'utf8')
    expect(source).toContain('await incrementalCache.set(key, previousIncrementalCacheEntry.value, {')
  })
})
