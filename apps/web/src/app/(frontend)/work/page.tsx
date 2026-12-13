import type { Metadata } from 'next'

import { EmptyState, WingEntrance } from '@/components/museum'
import { formatPeriod } from '@/content/format'
import { labelFor, PROJECT_STATUSES } from '@/content/options'
import { getWings, listFlagshipProjects } from '@/server/public-data'

import pages from '../_components/pages.module.css'
import { WingHeader } from '../_components/wing-header'

export const revalidate = 60

export const metadata: Metadata = { title: 'Flagship galleries' }

export default async function WorkPage() {
  const [wings, flagships] = await Promise.all([getWings(), listFlagshipProjects()])
  return (
    <>
      <WingHeader wingKey="work" wings={wings} />
      {flagships.length === 0 ? (
        <EmptyState>No flagship exhibit is open yet.</EmptyState>
      ) : (
        <div className={pages.flagships}>
          {flagships.map((project, index) => (
            <WingEntrance
              key={project.slug}
              href={`/work/${project.slug}`}
              label={`Gallery ${String(index + 1).padStart(2, '0')} · ${labelFor(PROJECT_STATUSES, project.status)}`}
              name={project.title}
              intro={project.summary}
              count={project.period ? formatPeriod(project.period) : null}
              size="large"
              headingLevel={2}
            />
          ))}
        </div>
      )}
    </>
  )
}
