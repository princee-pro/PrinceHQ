import type { Metadata } from 'next'
import Link from 'next/link'
import { cache } from 'react'

import { Cite } from '@/components/blocks/Cite'
import { MaterialCard } from '@/components/blocks/MaterialCard'
import { kit, PageHead, Rail } from '@/components/kit'
import { PublicationBody, References, researchStyles as styles, sectionsOf } from '@/components/research/Publication'
import { Said } from '@/components/research/ResearchProse'
import { formatDay, machineDate, yearOf } from '@/content/format'
import { labelFor } from '@/content/options'
import { RESEARCH_KINDS, RESEARCH_SUBJECTS } from '@/content/research'
import { getAuthor, getPublicationBySlug, listPublications } from '@/server/public-data'

import { missing } from '../../_components/missing'
import { shared } from '../../_components/shared'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }
const load = cache(getPublicationBySlug)

export async function generateStaticParams() {
  return (await listPublications()).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const publication = await load((await params).slug)
  return publication ? shared(`/research/${publication.slug}`, { title: publication.title, description: publication.finding ?? publication.abstract ?? undefined, publishedOn: publication.publishedOn }) : {}
}

/** One publication (ADR-0051): the question and the answer first, then the text, then everything needed to doubt it. */
export default async function PublicationPage({ params }: Props) {
  const publication = await load((await params).slug)
  if (!publication) missing()
  const author = await getAuthor()
  const count = publication.references.length
  const path = `/research/${publication.slug}`

  const ends = [
    ...(publication.limitations.length > 0 ? [{ id: 'limitations', label: 'Limitations' }] : []),
    ...(publication.dataSource ? [{ id: 'data', label: 'Data' }] : []),
    ...(publication.reproduce || publication.setup.length > 0 || publication.codeUrl ? [{ id: 'reproduce', label: 'How to repeat it' }] : []),
    ...(publication.assistance ? [{ id: 'made', label: 'How this was made' }] : []),
    ...(count > 0 ? [{ id: 'references', label: 'References' }] : []),
  ]
  const links = (parts: { id: string; label: string }[]) => parts.map(({ id, label }) => ({ label, href: `#${id}` }))

  return (
    <article>
      <PageHead trail={[{ label: 'Research', href: '/research' }]} title={publication.title}>
        <p className={styles.about}>
          <strong>{labelFor(RESEARCH_KINDS, publication.kind)}</strong>
          {publication.reviewed ? author ? <span>{author}</span> : null : <span>Draft by an AI assistant</span>}
          {publication.publishedOn ? <time dateTime={machineDate(publication.publishedOn)}>{formatDay(publication.publishedOn)}</time> : null}
          {publication.version ? <span>Version {publication.version}</span> : null}
          <span>{publication.subjects.map((subject) => labelFor(RESEARCH_SUBJECTS, subject)).join(', ')}</span>
        </p>
        {publication.reviewed ? null : <p className={styles.unread}>{author ?? 'The owner of this site'} has not read this text yet. It is shown only in his private preview and cannot be published before he has read and approved it.</p>}
      </PageHead>

      <div className={styles.sheet} data-surface="white">
        <div className={`${kit.wrap} ${kit.withRail}`}>
          <Rail label="Contents" open="Contents" groups={[{ title: 'Contents', links: links([...(publication.abstract ? [{ id: 'abstract', label: 'Abstract' }] : []), ...sectionsOf(publication.blocks)]) }, { title: 'Behind it', links: links(ends) }]} />
          <div className={`${kit.main} ${styles.text}`}>
            {publication.abstract || publication.question ? (
              <div className={styles.abstract}>
                {publication.abstract ? (
                  <section aria-labelledby="abstract">
                    <h2 id="abstract">Abstract</h2>
                    <p>
                      <Said text={publication.abstract} references={count} />
                    </p>
                  </section>
                ) : null}
                {publication.question ? (
                  <section aria-labelledby="question">
                    <h2 id="question">Question</h2>
                    <p>{publication.question}</p>
                  </section>
                ) : null}
              </div>
            ) : null}

            <PublicationBody publication={publication} />

            <div className={styles.end}>
              {publication.limitations.length > 0 ? (
                <section className={styles.plain} aria-labelledby="limitations">
                  <h2 id="limitations">Limitations</h2>
                  <ul>
                    {publication.limitations.map((line) => (
                      <li key={line}>
                        <Said text={line} references={count} />
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              {publication.dataSource ? (
                <section className={styles.plain} aria-labelledby="data">
                  <h2 id="data">Data</h2>
                  <p>
                    <Said text={publication.dataSource} references={count} />
                  </p>
                </section>
              ) : null}
              {ends.some(({ id }) => id === 'reproduce') ? (
                <section className={styles.plain} aria-labelledby="reproduce">
                  <h2 id="reproduce">How to repeat it</h2>
                  {publication.reproduce ? (
                    <div className={styles.code}>
                      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
                      <pre tabIndex={0} role="region" aria-label="Commands">
                        <code>{publication.reproduce}</code>
                      </pre>
                    </div>
                  ) : null}
                  {publication.setup.length > 0 ? (
                    <ul>
                      {publication.setup.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  ) : null}
                  <p>
                    {publication.codeUrl ? (
                      <a href={publication.codeUrl} rel="noopener noreferrer">
                        The code and its output
                      </a>
                    ) : (
                      'The code and its output are not published yet.'
                    )}
                  </p>
                  {publication.materials.map((material) => (
                    <MaterialCard key={material.slug} material={material} citeAs={null} />
                  ))}
                </section>
              ) : null}
              {publication.assistance ? (
                <section className={styles.plain} aria-labelledby="made">
                  <h2 id="made">How this was made</h2>
                  <p>{publication.assistance}</p>
                  {publication.reviewed && publication.reviewedOn ? <p>Read and approved by the author on {formatDay(publication.reviewedOn)}. It has not been peer-reviewed.</p> : <p>It has not been peer-reviewed.</p>}
                </section>
              ) : null}
              {count > 0 ? (
                <section aria-labelledby="references">
                  <h2 id="references">References</h2>
                  <References references={publication.references} />
                </section>
              ) : null}
              {author && publication.publishedOn && publication.reviewed ? <Cite kind={labelFor(RESEARCH_KINDS, publication.kind)} author={author} year={yearOf(publication.publishedOn)} title={publication.title} path={path} version={publication.version} /> : null}
              {publication.projects.length + publication.related.length > 0 ? (
                <section className={styles.plain} aria-labelledby="related">
                  <h2 id="related">Related</h2>
                  <ul>
                    {publication.related.map((item) => (
                      <li key={item.slug}>
                        <Link href={`/research/${item.slug}`}>{item.title}</Link>
                      </li>
                    ))}
                    {publication.projects.map((item) => (
                      <li key={item.slug}>
                        <Link href={`/projects/${item.slug}`}>{item.title}</Link>, the project
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
