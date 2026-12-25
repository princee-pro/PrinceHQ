import type { Access, FieldAccess, Where } from 'payload'

// Access rules enforced in Payload's data layer (security baseline §3).
// Anonymous requests never get more than the published-and-public projection.

export const isLoggedIn: Access = ({ req }) => Boolean(req.user)

export const fieldIsLoggedIn: FieldAccess = ({ req }) => Boolean(req.user)

/**
 * A field a visitor may read only while the switch beside it is on. Off, and
 * asked for without its switch, it is kept: what a page leaves out is not
 * private by that alone (ADR-0026).
 */
export const whileOn = (name: string): { read: FieldAccess } => ({ read: ({ req, doc }) => Boolean(req.user) || (doc as Record<string, unknown> | undefined)?.[name] === true })

export const PUBLISHED_AND_PUBLIC: Where = {
  and: [{ _status: { equals: 'published' } }, { visibility: { equals: 'public' } }],
}

/** Content collections: a logged-in user reads everything; anonymous reads only published and public records. */
export const readPublishedAndPublic: Access = ({ req }) => (req.user ? true : PUBLISHED_AND_PUBLIC)

/** Media has no drafts: anonymous reads only public files. */
export const readPublicMedia: Access = ({ req }) => (req.user ? true : { visibility: { equals: 'public' } })

/** Globals have drafts but no visibility: anonymous reads only the published version. */
export const readPublishedGlobal: Access = ({ req }) => (req.user ? true : { _status: { equals: 'published' } })

export const contentAccess = {
  read: readPublishedAndPublic,
  readVersions: isLoggedIn,
  create: isLoggedIn,
  update: isLoggedIn,
  delete: isLoggedIn,
}
