import type { Metadata } from 'next'
import Link from 'next/link'

import { Band, PageOpening, learningStyles as styles } from '@/components/learning'
import { plural } from '@/content/format'
import { DISCIPLINES } from '@/content/options'
import { getLearning, type SkillEvidence } from '@/server/public-data'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Skills',
  description: 'Every skill with its evidence: what taught it, and which projects use it.',
}

const evidence = ({ learnedIn, usedIn }: SkillEvidence): string =>
  [
    learnedIn.length > 0 ? plural(learnedIn.length, 'course', 'courses') : null,
    usedIn.length > 0 ? plural(usedIn.length, 'project', 'projects') : null,
  ]
    .filter(Boolean)
    .join(', ') || 'not linked yet'

export default async function SkillsPage() {
  const { skills } = await getLearning()
  const groups = DISCIPLINES.map(({ value, label }) => ({ value, label, skills: skills.filter(({ skill }) => skill.discipline === value) })).filter(
    (group) => group.skills.length > 0,
  )
  return (
    <>
      <PageOpening
        trail={[{ label: 'Record', href: '/record' }]}
        title="Skills"
        lede="No percentages and no star ratings. Each skill opens onto its evidence: the courses that taught it and the projects that use it. Where nothing is linked yet, it says so."
      />
      <Band id="disciplines-title" title="By discipline" surface="paper" lede="The same skills drawn as a map are on the education page.">
        <div className={styles.disciplines}>
          {groups.map((group) => (
            <section key={group.value} className={styles.discipline} aria-labelledby={`discipline-${group.value}`}>
              <h3 id={`discipline-${group.value}`} className={styles.disciplineTitle}>
                {group.label}
              </h3>
              <ul>
                {group.skills.map((item) => (
                  <li key={item.skill.slug} className={styles.skillRow}>
                    <Link href={`/skills/${item.skill.slug}`}>{item.skill.name}</Link>
                    <span>{evidence(item)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Band>
    </>
  )
}
