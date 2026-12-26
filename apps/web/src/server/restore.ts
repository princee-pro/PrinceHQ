import 'server-only'

import type { GlobalSlug, Payload } from 'payload'

// An earlier version always comes back as a draft (ADR-0030). Payload's button
// published it at once, although the Control Room promised otherwise. For a
// page of the site it was worse: bringing back an old draft put that draft in
// the place of the published page, and the page was empty for every visitor.
// So the request passes here first.

const VERSION = /^\/api\/(globals\/)?([a-z-]+)\/versions\/([A-Za-z0-9-]+)\/?$/

export type Restore = { global: boolean; slug: string; version: string }

export function restoreOf(pathname: string): Restore | null {
  const [, global, slug, version] = VERSION.exec(pathname) ?? []
  return slug && version && slug !== 'globals' ? { global: Boolean(global), slug, version } : null
}

/** The same request, asking for a draft whatever the button asked for. */
export function askingForADraft(request: Request): Request {
  const url = new URL(request.url)
  url.searchParams.set('draft', 'true')
  return new Request(url, { method: request.method, headers: request.headers })
}

/** Saves what an earlier version of a page said as its newest draft. The published page is not touched. */
export async function restoreGlobalAsDraft(payload: Payload, headers: Headers, { slug, version }: Restore): Promise<Response> {
  const { user } = await payload.auth({ headers })
  if (!user) return Response.json({ errors: [{ message: 'You are not logged in.' }] }, { status: 403 })
  if (!payload.config.globals.some((global) => global.slug === slug)) return Response.json({ errors: [{ message: 'Not Found' }] }, { status: 404 })
  const known = slug as GlobalSlug
  const found = await payload.findGlobalVersionByID({ slug: known, id: version, depth: 0, user, overrideAccess: false, disableErrors: true })
  if (!found?.version) return Response.json({ errors: [{ message: 'Not Found' }] }, { status: 404 })
  const said = Object.fromEntries(Object.entries(found.version).filter(([key]) => !['id', 'globalType', 'createdAt', 'updatedAt', '_status'].includes(key)))
  const doc = await payload.updateGlobal({ slug: known, data: { ...said, _status: 'draft' } as never, draft: true, depth: 0, user, overrideAccess: false })
  return Response.json({ message: 'It is back as a draft.', doc })
}
