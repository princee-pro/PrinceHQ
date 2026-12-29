import 'server-only'

// The only path from the database to anything public (ADR-0008 R2).
// Every call: anonymous (overrideAccess: false and no user), published
// versions only, an explicit allow-list of fields, relationship depth 1, and a
// final eligibility check on every document and every populated relationship.
//
// P2-01 split the module by wing; this file is its single entry point.

export type { PublicBlock, PublicChart, RichTextData } from './blocks'
export * from './capabilities'
export * from './credentials'
export * from './globals'
export * from './journey'
export * from './learning'
export { getCvMaterial, type PublicDownload, type PublicMaterial, readPublicDownload } from './materials'
export { listExhibits, type PublicExhibit } from './exhibits'
export * from './menu'
export * from './numbers'
export { readPublicMediaFile } from './media'
export { getPreviewSummary, type PreviewSummary } from '../preview'
export * from './projects'
export * from './publications'
export * from './record'
export * from './own-pages'
export * from './skill-tours'
export * from './tours'
export * from './rooms'
export * from './search'
export * from './search-index'
export type { PublicImage, PublicImageSource, PublicMedia, PublicOrganization, PublicRef, PublicSkill } from './values'
export * from './writing'
export { listWords } from './words'
