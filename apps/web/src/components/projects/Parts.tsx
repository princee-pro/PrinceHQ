import Link from 'next/link'

import { FIGURE_PARTS, type FigurePart, type ProjectFigureKey } from '@/content/project-figures'
import ui from '@/styles/studio.module.css'

import styles from './parts.module.css'

/** What the parts of a project's object stand for: his words, or the site's own (ADR-0049). */
export function Parts({ figure, parts }: { figure: ProjectFigureKey; parts: FigurePart[] }) {
  return (
    <ul className={styles.parts} aria-label="What its drawing stands for">
      {(parts.length > 0 ? parts : FIGURE_PARTS[figure]).slice(0, 4).map((part) => (
        <li key={part.label}>
          <h3 className={ui.name}>{part.label}</h3>
          <p className={ui.quiet}>{part.text}</p>
          {part.href ? (
            <Link className={ui.link} href={part.href} aria-label={`Read more: ${part.label}`}>
              Read more
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
