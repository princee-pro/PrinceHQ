import { ComfortButton } from './ReadingComfort'

import styles from './footer.module.css'

/** "GitHub" for a github.com address; otherwise the link's own label. */
function hostName(url: string, label: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '') === 'github.com' ? 'GitHub' : label
  } catch {
    return label
  }
}

/**
 * The footer (Studio II, S2): the reference's two lines, and the panel for
 * reading comfort (S7-D). The owner's name
 * and location come from the site settings and the profile; the source link
 * is the PrinceHQ project's repository link, and the line is left out while
 * there is none.
 */
export function SiteFooter({
  ownerName,
  location,
  source,
}: {
  ownerName: string
  location: string | null
  source: { url: string; label: string } | null
}) {
  return (
    <footer className={styles.footer} data-surface="dark">
      <div className={styles.inner}>
        <p>{location ? `${ownerName}, ${location}` : ownerName}</p>
        <ComfortButton className={styles.comfort} />
        {source ? (
          <p>
            This site’s source is public on <a href={source.url}>{hostName(source.url, source.label)}</a>
          </p>
        ) : null}
      </div>
    </footer>
  )
}
