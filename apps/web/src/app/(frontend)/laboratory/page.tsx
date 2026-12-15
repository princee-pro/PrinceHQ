import type { Metadata } from 'next'
import Link from 'next/link'

import { Cabinet } from '@/components/strata/Cabinet'
import cabinets from '@/components/strata/cabinet.module.css'
import ui from '@/components/strata/ui.module.css'
import { plural } from '@/content/format'
import { DISCIPLINES, LAB_STATUSES, labelFor } from '@/content/options'
import { getWings, listProjects } from '@/server/public-data'

import { PageFrame } from '../_components/frame'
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
    <PageFrame wing="laboratory">
      <WingHeader wingKey="laboratory" wings={wings} />
      <div className={`${ui.wrap} ${ui.body}`}>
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
        <p className={ui.empty}>Nothing on the bench at this stage.</p>
      ) : (
        <div className={cabinets.grid}>
          {shown.map((project) => (
            <Cabinet
              key={project.slug}
              href={`/work/${project.slug}`}
              title={project.title}
              facts={[
                { label: 'Stage', value: labelFor(LAB_STATUSES, project.labStatus) || 'Experiment' },
                { label: 'Discipline', value: project.discipline.map((value) => labelFor(DISCIPLINES, value)).join(', ') },
              ]}
              summary={project.summary}
            />
          ))}
        </div>
      )}
      </div>
    </PageFrame>
  )
}
