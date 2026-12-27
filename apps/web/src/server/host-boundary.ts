// Admin and API host boundary (ADR-0008 R4).
//
// On a host that is not an admin host, every path that starts with /admin or
// /api answers 404, except the exact paths in PUBLIC_API_ALLOWLIST (empty for
// now). Pure functions with no Next.js imports, so they are unit-tested
// directly; src/proxy.ts applies them to every request.

export const DEFAULT_ADMIN_HOSTS = 'localhost:3000,127.0.0.1:3000'

export type BoundaryConfig = {
  adminHosts: ReadonlySet<string>
  publicApiAllowlist: ReadonlySet<string>
}

export function parseList(value: string | undefined): Set<string> {
  return new Set(
    (value ?? '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter((item) => item !== ''),
  )
}

export function readBoundaryConfig(env: Record<string, string | undefined> = process.env): BoundaryConfig {
  const adminHosts = env.ADMIN_HOSTS?.trim() ? env.ADMIN_HOSTS : DEFAULT_ADMIN_HOSTS
  return {
    adminHosts: parseList(adminHosts),
    publicApiAllowlist: parseList(env.PUBLIC_API_ALLOWLIST),
  }
}

// Decodes once (as the router does) and collapses repeated slashes, so that
// "/%61dmin" or "//admin" cannot slip past the prefix check. A path that
// cannot be decoded is treated as privileged (fail closed).
export function normalizePath(pathname: string): string | null {
  let decoded: string
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    return null
  }
  return decoded.replace(/\\/g, '/').replace(/\/{2,}/g, '/').toLowerCase()
}

export function isPrivilegedPath(pathname: string): boolean {
  const path = normalizePath(pathname)
  if (path === null) return true
  return path.startsWith('/admin') || path.startsWith('/api')
}

/** Public addresses that are not pages. A preview never reaches them (ADR-0022). */
export const PUBLIC_ROUTES = ['/media', '/drawings', '/search-index.json', '/contact/email', '/contact/whatsapp', '/downloads', '/share', '/robots.txt', '/sitemap.xml', '/feed.xml', '/refresh'] as const

/** Next.js's draft cookies. Without them a request can only ever get the published page. */
export const DRAFT_COOKIES = ['__prerender_bypass', '__next_preview_data'] as const

/** Whether a request may be a preview: a page, on an admin host. The session is checked later. */
export function mayPreview(host: string | null | undefined, method: string, pathname: string, config: BoundaryConfig): boolean {
  if (!config.adminHosts.has((host ?? '').trim().toLowerCase())) return false
  const path = normalizePath(pathname)
  if (path === null || (method !== 'GET' && method !== 'HEAD')) return false
  return !PUBLIC_ROUTES.some((route) => path === route || path.startsWith(`${route}/`))
}

/**
 * Whether a page may stand in a frame (ADR-0034): the owner's preview, on an
 * admin host, asked for by a page of the same address, which is the form
 * beside it. Everything else refuses every frame, as before.
 */
export function mayBeFramed(headers: Headers, method: string, pathname: string, config: BoundaryConfig): boolean {
  const cookies = headers.get('cookie') ?? ''
  return (
    !isPrivilegedPath(pathname) &&
    mayPreview(headers.get('host'), method, pathname, config) &&
    DRAFT_COOKIES.some((name) => cookies.includes(`${name}=`)) &&
    headers.get('sec-fetch-dest') === 'iframe' &&
    headers.get('sec-fetch-site') === 'same-origin'
  )
}

/** The cookie header without the draft cookies, or null when it had none. */
export function withoutDraftCookies(cookie: string | null): string | null {
  if (!cookie) return null
  const kept = cookie.split(';').filter((item) => !DRAFT_COOKIES.some((name) => item.trim().startsWith(`${name}=`)))
  return kept.length === cookie.split(';').length ? null : kept.join(';').trim()
}

export function shouldBlock(host: string | null | undefined, pathname: string, config: BoundaryConfig): boolean {
  if (!isPrivilegedPath(pathname)) return false
  const normalizedHost = (host ?? '').trim().toLowerCase()
  if (normalizedHost !== '' && config.adminHosts.has(normalizedHost)) return false
  const path = normalizePath(pathname)
  if (path !== null && config.publicApiAllowlist.has(path)) return false
  return true
}
