import { siteUrl } from './site-url'

// The content security policy of the public pages (ADR-0008 R7). They are
// made ahead of time, so there are no nonces, and it is strict: no
// 'unsafe-inline'. Next.js writes its own data into inline scripts, which
// this policy blocks: pages are server HTML and work, and never hydrate.
//
// Where the page store is the host's own, Next.js's runtime stays in the pages
// (ADR-0023, ADR-0033). It could not start, but it would be downloaded. So
// there only our own folder may be loaded, and a browser asks for nothing else.
// No server imports: next.config.ts and src/proxy.ts share it.

/** `ancestors` is who may show the page in a frame: nobody, or this same address for the owner's preview (ADR-0034). */
export function publicPolicy(ancestors: "'none'" | "'self'"): string {
  const ourScripts = process.env.VERCEL && siteUrl() ? `${siteUrl()}/enhance/` : "'self'"
  return [
    "default-src 'self'",
    `script-src ${ourScripts}${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    // https://wa.me: POST /contact/whatsapp answers 303 to wa.me, and
    // Chrome applies form-action to the redirect too (P2-01 section 10).
    "form-action 'self' https://wa.me",
    `frame-ancestors ${ancestors}`,
  ].join('; ')
}
