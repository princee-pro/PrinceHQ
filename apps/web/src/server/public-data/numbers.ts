import 'server-only'

import type { Claim, Count } from '@/components/numbers/NumberRows'
import { pagesOf } from '@/content/share'

import type { PublicBlock } from './blocks'
import { listExhibits } from './exhibits'
import { findPublishedGlobal } from './global-read'
import { getLearning, hasEvidence } from './learning'
import { listOwnPagesInFull } from './own-pages'
import { listHomeProjects, listProjectsInFull } from './projects'
import { listRoomsInFull } from './rooms'
import { listSearchIndex } from './search-index'
import { text } from './values'
import { listDecisionRecords, listNotesInFull } from './writing'

// Every number of the site with what it rests on (ADR-0047). The claims are
// the ones the pages make; the counts are made from the public records at the
// moment of reading, so nobody can forget to change them.

export type NumberGroup = { title: string; href: string; claims: Claim[]; places: { title: string; href: string }[] }

const claimsOf = (blocks: readonly PublicBlock[], page: { title: string; href: string }) =>
  blocks.flatMap((block) => (block.type === 'metrics' ? block.items.map((claim) => ({ claim, place: { title: page.title, href: `${page.href}#${block.id}` } })) : []))

export async function listNumbers(): Promise<NumberGroup[]> {
  const [projects, rooms, own, notes] = await Promise.all([listProjectsInFull(), listRoomsInFull(), listOwnPagesInFull(), listNotesInFull()])
  const group = (title: string, href: string, found: ReturnType<typeof claimsOf>): NumberGroup => ({ title, href, claims: found.map(({ claim }) => claim), places: found.map(({ place }) => place) })
  return [
    ...projects.map((project) => {
      const home = `/projects/${project.slug}`
      return group(project.title, home, [...claimsOf(project.blocks, { title: 'Its first page', href: home }), ...rooms.filter((room) => room.project === project.slug).flatMap((room) => claimsOf(room.blocks, { title: room.title, href: `${home}/${room.slug}` }))])
    }),
    ...own.map((page) => group(page.title, page.href, claimsOf(page.blocks, page))),
    ...notes.map((note) => group(note.title, `/writing/${note.slug}`, claimsOf(note.blocks, { title: note.title, href: `/writing/${note.slug}` }))),
  ].filter(({ claims }) => claims.length > 0)
}

export async function countNumbers(): Promise<Count[]> {
  const [learning, projects, exhibits, index, decisions] = await Promise.all([getLearning(), listHomeProjects(), listExhibits(), listSearchIndex(), listDecisionRecords()])
  const certificates = [...learning.programmes.flatMap((programme) => [programme, ...programme.courses]), ...learning.standalone]
  const [checkable, shown] = [certificates.filter(({ verificationUrl }) => verificationUrl).length, learning.skills.filter(hasEvidence).length]
  // An initiative is a plan to offer something, and a design study is a design: neither exists as a system.
  const [designs, built] = [projects.filter(({ nature }) => nature === 'design-study').length, projects.filter(({ nature }) => nature !== 'design-study' && nature !== 'initiative').length]
  const counts: Count[] = [
    { value: checkable, of: 'certificates you can check at the issuer', how: `Of ${certificates.length} on my record. The others say that there is nothing to check yet.`, href: '/credentials#library', see: 'Count them in the library' },
    { value: shown, of: 'skills with something behind them', how: `Of ${learning.skills.length}. Each has a course, a role or a project that lists it.`, href: '/skills', see: 'See what stands behind each' },
    { value: built, of: 'projects that exist', how: designs > 0 ? `Beside them ${designs} designs that are not built, and say so.` : 'Counted from the library of projects.', href: '/projects', see: 'Open the library' },
    { value: exhibits.length, of: 'things you can try yourself', how: 'Exhibits that a visitor can work by hand. The data in them are invented, and marked.', href: '/exhibits', see: 'Try them' },
    { value: decisions.length, of: 'decisions about this site, written down', how: 'Each with what it costs.', href: '/colophon', see: 'Read them' },
    { value: pagesOf(index).length + 1, of: 'pages you can open', how: 'The homepage, and every address the search knows.', href: '/search', see: 'Look for one' },
  ]
  return counts.filter(({ value }) => value > 0)
}

/** Numbers he does not give, and why: his own list under Page texts. */
export async function listAbsentNumbers(): Promise<{ what: string; why: string }[]> {
  const doc = await findPublishedGlobal('wings', { uncounted: true })
  const rows = Array.isArray(doc?.uncounted) ? (doc.uncounted as Record<string, unknown>[]) : []
  return rows.flatMap((row) => {
    const [what, why] = [text(row.what), text(row.why)]
    return what && why ? [{ what, why }] : []
  })
}
