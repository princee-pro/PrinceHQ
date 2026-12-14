import type { Metadata } from 'next'
import Link from 'next/link'

import { CabinetCard, EmptyState } from '@/components/museum'
import { formatPeriod, plural } from '@/content/format'
import { DISCIPLINES, labelFor, PROJECT_STATUSES } from '@/content/options'
import { getWings, listProjects } from '@/server/public-data'

import pages from '../_components/pages.module.css'
import { optionValue, type SearchParams } from '../_components/query'
import { WingHeader } from '../_components/wing-header'

export const metadata: Metadata = { title: 'Collections' }

// Filters are query strings submitted by a plain GET form: no JavaScript.
export default async function CollectionsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const discipline = optionValue(params, 'discipline', DISCIPLINES)
  const status = optionValue(params, 'status', PROJECT_STATUSES)
  const [wings, all] = await Promise.all([getWings(), listProjects('collection')])
  const shown = all.filter(
    (project) => (!discipline || project.discipline.includes(discipline)) && (!status || project.status === status),
  )
  const filtered = discipline !== null || status !== null

  return (
    <>
      <WingHeader wingKey="collections" wings={wings} />
      <form className={pages.filters} method="get" action="/collections" aria-label="Filter the collections">
        <label className={pages.field}>
          <span className={pages.fieldLabel}>Discipline</span>
          <select className={pages.select} name="discipline" defaultValue={discipline ?? ''}>
            <option value="">All disciplines</option>
            {DISCIPLINES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className={pages.field}>
          <span className={pages.fieldLabel}>Status</span>
          <select className={pages.select} name="status" defaultValue={status ?? ''}>
            <option value="">Any status</option>
            {PROJECT_STATUSES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <button className={pages.button} type="submit">
          Filter
        </button>
        {filtered ? (
          <Link className={pages.quietLink} href="/collections">
            Clear filters
          </Link>
        ) : null}
      </form>

      <p className={pages.meta} role="status">
        {filtered ? `${plural(shown.length, 'cabinet')} of ${all.length}` : plural(all.length, 'cabinet')}
      </p>

      {shown.length === 0 ? (
        <EmptyState>{filtered ? 'No cabinet matches these filters.' : 'No cabinet is open yet.'}</EmptyState>
      ) : (
        <div className={pages.cabinets}>
          {shown.map((project) => (
            <CabinetCard
              key={project.slug}
              href={`/work/${project.slug}`}
              title={project.title}
              meta={[labelFor(PROJECT_STATUSES, project.status), project.period ? formatPeriod(project.period) : '']}
              summary={project.summary}
              tags={project.discipline.map((value) => labelFor(DISCIPLINES, value))}
            />
          ))}
        </div>
      )}
    </>
  )
}
