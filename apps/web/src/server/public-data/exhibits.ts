import 'server-only'

import { EXHIBIT_CARDS, type ExhibitTheme } from '@/content/exhibit-cards'
import type { ExhibitName } from '@/content/exhibit-names'

import type { PublicBlock } from './blocks'
import { listProjectsInFull } from './projects'
import { listRoomsInFull } from './rooms'

export type PublicExhibit = { key: ExhibitName; title: string; lesson: string; theme: ExhibitTheme; project: { slug: string; title: string }; href: string }

/** Every exhibit a visitor can work, where it stands on a public page. Each one once, in the order of the projects. */
export async function listExhibits(): Promise<PublicExhibit[]> {
  const [projects, rooms] = await Promise.all([listProjectsInFull(), listRoomsInFull()])
  const seen = new Set<string>()
  return projects.flatMap((project) => {
    const home = `/projects/${project.slug}`
    const places: { href: string; blocks: PublicBlock[] }[] = [{ href: home, blocks: project.blocks }, ...rooms.filter((room) => room.project === project.slug).map((room) => ({ href: `${home}/${room.slug}`, blocks: room.blocks }))]
    return places.flatMap(({ href, blocks }) =>
      blocks.flatMap((block): PublicExhibit[] => {
        if (block.type !== 'interfaceStudy' || seen.has(block.exhibitKey) || !Object.hasOwn(EXHIBIT_CARDS, block.exhibitKey)) return []
        const key = block.exhibitKey as ExhibitName
        const card = EXHIBIT_CARDS[key]
        if (!card.hands || !card.theme) return []
        seen.add(key)
        return [{ key, title: card.title, lesson: card.lesson, theme: card.theme, project: { slug: project.slug, title: project.title }, href: `${href}#${block.id}` }]
      }),
    )
  })
}
