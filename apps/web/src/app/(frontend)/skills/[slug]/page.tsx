import type { Metadata } from 'next'
import Link from 'next/link'
import { cache } from 'react'

import { Band, ConnectionMap, PageOpening, PutToUse, Row, SkillLinks, learningStyles as styles } from '@/components/learning'
import { SkillYears } from '@/components/skills/SkillYears'
import { SectionTabs } from '@/components/studio'
import { SkillTourStart, SkillWay } from '@/components/tours/SkillWay'
import { formatPeriod, plainList, plural } from '@/content/format'
import { neighbourhood } from '@/content/learning-map'
import { DISCIPLINES, labelFor, SKILL_GROUPS } from '@/content/options'
import { putToUse } from '@/content/programme'
import { skillDates } from '@/content/skill-dates'
import { getDatedRecords, getLearning, getSkillTour, getWings, hasEvidence, relatedSkills } from '@/server/public-data'

import { missing } from '../../_components/missing'
import { shared } from '../../_components/shared'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

const load = cache(getLearning)

export async function generateStaticParams() {
  return (await load()).skills.filter(hasEvidence).map(({ skill }) => ({ slug: skill.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const item = (await load()).skills.find(({ skill }) => skill.slug === slug)
  return item ? shared(`/skills/${slug}`, { title: item.skill.name, description: `Where I learned ${item.skill.name}, and where I use it.` }) : {}
}

export default async function SkillPage({ params }: Props) {
  const { slug } = await params
  const learning = await load()
  const records = await getDatedRecords(learning)
  const item = learning.skills.find(({ skill }) => skill.slug === slug)
  if (!item || !hasEvidence(item)) missing()
  const { skill, learnedIn, usedIn, practisedAt } = item
  const related = relatedSkills(learning, slug)
  const dates = skillDates(slug, records, skill.met)
  // Shown once he has given his own word for this skill, or has said that his records are complete (ADR-0036).
  const dated = dates.met !== null || ((await getWings()).showFirstMet && dates.all.length > 0)
  const tour = await getSkillTour(item, learning)
  const near = neighbourhood([skill], learning.sources, learning.uses, { limit: 14 })
  const counts = [
    learnedIn.length > 0 ? `taught in ${plural(learnedIn.length, 'course', 'courses')}` : null,
    practisedAt.length > 0 ? `used in ${plural(practisedAt.length, 'role', 'roles')}` : null,
    usedIn.length > 0 ? `called on by ${plural(usedIn.length, 'project', 'projects')}` : null,
  ].filter(Boolean)

  return (
    <article>
      <PageOpening
        trail={[{ label: 'Skills', href: '/skills' }]}
        title={skill.name}
        lede={`${skill.groups.length > 0 ? plainList(skill.groups.map((group) => labelFor(SKILL_GROUPS, group))) : labelFor(DISCIPLINES, skill.discipline)}${counts.length > 0 ? `: ${counts.join(', ')}` : ''}.`}
      >
        {tour ? <SkillTourStart tour={tour} /> : null}
      </PageOpening>
      <SectionTabs
        label="On this page"
        here={{ title: skill.name, href: '#main' }}
        tabs={[
          { label: 'At a glance', href: '#glance-title' },
          ...(tour ? [{ label: 'Its way', href: '#way-title' }] : []),
          ...(dated ? [{ label: 'When', href: '#when-title' }] : []),
          ...(usedIn.length > 0 ? [{ label: 'Projects', href: '#used-title' }] : []),
          ...(practisedAt.length > 0 ? [{ label: 'Roles', href: '#roles-title' }] : []),
          ...(learnedIn.length > 0 ? [{ label: 'Learned in', href: '#learned-title' }] : []),
          { label: 'Related skills', href: '#related-title' },
        ]}
      />
      <Band id="glance-title" title="At a glance" tone="raised" lede="Where it came from on the left, where it goes on the right.">
        <ConnectionMap map={near} titles={{ left: 'Learned in', middle: 'Skill', right: 'Used in' }} />
      </Band>
      {tour ? (
        <Band id="way-title" title={`How ${skill.name} runs through my work`} lede="From where I learned it to where it is needed. Start the tour above, or enter at any stop.">
          <SkillWay tour={tour} name={skill.name} />
        </Band>
      ) : null}
      {dated ? (
        <Band id="when-title" title="When" surface="paper" tone="linen" lede="To meet something, to study it, to use it at work and to have a document for it are four different things.">
          <SkillYears dates={dates} today={new Date().toISOString().slice(0, 7)} />
        </Band>
      ) : null}
      {usedIn.length > 0 ? (
        <Band id="used-title" title="Projects that need it" surface="paper">
          <PutToUse {...putToUse(usedIn, [], new Set(usedIn.map((project) => project.slug)))} />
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
