import 'server-only'

import type { DecisionRecord, Note } from '@/payload-types'

import { type PublicBlock, type RichTextData, toPublicBlocks } from './blocks'
import { assertPublic, type PublicRecord, sanitizeRichText } from './eligibility'
import { ANONYMOUS, DEPTH, ELIGIBILITY_FIELDS, LIST_LIMIT, MEDIA_SELECT, payloadClient, SLUG_PATTERN, text } from './values'

export type PublicNoteCard = {
  slug: string
  title: string
  kind: Note['kind']
  summary: string | null
  publishedOn: string | null
  tags: string[]
  searchTerms: string | null
}
export type PublicNote = PublicNoteCard & { body: RichTextData | null; blocks: PublicBlock[] }

export type PublicDecisionRecord = {
  number: number
  slug: string
  title: string
  decisionStatus: DecisionRecord['decisionStatus']
  summary: string | null
  body: RichTextData | null
}

const NOTE_CARD_SELECT = {
  title: true,
  slug: true,
  kind: true,
  summary: true,
  publishedOn: true,
  tags: true,
  searchTerms: true,
  ...ELIGIBILITY_FIELDS,
} as const
const NOTE_SELECT = { ...NOTE_CARD_SELECT, body: true, blocks: true } as const

function toNoteCard(record: PublicRecord): PublicNoteCard {
  return {
    slug: String(record.slug),
    title: String(record.title),
    kind: record.kind as Note['kind'],
    summary: text(record.summary),
    publishedOn: text(record.publishedOn),
    searchTerms: text(record.searchTerms),
    tags: Array.isArray(record.tags) ? record.tags.flatMap((tag) => (text(tag) ? [String(tag)] : [])) : [],
  }
}

function toNote(record: PublicRecord): PublicNote {
  return {
    ...toNoteCard(record),
    body: sanitizeRichText(record.body as RichTextData),
    blocks: toPublicBlocks(record.blocks),
  }
}

export async function listNotes(): Promise<PublicNoteCard[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'notes',
    ...ANONYMOUS,
    depth: 0,
    limit: LIST_LIMIT,
    pagination: false,
    sort: '-publishedOn',
    select: NOTE_CARD_SELECT,
  })
  return result.docs.map((doc) => toNoteCard(assertPublic(doc, 'note')))
}

/** Every published, public note in full: for search. */
export async function listNotesInFull(): Promise<PublicNote[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'notes',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: '-publishedOn',
    select: NOTE_SELECT,
    populate: { media: MEDIA_SELECT },
  })
  return result.docs.map((doc) => toNote(assertPublic(doc, 'note')))
}

export async function getNoteBySlug(slug: string): Promise<PublicNote | null> {
  if (!SLUG_PATTERN.test(slug)) return null
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'notes',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: 1,
    pagination: false,
    where: { slug: { equals: slug } },
    select: NOTE_SELECT,
    populate: { media: MEDIA_SELECT },
  })
  const doc = result.docs[0]
  return doc ? toNote(assertPublic(doc, 'note')) : null
}

export async function listDecisionRecords(): Promise<PublicDecisionRecord[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'decision-records',
    ...ANONYMOUS,
    depth: 0,
    limit: LIST_LIMIT,
    pagination: false,
    sort: 'number',
    select: { number: true, slug: true, title: true, decisionStatus: true, summary: true, body: true, ...ELIGIBILITY_FIELDS },
  })
  return result.docs.map((doc) => {
    const record = assertPublic(doc, 'decision record')
    return {
      number: Number(record.number),
      slug: String(record.slug),
      title: String(record.title),
      decisionStatus: record.decisionStatus as DecisionRecord['decisionStatus'],
      summary: text(record.summary),
      body: sanitizeRichText(record.body as RichTextData),
    }
  })
}
