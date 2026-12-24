import Link from 'next/link'

import styles from './projects.module.css'

/** The pages inside a project, as one line of links under its entry. */
export function RoomLinks({ rooms, project }: { rooms: { project: string; slug: string; title: string; label: string }[]; project: { slug: string; title: string } }) {
  const own = rooms.filter((room) => room.project === project.slug)
  if (own.length === 0) return null
  return (
    <nav className={styles.inside} aria-label={`Inside ${project.title}`}>
      {own.map((room) => (
        <Link key={room.slug} href={`/projects/${room.project}/${room.slug}`}>
          {room.label}
        </Link>
      ))}
    </nav>
  )
}
