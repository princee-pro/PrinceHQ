import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

import { siteUrl } from './src/content/site-url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const workspaceRoot = path.resolve(dirname, '../..')
const isProduction = process.env.NODE_ENV === 'production'
const isDevelopment = process.env.NODE_ENV === 'development'

// The exhibits switch (P2-01 section 3): the P2-02 module when it exists at
// build time, the fallback otherwise. TypeScript cannot express a fallback
// (Next.js's resolver accepts one target per alias), so the alias lives here
// and in vitest.config.mts, and src/server/exhibits-entry.d.ts declares the
// contract for the type checker.
const exhibitsEntry = existsSync(path.join(dirname, 'src/exhibits/index.ts'))
  ? './src/exhibits/index.ts'
  : './src/server/exhibits-fallback.ts'

// Security headers (ADR-0008 R7, security baseline §4). The admin's own
// policy (per-request nonce, enforced) is set in src/proxy.ts.
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-Frame-Options', value: 'DENY' },
  ...(isProduction ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }] : []),
]

// Public pages: statically generated, so no nonces (ADR-0008 R7). Strict:
// no 'unsafe-inline'. Next.js inlines its React Server Components payload, so
// this policy blocks those inline scripts: pages render as server HTML and
// work, but do not hydrate. Per-response script hashes (proposed for P1-04)
// lift that; see the P1-01 report, CSP section.
// Where the page store is the host's own, Next.js's runtime stays in the pages
// (ADR-0023, ADR-0033). It could not start, but it would be downloaded. So
// there only our own folder may be loaded, and a browser asks for nothing else.
const ourScripts = process.env.VERCEL && siteUrl() ? `${siteUrl()}/enhance/` : "'self'"
const publicCsp = [
  "default-src 'self'",
  `script-src ${ourScripts}${isDevelopment ? " 'unsafe-eval'" : ''}`,
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  // https://wa.me: POST /contact/whatsapp answers 303 to wa.me, and
  // Chrome applies form-action to the redirect too (P2-01 section 10).
  "form-action 'self' https://wa.me",
  "frame-ancestors 'none'",
].join('; ')

// Pages that moved: under /projects (ADR-0019), and to names a first-time
// visitor understands (ADR-0020). Old links keep working, with their query.
const MOVED = [
  { source: '/record', destination: '/experience' },
  { source: '/record/:slug', destination: '/experience/:slug' },
  { source: '/archive', destination: '/credentials' },
  { source: '/archive/:slug', destination: '/credentials/:slug' },
  { source: '/correspondence', destination: '/contact' },
  { source: '/ask', destination: '/search' },
  { source: '/work', destination: '/projects' },
  { source: '/collections', destination: '/projects' },
  { source: '/laboratory', destination: '/projects' },
  { source: '/work/:slug', destination: '/projects/:slug' },
].map((entry) => ({ ...entry, permanent: true }))

const nextConfig: NextConfig = {
  redirects: async () => MOVED,
  poweredByHeader: false,
  // Public HTML staleness ceiling (ADR-0008 R3, ADR-0010 D2). Pages revalidate
  // after 60 seconds (their `revalidate`) and expire after 300: an expired page
  // is regenerated before it is served, and the Cache-Control header offers
  // downstream caches at most 300 seconds in total. The cache handler stops
  // Next.js from re-serving the old HTML when a regeneration fails.
  expireTime: 300,
  // A host with a page store of its own does not use it (ADR-0033): there the
  // owner's computer says when something changed, and every page is dropped.
  ...(process.env.VERCEL ? {} : { cacheHandler: path.join(dirname, 'cache-handler.mjs') }),
  // Agent instructions live in the repository's governed AGENTS.md; next dev
  // must not write its own into apps/web. Upgrades go through tasks and ADRs,
  // not interactive upgrade prompts.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // An address that matches no route answers with src/app/global-not-found.tsx.
    globalNotFound: true,
    sri: { algorithm: 'sha256' },
  },
  turbopack: {
    root: workspaceRoot,
    resolveAlias: { '@exhibits-entry': exhibitsEntry },
  },
  outputFileTracingRoot: workspaceRoot,
  // Read by path when a card is drawn (src/server/share-card.tsx).
  outputFileTracingIncludes: { '/share/[...slug]': ['./node_modules/@fontsource/geist-sans/files/geist-sans-latin-{400,600}-normal.woff', './node_modules/@fontsource/newsreader/files/newsreader-latin-400-normal.woff'] },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        // Everything except the admin and the API.
        source: '/((?!admin|api).*)',
        headers: [{ key: 'Content-Security-Policy', value: publicCsp }],
      },
    ]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
