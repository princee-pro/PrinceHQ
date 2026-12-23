import type { Metadata } from 'next'
import Link from 'next/link'
import { cache } from 'react'

import { Band, PageOpening, Row, SkillLinks, learningStyles as styles } from '@/components/learning'
import { formatPeriod, plainList, plural } from '@/content/format'
import { DISCIPLINES, labelFor, SKILL_GROUPS } from '@/content/options'
import { getLearning, hasEvidence, relatedSkills } from '@/server/public-data'

import { missing } from '../../_components/missing'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const load = cache(getLearning)

export async function generateStaticParams() {
  return (await load()).skills.filter(hasEvidence).map(({ skill }) => ({ slug: skill.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const item = (await load()).skills.find(({ skill }) => skill.slug === slug)
  return item ? { title: item.skill.name, description: `Where I learned ${item.skill.name}, and where I use it.` } : {}
}

export default async function SkillPage({ params }: Props) {
  const { slug } = await params
  const learning = await load()
  const item = learning.skills.find(({ skill }) => skill.slug === slug)
  if (!item || !hasEvidence(item)) missing()
  const { skill, learnedIn, usedIn, practisedAt } = item
  const related = relatedSkills(learning, slug)
  const counts = [
    learnedIn.length > 0 ? `taught in ${plural(learnedIn.length, 'course', 'courses')}` : null,
    practisedAt.length > 0 ? `used in ${plural(practisedAt.length, 'role', 'roles')}` : null,
    usedIn.length > 0 ? `called on by ${plural(usedIn.length, 'project', 'projects')}` : null,
  ].filter(Boolean)

  return (
    <article>
      <PageOpening
        trail={[{ label: 'Record', href: '/record' }, { label: 'Skills', href: '/skills' }]}
        title={skill.name}
        lede={`${skill.groups.length > 0 ? plainList(skill.groups.map((group) => labelFor(SKILL_GROUPS, group))) : labelFor(DISCIPLINES, skill.discipline)}${counts.length > 0 ? `: ${counts.join(', ')}` : ''}.`}
      />
      {usedIn.length > 0 ? (
        <Band id="used-title" title="Projects that need it" surface="paper">
          <ul className={styles.rows}>
            {usedIn.map((project) => (
              <Row key={project.slug} title={project.title} href={project.href} meta={project.stateNote}>
                {project.summary ? <p>{project.summary}</p> : null}
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}
      {practisedAt.length > 0 ? (
        <Band id="roles-title" title="Roles where I used it" surface="paper">
          <ul className={styles.rows}>
            {practisedAt.map((role) => (
              <Row key={role.href ?? role.title} title={role.from ?? role.title} href={role.href} meta={role.from ? role.title : null}>
                {role.period ? <p>{formatPeriod(role.period)}</p> : null}
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}
      {learnedIn.length > 0 ? (
        <Band id="learned-title" title="Where I learned it" surface="paper" tone="linen">
          <ul className={styles.rows}>
            {learnedIn.map((source) => (
              <Row key={source.id} title={source.title} href={source.href} meta={source.from}>
                {source.topics.length > 0 ? <p>{source.topics.join('. ')}.</p> : null}
              </Row>
            ))}
          </ul>
        </Band>
      ) : null}
      <Band id="related-title" title={related.length > 0 ? 'Often used together' : 'More skills'}>
        <SkillLinks skills={related} label="Related skills" />
        <p className={styles.rowMeta}>
          <Link href="/skills">See every skill</Link>
        </p>
      </Band>
    </article>
  )
}
