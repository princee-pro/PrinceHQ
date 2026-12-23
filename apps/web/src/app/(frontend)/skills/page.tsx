import type { Metadata } from 'next'
import Link from 'next/link'

import { Band, PageOpening, learningStyles as styles } from '@/components/learning'
import { plural } from '@/content/format'
import { groupSkills } from '@/content/skill-groups'
import { getLearning, hasEvidence, type SkillEvidence } from '@/server/public-data'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Skills',
  description: 'Every skill with its evidence: what taught it, and which projects use it.',
}

const evidence = ({ learnedIn, usedIn, practisedAt }: SkillEvidence): string =>
  [
    learnedIn.length > 0 ? plural(learnedIn.length, 'course', 'courses') : null,
    practisedAt.length > 0 ? plural(practisedAt.length, 'role', 'roles') : null,
    usedIn.length > 0 ? plural(usedIn.length, 'project', 'projects') : null,
  ]
    .filter(Boolean)
    .join(', ')

export default async function SkillsPage() {
  const { skills } = await getLearning()
  const evidenceOf = new Map(skills.map((item) => [item.skill.slug, item]))
  const groups = groupSkills(skills.map(({ skill }) => skill))
  return (
    <>
      <PageOpening
        trail={[{ label: 'Record', href: '/record' }]}
        title="Skills"
        lede="No percentages and no star ratings. Each skill opens onto its evidence: the courses that taught it, the roles where I used it and the projects that need it. Where nothing is linked yet, it says so."
      />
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
    </>
  )
}
