// Public HTML staleness ceiling (ADR-0008 R3, ADR-0010 D2).
//
// Next.js serves a cached page until its `expire` time (`expireTime` in
// next.config.ts, 300 seconds) and then regenerates it before responding.
// When a regeneration fails, Next.js 16.5 "retains" the previous HTML: it
// writes the same value back with a fresh timestamp
// (`retainPreviousCacheEntry` in next/dist/server/response-cache), so the old
// page would be served again, for as long as regeneration keeps failing.
//
// This handler is Next.js's own file-system cache with that one write
// dropped. The entry keeps its original timestamp, so once it is older than
// `expire` every request regenerates it first, and a failed regeneration is an
// error response, never the old page.
//
// A retain is recognised by identity: Next.js writes back the exact value
// object that get() returned. A successful render always produces a new one.
//
// Plain JavaScript: Next.js imports this file at run time, unbundled.
import { createRequire } from 'node:module'

const { default: FileSystemCache } = createRequire(import.meta.url)(
  'next/dist/server/lib/incremental-cache/file-system-cache.js',
)

const handedOut = new WeakSet()

export default class CeilingCache extends FileSystemCache {
  async get(...args) {
    const data = await super.get(...args)
    if (data?.value && typeof data.value === 'object') handedOut.add(data.value)
    return data
  }

  async set(key, data, ctx) {
    if (data && typeof data === 'object' && handedOut.has(data)) return
    return super.set(key, data, ctx)
  }
}
