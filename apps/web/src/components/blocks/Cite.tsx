import { type Citation, citationBibtex, citationText } from '@/content/cite'
import { siteUrl } from '@/content/site-url'

import styles from './cite.module.css'

/**
 * A ready reference to a research page or a material (ADR-0024). Until the
 * site has its own address, the enhancement layer fills in the one the reader
 * is using.
 */
export function Cite({ path, open = false, ...parts }: Omit<Citation, 'url' | 'site'> & { path: string; open?: boolean }) {
  const base = siteUrl()
  const citation: Citation = { ...parts, site: 'PrinceHQ', url: `${base ?? ''}${path}` }
  return (
    <details className={styles.cite} data-cite={base ? '' : path} open={open}>
      <summary>Cite this</summary>
      <div className={styles.forms}>
        {[
          { label: 'As text', value: citationText(citation) },
          { label: 'As BibTeX', value: citationBibtex(citation) },
        ].map((form) => (
          <div key={form.label} className={styles.form}>
            <p className={styles.label}>{form.label}</p>
            <pre data-cite-text="">{form.value}</pre>
            <button type="button" className={styles.copy} data-cite-copy="" hidden>
              Copy
            </button>
          </div>
        ))}
      </div>
    </details>
  )
}
