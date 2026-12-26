import type { Access, FieldAccess, Where } from 'payload'

// Access rules enforced in Payload's data layer (security baseline §3).
// Anonymous requests never get more than the published-and-public projection,
// and over HTTP they get nothing (ADR-0030): the site's own pages read through
// the local API, and nobody else has a reason to ask Payload directly.

export const isLoggedIn: Access = ({ req }) => Boolean(req.user)

export const fieldIsLoggedIn: FieldAccess = ({ req }) => Boolean(req.user)

/**
 * A field a visitor may read only while the switch beside it is on. Off, and
 * asked for without its switch, it is kept: what a page leaves out is not
 * private by that alone (ADR-0026).
 */
export const whileOn = (name: string): { read: FieldAccess } => ({ read: ({ req, doc }) => Boolean(req.user) || (doc as Record<string, unknown> | undefined)?.[name] === true })

/** What a visitor's page may read, asked from inside the server. The same question over REST or GraphQL is refused. */
const forPages = (rule: Where): Access => ({ req }) => (req.user ? true : req.payloadAPI === 'local' ? rule : false)

export const PUBLISHED_AND_PUBLIC: Where = {
  and: [{ _status: { equals: 'published' } }, { visibility: { equals: 'public' } }],
}

/** Content collections: a logged-in user reads everything; anonymous reads only published and public records. */
export const readPublishedAndPublic: Access = forPages(PUBLISHED_AND_PUBLIC)

/** Media has no drafts: anonymous reads only public files. */
export const readPublicMedia: Access = forPages({ visibility: { equals: 'public' } })

/** Globals have drafts but no visibility: anonymous reads only the published version. */
export const readPublishedGlobal: Access = forPages({ _status: { equals: 'published' } })

export const contentAccess = {
  read: readPublishedAndPublic,
  readVersions: isLoggedIn,
  create: isLoggedIn,
  update: isLoggedIn,
  delete: isLoggedIn,
}
