import 'server-only'

import { type OwnPlace, ownPath } from '@/content/own-pages'
import type { Page } from '@/payload-types'

import { type PublicBlock, toPublicBlocks } from './blocks'
import { assertPublic, type PublicRecord, publicRelation } from './eligibility'
import { MATERIAL_SELECT } from './materials'
import { remembered } from './remembered'
import { ANONYMOUS, DEPTH, ELIGIBILITY_FIELDS, LIST_LIMIT, MEDIA_SELECT, payloadClient, PROJECT_REF_SELECT, RECORD_ORDER, text, yearOf } from './values'

// The pages the owner makes himself (ADR-0035). A page below another is public
// while both are: taking a page back takes back what stands below it.

export type OwnPageCard = {
  slug: string
  title: string
  /** The name in the menu. */
  label: string
  lede: string | null
  href: string
  /** The page it stands below. */
  parent: { title: string; slug: string; href: string } | null
  place: OwnPlace
  drawing: string
  /** The day of the last change, when he wants it shown. */
  updated: string | null
  textYear: number
  searchTerms: string | null
}
export type OwnPage = OwnPageCard & { blocks: PublicBlock[] }

const PARENT_SELECT = { title: true, slug: true, ...ELIGIBILITY_FIELDS } as const
const CARD_SELECT = { title: true, slug: true, navLabel: true, lede: true, parent: true, place: true, drawing: true, showUpdated: true, searchTerms: true, updatedAt: true, ...ELIGIBILITY_FIELDS } as const

function toCard(record: PublicRecord): OwnPageCard | null {
  const above = publicRelation(record.parent)
  if (record.parent && !above) return null
  const slug = String(record.slug)
  const title = String(record.title)
  const parent = above ? { title: String(above.title), slug: String(above.slug), href: ownPath(String(above.slug)) } : null
  return {
    slug,
    title,
    label: text(record.navLabel) ?? title,
    lede: text(record.lede),
    href: ownPath(slug, parent?.slug),
    parent,
    place: parent ? 'nowhere' : ((record.place as Page['place']) ?? 'nowhere'),
    drawing: text(record.drawing) ?? 'none',
    updated: record.showUpdated === true ? text(record.updatedAt) : null,
    textYear: yearOf(record.updatedAt),
    searchTerms: text(record.searchTerms),
  }
}

/** Without their parts, for the menu, the footer and the pages themselves. */
export const listOwnPages = (): Promise<OwnPageCard[]> =>
  remembered('own-pages', async () => {
    const payload = await payloadClient()
    const { docs } = await payload.find({
      collection: 'pages',
      ...ANONYMOUS,
      depth: DEPTH,
      limit: LIST_LIMIT,
      pagination: false,
      sort: [RECORD_ORDER, 'title'],
      select: CARD_SELECT,
      populate: { pages: PARENT_SELECT },
    })
    return docs.flatMap((doc) => toCard(assertPublic(doc, 'page')) ?? [])
  })

export const listOwnPagesInFull = (): Promise<OwnPage[]> =>
  remembered('own-pages-in-full', async () => {
    const payload = await payloadClient()
    const { docs } = await payload.find({
      collection: 'pages',
      ...ANONYMOUS,
      depth: DEPTH,
      limit: LIST_LIMIT,
      pagination: false,
      sort: [RECORD_ORDER, 'title'],
      select: { ...CARD_SELECT, blocks: true },
      populate: { pages: PARENT_SELECT, projects: PROJECT_REF_SELECT, media: MEDIA_SELECT, materials: MATERIAL_SELECT },
    })
    return docs.flatMap((doc) => {
      const record = assertPublic(doc, 'page')
      const card = toCard(record)
      return card ? [{ ...card, blocks: toPublicBlocks(record.blocks) }] : []
    })
  })
