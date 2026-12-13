import 'server-only'

// Final eligibility checks of the public-data module (ADR-0008 R2, R9).
// A returned document must be published AND public, or the call fails closed.
// A populated relationship that is not eligible is dropped, never thrown,
// and an unpopulated relationship (a bare ID) is dropped too: the public side
// never learns that a private record exists.

export type Eligibility =
  /** Content collections with drafts and visibility. */
  | 'versioned'
  /** Media: visibility only (no drafts). */
  | 'unversioned'
  /** Globals (Profile, SiteSettings): drafts only. */
  | 'global'

export type PublicRecord = Record<string, unknown>

export class PublicDataViolation extends Error {
  constructor(kind: string) {
    super(`public-data: a non-public ${kind} reached the public boundary`)
    this.name = 'PublicDataViolation'
  }
}

export function isEligible(value: unknown, eligibility: Eligibility): value is PublicRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const record = value as PublicRecord
  switch (eligibility) {
    case 'versioned':
      return record._status === 'published' && record.visibility === 'public'
    case 'unversioned':
      return record.visibility === 'public'
    case 'global':
      return record._status === 'published'
  }
}

export function assertPublic(value: unknown, kind: string, eligibility: Eligibility = 'versioned'): PublicRecord {
  if (!isEligible(value, eligibility)) throw new PublicDataViolation(kind)
  return value
}

export function publicRelation(value: unknown, eligibility: Eligibility = 'versioned'): PublicRecord | null {
  return isEligible(value, eligibility) ? value : null
}

export function publicRelations(values: unknown, eligibility: Eligibility = 'versioned'): PublicRecord[] {
  if (!Array.isArray(values)) return []
  return values.filter((value): value is PublicRecord => isEligible(value, eligibility))
}

// Rich text may embed references to other records. The P1-01 editor does not
// offer upload, relationship or block nodes, and offers no internal links, but
// stored JSON is re-checked anyway: such nodes are removed, and internal links
// are unwrapped to their text.
const DROPPED_NODE_TYPES = new Set(['upload', 'relationship', 'block', 'inlineBlock'])

type LexicalNode = { type?: unknown; children?: unknown; fields?: { linkType?: unknown } } & PublicRecord

function sanitizeNodes(nodes: unknown): unknown[] {
  if (!Array.isArray(nodes)) return []
  const result: unknown[] = []
  for (const node of nodes as LexicalNode[]) {
    if (typeof node !== 'object' || node === null) continue
    if (typeof node.type === 'string' && DROPPED_NODE_TYPES.has(node.type)) continue
    const isLink = node.type === 'link' || node.type === 'autolink'
    if (isLink && node.fields?.linkType !== 'custom') {
      result.push(...sanitizeNodes(node.children))
      continue
    }
    result.push(node.children === undefined ? { ...node } : { ...node, children: sanitizeNodes(node.children) })
  }
  return result
}

export function sanitizeRichText<T>(value: T): T | null {
  if (typeof value !== 'object' || value === null) return null
  const root = (value as { root?: LexicalNode }).root
  if (typeof root !== 'object' || root === null) return null
  return { ...value, root: { ...root, children: sanitizeNodes(root.children) } } as T
}
