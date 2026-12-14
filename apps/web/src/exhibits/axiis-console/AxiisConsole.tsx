import { useId } from 'react'

import { consoleData, overview, panels } from './data'
import styles from './console.module.css'

export function AxiisConsole() {
  const id = useId()
  const panelId = (panel: string) => `axiis-console-${id}-${panel}`

  return (
    <figure className={styles.vitrine}>
      <figcaption className={styles.plate}>
        <h2 className={styles.title}>{consoleData.title}</h2>
        <p className={styles.disclosure}>{consoleData.reconstructionLabel}</p>
      </figcaption>
      <div className={styles.console}>
        <nav aria-label={consoleData.navigationLabel} className={styles.sidebar}>
          <ul>
            {panels.map((panel) => (
              <li key={panel.id}>
                <a className={styles.tab} href={`#${panelId(panel.id)}`}>{panel.title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.panels}>
          {panels.map((panel) => (
            <section
              key={panel.id}
              id={panelId(panel.id)}
              aria-labelledby={`${panelId(panel.id)}-title`}
              className={panel === overview ? `${styles.panel} ${styles.overview}` : styles.panel}
              tabIndex={-1}
            >
              <div className={styles.panelBody}>
                <h3 id={`${panelId(panel.id)}-title`}>{panel.title}</h3>
                {panel.notes?.map((note) => <p className={styles.note} key={note}>{note}</p>)}
                <ul className={styles.entries}>
                  {panel.entries.map((entry) => (
                    <li className={styles.entry} key={entry.label}>
                      <p className={styles.entryTitle}>{entry.label}</p>
                      {entry.badge && (
                        <span className={styles.badge} data-tone={entry.tone}>{entry.badge}</span>
                      )}
                      <p className={styles.entryDescription}>{entry.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <p className={styles.caption}>{panel.caption}</p>
            </section>
          ))}
        </div>
      </div>
    </figure>
  )
}
