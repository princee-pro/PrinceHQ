import Link from 'next/link'

import { Band, PageOpening } from '@/components/learning'
import { CountRows, NumberRows } from '@/components/numbers/NumberRows'
import styles from '@/components/numbers/numbers.module.css'
import { plural } from '@/content/format'
import { countNumbers, listAbsentNumbers, listNumbers } from '@/server/public-data'

import { shared } from '../_components/shared'

export const revalidate = 60

export const generateMetadata = () => shared('/numbers', { title: 'Every number, with its proof', description: 'Each number on this site: what it counts, the document it comes from, the day it was counted, and whether you can check it yourself.' })

/** Every number the site states (ADR-0047): counted now, measured elsewhere, and the ones that are not given. */
export default async function NumbersPage() {
  const [counts, groups, absent] = await Promise.all([countNumbers(), listNumbers(), listAbsentNumbers()])
  const claims = groups.flatMap((group) => group.claims)
  const open = claims.filter(({ sourceUrl }) => sourceUrl).length
  return (
    <>
      <PageOpening
        trail={[]}
        title="Every number, with its proof."
        lede={claims.length > 0 ? `A number without a source does not appear on this site. ${open > 0 ? `${open} of the ${claims.length} measured ones can be checked by you. ` : ''}Where the document is private, it says so.` : 'A number without a source does not appear on this site.'}
      />
      <Band id="counted" title="Counted just now" tone="raised" lede="The site counts these itself, from its public records, each time the page is made.">
        <CountRows counts={counts} />
      </Band>
      {groups.length > 0 ? (
        <Band id="measured" title="Measured in a project" surface="paper" lede={`${plural(claims.length, 'number')} from reports, repositories and files. They were true on the day they were counted.`}>
          {groups.map((group) => (
            <section key={group.href} className={styles.group} aria-label={group.title}>
              <h3>
                <Link href={group.href}>{group.title}</Link>
              </h3>
              <NumberRows
                claims={group.claims}
                places={group.places.map((place) => (
                  <Link key={place.href} href={place.href}>
                    {place.title}
                  </Link>
                ))}
              />
            </section>
          ))}
        </Band>
      ) : null}
      {absent.length > 0 ? (
        <Band id="absent" title="Numbers you will not find" surface="paper" tone="linen" lede="Some numbers would look good here. I leave them out, and this is why.">
          <dl className={styles.absent}>
            {absent.map((row) => (
              <div key={row.what}>
                <dt>{row.what}</dt>
                <dd>{row.why}</dd>
              </div>
            ))}
          </dl>
        </Band>
      ) : null}
    </>
  )
}
