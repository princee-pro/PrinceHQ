/** The site's own address, once it has one (SITE_URL). Null until then: no page names an address we do not have. */
export function siteUrl(env: Record<string, string | undefined> = process.env): string | null {
  try {
    const url = new URL(env.SITE_URL ?? '')
    return url.protocol === 'https:' ? url.origin : null
  } catch {
    return null
  }
}
