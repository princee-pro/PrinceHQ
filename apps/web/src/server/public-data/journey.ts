import 'server-only'

import { buildJourney, type Journey, type JourneyEntry } from '@/content/journey'

import { listCredentialsGrouped } from './credentials'
import { listEducation, listExperience, studiesOf } from './record'

/** Study, work and training with their public periods. An entry without a period is not drawn. */
export async function getJourney(today = new Date()): Promise<Journey> {
  const [education, experience, credentials] = await Promise.all([listEducation(), listExperience(), listCredentialsGrouped()])
  const entries: JourneyEntry[] = [
    ...studiesOf(education, credentials.programs).flatMap((study) =>
      study.period ? [{ id: `s-${study.key}`, kind: 'study' as const, title: study.title, detail: study.institution, href: study.href, period: study.period }] : [],
    ),
    ...experience.flatMap((entry, index) =>
      entry.period
        ? [
            {
              id: `w-${entry.slug ?? index}`,
              kind: 'work' as const,
              title: entry.organization?.name ?? entry.role,
              detail: entry.organization ? entry.role : null,
              href: entry.slug ? `/experience/${entry.slug}` : null,
              period: entry.period,
            },
          ]
        : [],
    ),
    ...credentials.programs
      .filter((programme) => !programme.listInEducation)
      .flatMap((programme) =>
        programme.period
          ? [
              {
                id: `t-${programme.id}`,
                kind: 'training' as const,
                title: programme.title,
                detail: programme.issuer?.name ?? null,
                href: programme.exhibit && programme.slug ? `/credentials/${programme.slug}` : null,
                period: programme.period,
              },
            ]
          : [],
      ),
  ]
  return buildJourney(entries, today)
}
