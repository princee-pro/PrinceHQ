import Link from 'next/link'

import { FIGURE_PARTS, type FigurePart, PROJECT_FIGURES, type ProjectFigureKey } from '@/content/project-figures'

import { ProjectFigure } from './ProjectFigure'
import styles from './figure-explorer.module.css'

/**
 * A project's drawing, taken apart (ADR-0020). Each part is a disclosure that
 * says what it stands for; opening it, or pointing at it or at the drawing,
 * lights that part. HTML and CSS only, so it works the same without scripts.
 */
export function FigureExplorer({ figure, parts }: { figure: ProjectFigureKey; parts: FigurePart[] }) {
  const words = parts.length > 0 ? parts : FIGURE_PARTS[figure]
  const idea = PROJECT_FIGURES.find((entry) => entry.value === figure)?.label ?? ''
  return (
    <div className={styles.explorer}>
      <figure className={styles.sheet}>
        <ProjectFigure figure={figure} />
        <figcaption>{idea}. A drawing of the idea, not a picture of the system.</figcaption>
      </figure>
      <ol className={styles.parts} aria-label="The parts of the drawing">
        {words.slice(0, 4).map((part, index) => (
          <li key={part.label}>
            <details name="figure-part" data-part-item={index + 1} open={index === 0}>
              <summary>{part.label}</summary>
              <p>
                {part.text}
                {part.href ? (
                  <>
                    {' '}
                    <Link href={part.href}>Read more</Link>
                  </>
                ) : null}
              </p>
            </details>
          </li>
        ))}
      </ol>
    </div>
  )
}
