import { Band, LearningMap, PageOpening, Row, SkillLinks, learningStyles as styles } from '@/components/learning'
import { educationOpening } from '@/components/openings'
import { SectionTabs } from '@/components/studio'
import { formatPeriod, plural } from '@/content/format'
import { buildLearningMap } from '@/content/learning-map'
import { ordered } from '@/content/record'
import { credentialHref, getLearning, getWings } from '@/server/public-data'

import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/education', {
  title: 'Education',
  description: 'Schools, programmes and courses, and the map from each of them to the skills and projects they fed.',
})

/** "IBM Data Science Professional Certificate" is "IBM Data Science" in a tab. */
const shortTitle = (title: string) => title.replace(/\s+(Professional Certificate|Developer Professional Certificate|Programme|Program)$/i, '').replace(/ Developer$/, '')

export default async function EducationPage() {
  const [learning, wings] = await Promise.all([getLearning(), getWings()])
  const map = buildLearningMap(
    learning.sources,
    learning.skills.map(({ skill }) => skill),
    learning.projects,
  )
  const withCourses = learning.programmes.filter((programme) => programme.courses.length > 0)
  const others = [...learning.programmes.filter((programme) => programme.courses.length === 0), ...learning.standalone]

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
          ...(learning.studies.length > 0 ? [{ label: 'Schools', href: '#schools-title' }] : []),
          ...withCourses.map((programme) => ({ label: shortTitle(programme.title), href: `#programme-${programme.id}` })),
          ...(others.length > 0 ? [{ label: 'More', href: '#others-title' }] : []),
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

      {learning.studies.length > 0 ? (
        <Band id="schools-title" title="Where I studied" surface="paper">
          <ul className={styles.rows}>
            {learning.studies.map((study) => (
              <Row key={study.key} title={study.title} href={study.href} meta={[study.institution, study.status].filter(Boolean).join(', ')}>
                {study.period ? <p>{formatPeriod(study.period)}</p> : null}
                {study.programme && !study.title.includes(study.programme) ? <p>{study.programme}</p> : null}
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}

      {withCourses.map((programme) => (
        <Band
          key={programme.id}
          id={`programme-${programme.id}`}
          title={programme.title}
          surface="paper"
          tone="linen"
          lede={`${plural(programme.courses.length, 'course', 'courses')}${programme.issuer ? ` from ${programme.issuer.name}` : ''}${ordered(programme.courses) ? ', in the order I completed them' : ''}.`}
        >
          <ol className={`${styles.rows} ${ordered(programme.courses) ? styles.path : ''}`}>
            {programme.courses.map((course) => (
              <Row key={course.id} title={course.title} href={credentialHref(course)}>
                {course.syllabus.length > 0 ? <p>{course.syllabus.slice(0, 2).join('. ')}.</p> : null}
                <SkillLinks skills={course.skills} label={`Skills from ${course.title}`} />
              </Row>
            ))}
          </ol>
        </Band>
      ))}

      {others.length > 0 ? (
        <Band id="others-title" title="Other programmes">
          <ul className={styles.rows}>
            {others.map((credential) => (
              <Row key={credential.id} title={credential.title} href={credentialHref(credential)} meta={credential.issuer?.name}>
                {credential.period ? <p>{formatPeriod(credential.period)}</p> : null}
                <SkillLinks skills={credential.skills} label={`Skills from ${credential.title}`} />
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}
    </>
  )
}
