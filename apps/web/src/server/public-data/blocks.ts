import 'server-only'

import { type DiagramGraph, hasSource, parseDiagramGraph } from '@/content/exhibit-rules'
import type { Project } from '@/payload-types'

import { type PublicRecord, publicRelation, sanitizeRichText } from './eligibility'
import { httpUrl, number, type PublicMedia, safeHref, text, toMedia } from './values'

// Exhibit blocks (P2-01 section 3) as they may leave the public-data module.
// Every block is rebuilt field by field from an allow-list. What breaks a rule
// is dropped, never shown: a metric without a source, a diagram that is not
// well formed, a private or unpublished image, an unsafe link, a block type
// this module does not know.

export type RichTextData = NonNullable<Project['body']>

type BlockBase = { id: string; heading: string | null }

export type PublicBlock =
  | (BlockBase & { type: 'narrative'; body: RichTextData | null; dropCap: boolean; pullQuote: string | null })
  | (BlockBase & { type: 'specimen'; specimenId: string | null; rows: { label: string; value: string }[] })
  | (BlockBase & { type: 'diagram'; title: string; description: string | null; graph: DiagramGraph })
  | (BlockBase & { type: 'pipeline'; stages: { name: string; status: string; description: string | null }[] })
  | (BlockBase & { type: 'principles'; items: { statement: string; rationale: string | null }[] })
  | (BlockBase & {
      type: 'figure'
      image: PublicMedia | null
      caption: string | null
      credit: string | null
      reconstruction: boolean
    })
  | (BlockBase & { type: 'interfaceStudy'; exhibitKey: string; caption: string | null })
  | (BlockBase & {
      type: 'metrics'
      items: { value: number; unit: string | null; label: string; source: string; sourceUrl: string | null }[]
    })
  | (BlockBase & { type: 'evidence'; items: { label: string; url: string; kind: string }[] })
  | (BlockBase & { type: 'lineage'; stages: { label: string | null; name: string; superseded: boolean }[] })
  | (BlockBase & {
      type: 'timeline'
      /** In date order, without their dates (ADR-0013: the public site shows no such dates). */
      entries: { title: string; description: string | null }[]
    })

const rows = (value: unknown): PublicRecord[] =>
  Array.isArray(value) ? value.filter((row): row is PublicRecord => typeof row === 'object' && row !== null) : []

function toBlock(raw: PublicRecord, index: number): PublicBlock | null {
  const base: BlockBase = { id: `exhibit-${index + 1}`, heading: text(raw.heading) }
  switch (raw.blockType) {
    case 'narrative':
      return {
        ...base,
        type: 'narrative',
        body: sanitizeRichText(raw.body as RichTextData),
        dropCap: raw.dropCap === true,
        pullQuote: text(raw.pullQuote),
      }
    case 'specimen':
      return {
        ...base,
        type: 'specimen',
        specimenId: text(raw.specimenId),
        rows: rows(raw.rows).flatMap((row) => {
          const label = text(row.label)
          const value = text(row.value)
          return label && value ? [{ label, value }] : []
        }),
      }
    case 'diagram': {
      const graph = parseDiagramGraph(raw.graph)
      const title = text(raw.title)
      return graph && title ? { ...base, type: 'diagram', title, description: text(raw.description), graph } : null
    }
    case 'pipeline': {
      const stages = rows(raw.stages).flatMap((row) => {
        const name = text(row.name)
        return name ? [{ name, status: text(row.status) ?? 'planned', description: text(row.description) }] : []
      })
      return stages.length > 0 ? { ...base, type: 'pipeline', stages } : null
    }
    case 'principles': {
      const items = rows(raw.items).flatMap((row) => {
        const statement = text(row.statement)
        return statement ? [{ statement, rationale: text(row.rationale) }] : []
      })
      return items.length > 0 ? { ...base, type: 'principles', items } : null
    }
    case 'figure': {
      const image = publicRelation(raw.image, 'unversioned')
      return {
        ...base,
        type: 'figure',
        image: image ? toMedia(image) : null,
        caption: text(raw.caption),
        credit: text(raw.credit),
        reconstruction: raw.reconstruction === true,
      }
    }
    case 'interfaceStudy': {
      const exhibitKey = text(raw.exhibitKey)
      return exhibitKey && /^[a-z0-9-]+$/.test(exhibitKey)
        ? { ...base, type: 'interfaceStudy', exhibitKey, caption: text(raw.caption) }
        : null
    }
    case 'metrics': {
      // No invented numbers: an entry without a source is rejected.
      const items = rows(raw.items).flatMap((row) => {
        const value = number(row.value)
        const label = text(row.label)
        if (value === null || !label || !hasSource(row.source)) return []
        const source = String(row.source).trim()
        return [{ value, unit: text(row.unit), label, source, sourceUrl: httpUrl(source) }]
      })
      return items.length > 0 ? { ...base, type: 'metrics', items } : null
    }
    case 'evidence': {
      const items = rows(raw.items).flatMap((row) => {
        const label = text(row.label)
        const url = safeHref(row.url)
        return label && url ? [{ label, url, kind: text(row.kind) ?? 'document' }] : []
      })
      return items.length > 0 ? { ...base, type: 'evidence', items } : null
    }
    case 'lineage': {
      const stages = rows(raw.stages).flatMap((row) => {
        const name = text(row.name)
        return name ? [{ label: text(row.label), name, superseded: row.superseded === true }] : []
      })
      return stages.length > 0 ? { ...base, type: 'lineage', stages } : null
    }
    case 'timeline': {
      // ADR-0013: the dates only order the entries; they never leave this module.
      const entries = rows(raw.entries)
        .flatMap((row) => {
          const date = text(row.date)
          const title = text(row.title)
          return date && title ? [{ date, title, description: text(row.description) }] : []
        })
        .sort((a, b) => a.date.localeCompare(b.date))
        .map(({ title, description }) => ({ title, description }))
      return entries.length > 0 ? { ...base, type: 'timeline', entries } : null
    }
    default:
      return null
  }
}

export function toPublicBlocks(value: unknown): PublicBlock[] {
  return rows(value).flatMap((raw, index) => {
    const block = toBlock(raw, index)
    return block ? [block] : []
  })
}
