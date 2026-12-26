import Link from 'next/link'

import { Band, PageOpening, learningStyles as styles } from '@/components/learning'
import { skillsOpening } from '@/components/openings'
import { FirstMetStairs } from '@/components/skills/FirstMet'
import { SectionTabs } from '@/components/studio'
import { plural } from '@/content/format'
import { labelFor, SKILL_GROUPS_SHORT } from '@/content/options'
import { groupSkills } from '@/content/skill-groups'
import { getFirstMet, getLearning, getWings, hasEvidence, type SkillEvidence } from '@/server/public-data'

import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/skills', {
  title: 'Skills',
  description: 'Every skill with its evidence: what taught it, and which projects use it.',
})

const evidence = ({ learnedIn, usedIn, practisedAt }: SkillEvidence): string =>
  [
    learnedIn.length > 0 ? plural(learnedIn.length, 'course', 'courses') : null,
    practisedAt.length > 0 ? plural(practisedAt.length, 'role', 'roles') : null,
    usedIn.length > 0 ? plural(usedIn.length, 'project', 'projects') : null,
  ]
    .filter(Boolean)
    .join(', ')

export default async function SkillsPage() {
  const [{ skills, projects }, wings, met] = await Promise.all([getLearning(), getWings(), getFirstMet()])
  const evidenceOf = new Map(skills.map((item) => [item.skill.slug, item]))
  const groups = groupSkills(skills.map(({ skill }) => skill))
  return (
    <>
      <PageOpening
        trail={[]}
        title="Skills"
        lede={
          wings.skills.intro ??
          'No percentages and no star ratings. Each skill opens onto its evidence: the courses that taught it, the roles where I used it and the projects that need it. Where nothing is linked yet, it says so.'
        }
        art={wings.skills.drawing ? skillsOpening(groups.flatMap((group) => group.skills).filter((skill, index, all) => all.findIndex((other) => other.slug === skill.slug) === index), projects) : null}
      />
      <SectionTabs label="On this page" here={{ title: 'Skills', href: '#main' }} tabs={[...groups.map((group) => ({ label: labelFor(SKILL_GROUPS_SHORT, group.value) || group.label, href: `#discipline-${group.value}` })), ...(wings.showFirstMet && met.steps.length > 1 ? [{ label: 'In order', href: '#met' }] : [])]} />
      <Band id="disciplines-title" title="By field" surface="paper" lede="A skill that belongs to several fields appears in each, and always opens the same page.">
        <div className={styles.disciplines}>
          {groups.map((group) => (
            <section key={group.value} className={styles.discipline} aria-labelledby={`discipline-${group.value}`}>
              <h3 id={`discipline-${group.value}`} className={styles.disciplineTitle}>
                {group.label}
              </h3>
              <ul>
                {group.skills.map((skill) => {
                  const item = evidenceOf.get(skill.slug)
                  const shown = item && hasEvidence(item)
                  return (
                    <li key={skill.slug} className={styles.skillRow}>
                      {shown ? <Link href={`/skills/${skill.slug}`}>{skill.name}</Link> : <b className={styles.skillPlain}>{skill.name}</b>}
                      <span>{shown ? evidence(item) : 'in my toolkit, nothing linked yet'}</span>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </Band>
      {wings.showFirstMet && met.steps.length > 1 ? (
        <Band
          id="met"
          title="In the order I met them"
          tone="raised"
          lede="Each skill stands at the first dated course, subject or role that lists it. A school or a role lasts longer than a day: there I know the period, not the day. Projects show no dates here, so they place nothing."
        >
          <FirstMetStairs met={met} />
        </Band>
      ) : null}
    </>
  )
}
