import { SectionTabs } from '@/components/studio'

type Page = { slug: string; label: string }

/** The second level of navigation of a room: its overview and its pages, in the owner's order. */
export function RoomTabs({ project, rooms, current }: { project: { slug: string; title: string }; rooms: Page[]; current: string | null }) {
  const home = `/projects/${project.slug}`
  return (
    <SectionTabs
      label={`Pages of ${project.title}`}
      here={{ title: project.title, href: current ? home : '#main' }}
      tabs={[
        { label: 'Overview', href: home, current: current === null },
        ...rooms.map((room) => ({ label: room.label, href: `${home}/${room.slug}`, current: room.slug === current })),
      ]}
    />
  )
}
