import 'server-only'

import type { Room } from '@/payload-types'

import { type PublicBlock, toPublicBlocks } from './blocks'
import { assertPublic, type PublicRecord, publicRelation } from './eligibility'
import { MATERIAL_SELECT } from './materials'
import { ANONYMOUS, DEPTH, ELIGIBILITY_FIELDS, LIST_LIMIT, MEDIA_SELECT, payloadClient, PROJECT_REF_SELECT, RECORD_ORDER, SLUG_PATTERN, text, yearOf } from './values'

// The pages of the project rooms (ADR-0021). A page is public when it is
// published and public itself AND its project is: a room can never outlive or
// reveal its project.

export type PublicRoomCard = {
  /** The slug of its project. */
  project: string
  projectTitle: string
  slug: string
  title: string
  /** The name in the tabs. */
  label: string
  lede: string | null
  state: NonNullable<Room['state']> | null
  drawing: NonNullable<Room['drawing']>
  searchTerms: string | null
}
export type PublicRoom = PublicRoomCard & { blocks: PublicBlock[]; textYear: number }

const CARD_SELECT = {
  title: true,
  slug: true,
  project: true,
  navLabel: true,
  lede: true,
  state: true,
  drawing: true,
  searchTerms: true,
  ...ELIGIBILITY_FIELDS,
} as const

function toCard(record: PublicRecord): PublicRoomCard | null {
  const project = publicRelation(record.project)
  if (!project) return null
  const title = String(record.title)
  return {
    project: String(project.slug),
    projectTitle: String(project.title),
    slug: String(record.slug),
    title,
    label: text(record.navLabel) ?? title,
    lede: text(record.lede),
    state: (record.state as Room['state']) ?? null,
    drawing: (record.drawing as Room['drawing']) ?? 'project',
    searchTerms: text(record.searchTerms),
  }
}

/** Every public room page with its blocks, in the owner's order within each project. */
export async function listRoomsInFull(): Promise<PublicRoom[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'rooms',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: [RECORD_ORDER, 'title'],
    select: { ...CARD_SELECT, blocks: true, updatedAt: true },
    populate: { projects: PROJECT_REF_SELECT, media: MEDIA_SELECT, materials: MATERIAL_SELECT },
  })
  return result.docs.flatMap((doc) => {
    const record = assertPublic(doc, 'room')
    const card = toCard(record)
    return card ? [{ ...card, blocks: toPublicBlocks(record.blocks), textYear: yearOf(record.updatedAt) }] : []
  })
}

/** The same pages without their blocks, for navigation. */
export async function listRooms(project?: string): Promise<PublicRoomCard[]> {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'rooms',
    ...ANONYMOUS,
    depth: DEPTH,
    limit: LIST_LIMIT,
    pagination: false,
    sort: [RECORD_ORDER, 'title'],
    ...(project ? { where: { 'project.slug': { equals: project } } } : {}),
    select: CARD_SELECT,
    populate: { projects: PROJECT_REF_SELECT },
  })
  return result.docs.flatMap((doc) => toCard(assertPublic(doc, 'room')) ?? [])
}

export async function getRoom(project: string, slug: string): Promise<PublicRoom | null> {
  if (!SLUG_PATTERN.test(project) || !SLUG_PATTERN.test(slug)) return null
  return (await listRoomsInFull()).find((room) => room.project === project && room.slug === slug) ?? null
}
