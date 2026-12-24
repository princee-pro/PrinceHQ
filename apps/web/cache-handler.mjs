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
// It also keeps the page to what a visitor uses (ADR-0023). Public pages are
// complete HTML and never hydrate: the content security policy refuses
// Next.js's inline scripts, so its client runtime was downloaded and could
// not start. That runtime, and the second copy of the page written into those
// scripts, are left out of the stored page. Our own module script stays.
//
// Plain JavaScript: Next.js imports this file at run time, unbundled.
import { createRequire } from 'node:module'

const { default: FileSystemCache } = createRequire(import.meta.url)(
  'next/dist/server/lib/incremental-cache/file-system-cache.js',
)

const handedOut = new WeakSet()
const lean = new WeakSet()

const NEXT_SCRIPTS = [
  // The runtime's files, and the hints to fetch them early.
  /<script\b[^>]*\bsrc="\/_next\/static\/[^"]*"[^>]*><\/script>/g,
  /<link\b(?=[^>]*\brel="(?:preload|modulepreload)")(?=[^>]*\bhref="\/_next\/static\/[^"]*\.js(?:\?[^"]*)?")[^>]*>/g,
  // The bootstrap, and the page a second time as data.
  /<script\b(?![^>]*\bsrc=)[^>]*>\s*\(?(?:self\.__next_[a-z]|globalThis\["TURBOPACK"\])[\s\S]*?<\/script>/g,
]

/** @param {string} html */
export function withoutClientRuntime(html) {
  return NEXT_SCRIPTS.reduce((page, pattern) => page.replace(pattern, ''), html)
}

/** Changes the value itself: Next.js and the retain check know it by identity. */
function makeLean(value) {
  if (!value || typeof value !== 'object' || lean.has(value)) return
  lean.add(value)
  if (value.kind === 'APP_PAGE' && typeof value.html === 'string') value.html = withoutClientRuntime(value.html)
}

export default class CeilingCache extends FileSystemCache {
  async get(...args) {
    const data = await super.get(...args)
    if (data?.value && typeof data.value === 'object') {
      makeLean(data.value)
      handedOut.add(data.value)
    }
    return data
  }

  async set(key, data, ctx) {
    if (data && typeof data === 'object' && handedOut.has(data)) return
    makeLean(data)
    return super.set(key, data, ctx)
  }
}
