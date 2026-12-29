import 'server-only'

import { CHART_KINDS, chartErrors, type ChartKind, type ChartPoint, parseChart } from '@/content/chart-text'
import { type DiagramGraph, hasSource, parseDiagramGraph } from '@/content/exhibit-rules'
import { historyErrors, type HistoryPart, type HistoryStep, readTurns } from '@/content/history'
import { type Look, readLook } from '@/content/looks'
import { parseTable, type TextTable } from '@/content/table-text'
import type { Project } from '@/payload-types'

import { type PublicRecord, publicRelation, sanitizeRichText } from './eligibility'
import { type PublicMaterial, toMaterial } from './materials'
import { httpUrl, number, type PublicImage, safeHref, text, toImage } from './values'

// Exhibit blocks (P2-01 section 3) as they may leave the public-data module.
// Every block is rebuilt field by field from an allow-list. What breaks a rule
// is dropped, never shown: a metric without a source, a diagram that is not
// well formed, a private or unpublished image, an unsafe link, a block type
// this module does not know.

export type RichTextData = NonNullable<Project['body']>

type BlockBase = { id: string; heading: string | null; look: Look }

export type PublicBlock =
  | (BlockBase & { type: 'narrative'; body: RichTextData | null; dropCap: boolean; pullQuote: string | null })
  | (BlockBase & { type: 'specimen'; specimenId: string | null; rows: { label: string; value: string }[] })
  | (BlockBase & { type: 'diagram'; title: string; description: string | null; basis: 'verified' | 'conceptual' | null; graph: DiagramGraph })
  | (BlockBase & { type: 'pipeline'; stages: { name: string; status: string; description: string | null }[] })
  | (BlockBase & { type: 'principles'; items: { statement: string; rationale: string | null }[] })
  | (BlockBase & {
      type: 'figure'
      image: PublicImage
      caption: string | null
      credit: string | null
      reconstruction: boolean
    })
  | (BlockBase & { type: 'interfaceStudy'; exhibitKey: string; caption: string | null })
  | (BlockBase & {
      type: 'metrics'
      items: { value: number; unit: string | null; label: string; source: string; /** Where a visitor can check it himself. */ sourceUrl: string | null; countedOn: string | null }[]
    })
  | (BlockBase & { type: 'evidence'; items: { label: string; url: string; kind: string }[] })
  | (BlockBase & {
      type: 'timeline'
      /** In date order, without their dates (ADR-0013: the public site shows no such dates). */
      entries: { title: string; description: string | null }[]
    })
  // The rooms (ADR-0021).
  | (BlockBase & { type: 'layers'; items: { name: string; state: string | null; plain: string; technical: string | null; refuses: string | null }[] })
  | (BlockBase & { type: 'decisions'; items: { question: string; choice: string; others: string[]; why: string; price: string | null }[] })
  | (BlockBase & { type: 'table'; caption: string; table: TextTable; note: string | null })
  | (BlockBase & { type: 'standings'; items: { part: string; state: string; note: string | null }[] })
  | (BlockBase & { type: 'turns'; items: { before: string; happened: string; after: string }[] })
  | (BlockBase & { type: 'history'; basis: string; steps: HistoryStep[]; parts: HistoryPart[] })
  | (BlockBase & { type: 'questions'; items: { question: string; answer: string }[] })
  // ADR-0024.
  | (BlockBase & { type: 'material'; material: PublicMaterial })
  // The parts of a research publication (ADR-0051).
  | (BlockBase & { type: 'prose'; body: RichTextData | null })
  | (BlockBase & { type: 'equation'; tex: string; words: string })
  | (BlockBase & { type: 'chart'; chart: PublicChart })
  | (BlockBase & { type: 'code'; language: string | null; code: string; caption: string | null })
  | (BlockBase & { type: 'callout'; title: string | null; text: string })

export type PublicChart = {
  title: string
  caption: string | null
  kind: ChartKind
  log: boolean
  percent: boolean
  xLabel: string
  yLabel: string
  from: number | null
  to: number | null
  mark: { at: number; label: string | null } | null
  points: ChartPoint[]
  source: string
}

const rows = (value: unknown): PublicRecord[] =>
  Array.isArray(value) ? value.filter((row): row is PublicRecord => typeof row === 'object' && row !== null) : []

function toBlock(raw: PublicRecord, index: number): PublicBlock | null {
  const base: BlockBase = { id: `exhibit-${index + 1}`, heading: text(raw.heading), look: readLook(raw.look) }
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
      return graph && title ? {
        ...base,
        type: 'diagram',
        title,
        description: text(raw.description),
        basis: raw.basis === 'verified' || raw.basis === 'conceptual' ? raw.basis : null,
        graph,
      } : null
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
      // A picture that is not public leaves nothing behind: no frame, no caption.
      const image = toImage(raw.image)
      return image ? { ...base, type: 'figure', image, caption: text(raw.caption), credit: text(raw.credit), reconstruction: raw.reconstruction === true } : null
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
        return [{ value, unit: text(row.unit), label, source, sourceUrl: safeHref(row.link) ?? httpUrl(source), countedOn: text(row.countedOn)?.slice(0, 10) ?? null }]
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
    case 'layers': {
      const items = rows(raw.items).flatMap((row) => {
        const name = text(row.name)
        const plain = text(row.plain)
        return name && plain ? [{ name, state: text(row.state), plain, technical: text(row.technical), refuses: text(row.refuses) }] : []
      })
      return items.length > 0 ? { ...base, type: 'layers', items } : null
    }
    case 'decisions': {
      const items = rows(raw.items).flatMap((row) => {
        const question = text(row.question)
        const choice = text(row.choice)
        const why = text(row.why)
        const others = (text(row.others) ?? '').split('\n').map((line) => line.trim()).filter(Boolean)
        return question && choice && why ? [{ question, choice, others, why, price: text(row.price) }] : []
      })
      return items.length > 0 ? { ...base, type: 'decisions', items } : null
    }
    case 'prose':
      return raw.body ? { ...base, type: 'prose', body: sanitizeRichText(raw.body as RichTextData) } : null
    case 'equation': {
      const [tex, words] = [text(raw.tex), text(raw.words)]
      return tex && words ? { ...base, type: 'equation', tex, words } : null
    }
    case 'chart': {
      // A chart without its source would be a drawing: it is left out.
      const points = chartErrors(raw.data, raw.kind) ? null : parseChart(raw.data)
      const [title, xLabel, yLabel, source] = [text(raw.title), text(raw.xLabel), text(raw.yLabel), text(raw.source)]
      if (!points || !title || !xLabel || !yLabel || !source) return null
      const at = number(raw.mark)
      return {
        ...base,
        type: 'chart',
        chart: {
          title,
          caption: text(raw.caption),
          kind: CHART_KINDS.find(({ value }) => value === raw.kind)?.value ?? 'lines',
          log: raw.scale === 'log',
          percent: raw.percent === true,
          xLabel,
          yLabel,
          from: number(raw.from),
          to: number(raw.to),
          mark: at === null ? null : { at, label: text(raw.markLabel) },
          points,
          source,
        },
      }
    }
    case 'code': {
      const code = typeof raw.code === 'string' && raw.code.trim() !== '' ? raw.code.replace(/\s+$/, '') : null
      return code ? { ...base, type: 'code', language: text(raw.language), code, caption: text(raw.caption) } : null
    }
    case 'callout': {
      const words = text(raw.text)
      return words ? { ...base, type: 'callout', title: text(raw.title), text: words } : null
    }
    case 'table': {
      const parsed = parseTable(raw.rows)
      const caption = text(raw.caption)
      return parsed && caption ? { ...base, type: 'table', caption, table: parsed, note: text(raw.note) } : null
    }
    case 'standings': {
      // A part without a state would read as finished: it is left out.
      const items = rows(raw.items).flatMap((row) => {
        const part = text(row.part)
        const state = text(row.state)
        return part && state ? [{ part, state, note: text(row.note) }] : []
      })
      return items.length > 0 ? { ...base, type: 'standings', items } : null
    }
    case 'turns': {
      const items = rows(raw.items).flatMap((row) => {
        const [before, happened, after] = [text(row.before), text(row.happened), text(row.after)]
        return before && happened && after ? [{ before, happened, after }] : []
      })
      return items.length > 0 ? { ...base, type: 'turns', items } : null
    }
    case 'history': {
      const basis = text(raw.basis)
      const steps = rows(raw.steps).flatMap((row) => {
        const [name, was] = [text(row.name), text(row.was)]
        return name && was ? [{ name, was, changed: text(row.changed) }] : []
      })
      // Without what it rests on, or with one step only, it is not a history.
      if (!basis || steps.length < 2 || historyErrors(steps, raw.parts) !== true) return null
      const parts = rows(raw.parts).flatMap((row) => {
        const [name, first] = [text(row.name), number(row.first)]
        return name && first !== null ? [{ name, first, last: number(row.last), turns: readTurns(row.turns, steps.length) }] : []
      })
      return { ...base, type: 'history', basis, steps, parts }
    }
    case 'questions': {
      const items = rows(raw.items).flatMap((row) => {
        const [question, answer] = [text(row.question), text(row.answer)]
        return question && answer ? [{ question, answer }] : []
      })
      return items.length > 0 ? { ...base, type: 'questions', items } : null
    }
    case 'material': {
      const record = publicRelation(raw.material)
      return record ? { ...base, type: 'material', material: toMaterial(record) } : null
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
