import type { Metadata } from 'next'

import { Band, LearningMap, PageOpening, Row, SkillLinks, learningStyles as styles } from '@/components/learning'
import { plural } from '@/content/format'
import { buildLearningMap } from '@/content/learning-map'
import { EDUCATION_STATUSES, labelFor } from '@/content/options'
import { credentialHref, getLearning } from '@/server/public-data'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Education',
  description: 'Schools, programmes and courses, and the map from each of them to the skills and projects they fed.',
}

export default async function EducationPage() {
  const learning = await getLearning()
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
        trail={[{ label: 'Record', href: '/record' }]}
        title="Education"
        lede="Where I have studied, what each course covered, and which of my projects put it to work."
      />

      {map.left.length > 0 ? (
        <Band
          id="map-title"
          title="From the course to the work"
          tone="raised"
          lede="Which course taught which skill, and which project uses it. Choose any entry to open it."
        >
          <LearningMap map={map} />
        </Band>
      ) : null}

      {learning.education.length > 0 ? (
        <Band id="schools-title" title="Schools" surface="paper">
          <ul className={styles.rows}>
            {learning.education.map((entry) => (
              <Row
                key={entry.slug ?? entry.title}
                title={entry.title}
                href={entry.slug ? `/education/${entry.slug}` : null}
                meta={[entry.institution?.name, labelFor(EDUCATION_STATUSES, entry.status)].filter(Boolean).join(', ')}
              >
                {entry.programme ? <p>{entry.programme}</p> : null}
                {entry.modules.length > 0 ? <p>{plural(entry.modules.length, 'subject', 'subjects')}, from {entry.modules[0].name.toLowerCase()} to {entry.modules[entry.modules.length - 1].name.toLowerCase()}.</p> : null}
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
          lede={`${plural(programme.courses.length, 'course', 'courses')}${programme.issuer ? ` from ${programme.issuer.name}` : ''}, in the order I completed them.`}
        >
          <ol className={`${styles.rows} ${styles.path}`}>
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
                <SkillLinks skills={credential.skills} label={`Skills from ${credential.title}`} />
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}
    </>
  )
}
