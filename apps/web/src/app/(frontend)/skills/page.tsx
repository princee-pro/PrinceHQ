import Link from 'next/link'

import { Band, PageOpening } from '@/components/learning'
import { FirstMetStairs } from '@/components/skills/FirstMet'
import marks from '@/components/skills/marks.module.css'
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

/** What stands behind a skill, in words. A design that is not built is never counted as a project. */
function evidence({ learnedIn, usedIn, practisedAt }: SkillEvidence): string {
  const built = usedIn.filter((project) => project.built).length
  return [
    learnedIn.length > 0 ? plural(learnedIn.length, 'course', 'courses') : null,
    practisedAt.length > 0 ? plural(practisedAt.length, 'role', 'roles') : null,
    built > 0 ? plural(built, 'project', 'projects') : null,
    usedIn.length > built ? plural(usedIn.length - built, 'proposed design', 'proposed designs') : null,
  ]
    .filter(Boolean)
    .join(', ')
}

export default async function SkillsPage() {
  const [{ skills }, wings, met] = await Promise.all([getLearning(), getWings(), getFirstMet()])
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
      />
      <SectionTabs label="On this page" here={{ title: 'Skills', href: '#main' }} tabs={[...groups.map((group) => ({ label: labelFor(SKILL_GROUPS_SHORT, group.value) || group.label, href: `#discipline-${group.value}` })), ...(wings.showFirstMet && met.steps.length > 1 ? [{ label: 'In order', href: '#met' }] : [])]} />
      <Band id="disciplines-title" title="By field" surface="paper" lede="Under each skill stands what it rests on: courses that taught it, roles that used it, and projects that need it. The numbers count records. They do not measure how well I know something.">
        <div className={marks.fields}>
          {groups.map((group) => (
            <section key={group.value} className={marks.field} aria-labelledby={`discipline-${group.value}`}>
              <h3 id={`discipline-${group.value}`}>{group.label}</h3>
              <ul>
                {group.skills.map((skill) => {
                  const item = evidenceOf.get(skill.slug)
                  const shown = item && hasEvidence(item)
                  return (
                    <li key={skill.slug} className={marks.skill}>
                      {shown ? <Link href={`/skills/${skill.slug}`}>{skill.name}</Link> : <b>{skill.name}</b>}
                      {shown ? (
                        <span className={marks.said}>{evidence(item)}</span>
                      ) : (
                        <span className={marks.nothing}>Nothing linked yet</span>
                      )}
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
