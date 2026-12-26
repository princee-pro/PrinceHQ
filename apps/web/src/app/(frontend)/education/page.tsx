import Link from 'next/link'

import { Band, LearningMap, PageOpening } from '@/components/learning'
import { educationOpening } from '@/components/openings'
import { SectionTabs } from '@/components/studio'
import { byPeriod, formatPeriod, plural } from '@/content/format'
import { buildLearningMap } from '@/content/learning-map'
import { EDUCATION_STATUSES, labelFor } from '@/content/options'
import { credentialHref, getLearning, getWings } from '@/server/public-data'

import { shared } from '../_components/shared'
import page from './education.module.css'

export const revalidate = 60

export const generateMetadata = () => shared('/education', {
  title: 'Education',
  description: 'Schools, programmes and courses, and the map from each of them to the skills and projects they fed.',
})

export default async function EducationPage() {
  const [learning, wings] = await Promise.all([getLearning(), getWings()])
  const map = buildLearningMap(
    learning.sources,
    learning.skills.map(({ skill }) => skill),
    learning.projects,
  )
  return (
    <>
      <PageOpening
        trail={[]}
        title="Education"
        lede={wings.education.intro ?? 'Where I have studied, what each course covered, and which of my projects put it to work.'}
        art={wings.education.drawing && map.left.length > 0 ? educationOpening(map) : null}
      />

      <SectionTabs
        label="On this page"
        here={{ title: 'Education', href: '#main' }}
        tabs={[
          ...(map.left.length > 0 ? [{ label: 'The map', href: '#map-title' }] : []),
          ...(learning.education.length > 0 ? [{ label: 'Schools', href: '#schools-title' }] : []),
          ...(learning.programmes.length > 0 ? [{ label: 'Programmes', href: '#programmes-title' }] : []),
        ]}
      />

      {map.left.length > 0 ? (
        <Band
          id="map-title"
          title="From the course to the work"
          tone="raised"
          lede="Which course taught which skill, and which project uses it. Every name opens its page; the circle beside it holds it in place."
        >
          <LearningMap map={map} />
        </Band>
      ) : null}

      {learning.education.length > 0 ? (
        <Band id="schools-title" title="Where I studied" surface="paper">
          <div className={page.schools}>
            {[...learning.education].sort((a, b) => byPeriod(a.period, b.period)).map((school) => (
              <article key={school.slug ?? school.title} className={page.school}>
                <p className={page.when}>{school.period ? formatPeriod(school.period) : null}</p>
                <div>
                  <h3>{school.slug ? <Link href={`/education/${school.slug}`}>{school.institution?.name ?? school.title}</Link> : (school.institution?.name ?? school.title)}</h3>
                  <p className={page.what}>{[school.institution ? school.title : null, school.programme && !school.title.includes(school.programme) ? school.programme : null, labelFor(EDUCATION_STATUSES, school.status)].filter(Boolean).join('. ')}.</p>
                </div>
                {school.modules.length > 0 ? (
                  <ul className={page.subjects} aria-label={`Subjects at ${school.institution?.name ?? school.title}`}>
                    {school.modules.map((module) => (
                      <li key={module.name}>{school.slug && module.slug ? <Link href={`/education/${school.slug}/${module.slug}`}>{module.name}</Link> : module.name}</li>
                    ))}
                  </ul>
                ) : null}
              </article>
            ))}
          </div>
        </Band>
      ) : null}

      {/* The courses themselves are in the credential library, once (ADR-0037). */}
      {learning.programmes.length > 0 ? (
        <Band
          id="programmes-title"
          title="Programmes beside school"
          surface="paper"
          tone="linen"
          lede={
            <>
              Each with its certificates and its courses in the <Link href="/credentials">credential library</Link>.
            </>
          }
        >
          <ul className={page.programmes}>
            {learning.programmes.map((programme) => (
              <li key={programme.id}>
                <p className={page.when}>{programme.period ? formatPeriod(programme.period) : null}</p>
                <h3>{credentialHref(programme) ? <Link href={credentialHref(programme) ?? ''}>{programme.title}</Link> : programme.title}</h3>
                <p className={page.what}>{programme.issuer?.name}</p>
                <p className={page.open}>
                  <Link href={`/credentials#c-${programme.id}`}>{programme.courses.length > 0 ? `${plural(programme.courses.length, 'course')} in the library` : 'In the library'}</Link>
                </p>
              </li>
            ))}
          </ul>
        </Band>
      ) : null}
    </>
  )
}
