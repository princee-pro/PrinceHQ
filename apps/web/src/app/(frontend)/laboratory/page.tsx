import type { Metadata } from 'next'
import Link from 'next/link'

import { CabinetCard, EmptyState } from '@/components/museum'
import { formatPeriod, plural } from '@/content/format'
import { DISCIPLINES, LAB_STATUSES, labelFor } from '@/content/options'
import { getWings, listProjects } from '@/server/public-data'

import pages from '../_components/pages.module.css'
import { optionValue, type SearchParams } from '../_components/query'
import { WingHeader } from '../_components/wing-header'

export const metadata: Metadata = { title: 'Laboratory' }

// Concepts and experiments, filtered by stage through the query string (?stage=idea).
export default async function LaboratoryPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const stage = optionValue(params, 'stage', LAB_STATUSES)
  const [wings, all] = await Promise.all([getWings(), listProjects('laboratory')])
  const shown = stage ? all.filter((project) => project.labStatus === stage) : all

  return (
    <>
      <WingHeader wingKey="laboratory" wings={wings} />
      <nav aria-label="Filter by stage">
        <ul className={pages.chips}>
          <li>
            <Link href="/laboratory" aria-current={stage === null ? 'true' : undefined}>
              All ({all.length})
            </Link>
          </li>
          {LAB_STATUSES.map((option) => (
            <li key={option.value}>
              <Link href={`/laboratory?stage=${option.value}`} aria-current={stage === option.value ? 'true' : undefined}>
                {option.label} ({all.filter((project) => project.labStatus === option.value).length})
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className={pages.meta} role="status">
        {plural(shown.length, 'experiment')}
      </p>

      {shown.length === 0 ? (
        <EmptyState>Nothing on the bench at this stage.</EmptyState>
      ) : (
        <div className={pages.cabinets}>
          {shown.map((project) => (
            <CabinetCard
              key={project.slug}
              href={`/work/${project.slug}`}
              title={project.title}
              meta={[
                labelFor(LAB_STATUSES, project.labStatus) || 'Experiment',
                project.period ? formatPeriod(project.period) : '',
              ]}
              summary={project.summary}
              tags={project.discipline.map((value) => labelFor(DISCIPLINES, value))}
            />
          ))}
        </div>
      )}
    </>
  )
}
