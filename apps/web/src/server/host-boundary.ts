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

export function shouldBlock(host: string | null | undefined, pathname: string, config: BoundaryConfig): boolean {
  if (!isPrivilegedPath(pathname)) return false
  const normalizedHost = (host ?? '').trim().toLowerCase()
  if (normalizedHost !== '' && config.adminHosts.has(normalizedHost)) return false
  const path = normalizePath(pathname)
  if (path !== null && config.publicApiAllowlist.has(path)) return false
  return true
}
