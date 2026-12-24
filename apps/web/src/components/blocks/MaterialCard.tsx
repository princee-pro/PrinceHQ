import { formatDate } from '@/content/format'
import { fileSize, MATERIAL_KINDS } from '@/content/materials'
import { labelFor } from '@/content/options'
import type { PublicMaterial } from '@/server/public-data'

import { Cite } from './Cite'
import type { CiteAs } from './ExhibitBlocks'
import styles from './material.module.css'

/**
 * A notebook or a document, presented so that a reader knows what it is
 * before deciding to take it (ADR-0024): the version, what is inside, what it
 * is not, the terms, and then the file, when the owner offers it.
 */
export function MaterialCard({ material, citeAs }: { material: PublicMaterial; citeAs: CiteAs | null }) {
  const { download } = material
  const kind = labelFor(MATERIAL_KINDS, material.kind)
  return (
    <div className={styles.material} id={`material-${material.slug}`}>
      <div className={styles.head}>
        <h3 className={styles.title}>{material.title}</h3>
        <p className={styles.edition}>
          {[kind, material.version, material.date ? formatDate(material.date) : null].filter(Boolean).join('. ')}
        </p>
        {material.summary ? <p className={styles.summary}>{material.summary}</p> : null}
      </div>

      <div className={styles.take}>
        {download ? (
          <>
            <a className={styles.download} href={download.url} download={download.name}>
              Download the {material.kind === 'cv' ? 'CV' : material.kind}
            </a>
            <p className={styles.file}>
              {download.type}, {fileSize(download.bytes)}
            </p>
            <details className={styles.check}>
              <summary>Check the file you received</summary>
              <p>Its SHA-256 fingerprint. If yours is different, the file is not the one I published.</p>
              <code>{download.sha256}</code>
            </details>
          </>
        ) : (
          <p className={styles.file}>Not offered for download at the moment. What it does is described here in full.</p>
        )}
        {material.terms ? <p className={styles.terms}>{material.terms}</p> : null}
      </div>

      {material.facts.length > 0 ? (
        <dl className={styles.facts}>
          {material.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {material.contents.length > 0 ? (
        <section className={styles.part}>
          <h4>What is inside</h4>
          <ol className={styles.contents}>
            {material.contents.map((item) => (
              <li key={item.part}>
                <b>{item.part}</b>
                {item.says ? <span>{item.says}</span> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {material.limits.length > 0 ? (
        <section className={styles.part}>
          <h4>What it is not</h4>
          <ul className={styles.limits}>
            {material.limits.map((limit) => (
              <li key={limit}>{limit}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {citeAs && material.date && material.kind !== 'cv' ? (
        <div className={styles.cite}>
          <Cite author={citeAs.author} year={Number(material.date.slice(0, 4))} title={material.title} version={material.version} kind={kind} path={`${citeAs.path}#material-${material.slug}`} />
        </div>
      ) : null}
    </div>
  )
}
