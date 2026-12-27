import { Fragment, type ReactNode } from 'react'

import { AxiisBand, Bench, ContactBand, Doors, FxilBand, HomeHero, Method, RecordBand, Sides } from '@/components/home'
import { StructuredData, VisuallyHidden } from '@/components/studio'
import { plural } from '@/content/format'
import { bandProject, type HomeSection } from '@/content/home'
import { byStart, type RecordBar, shortName, shortTitle } from '@/content/record-line'
import { siteUrl } from '@/content/site-url'
import {
  getContactPublic,
  getHome,
  getProfile,
  getProfiles,
  getSiteSettings,
  listCredentialsGrouped,
  listEducation,
  listExperience,
  listHomeProjects,
  listTours,
  type PublicAction,
  type PublicEducation,
  type PublicExperience,
  type PublicHomeProject,
  type PublicProgram,
} from '@/server/public-data'

import { FALLBACK_SITE_NAME, Frame } from './_components/frame'
import { shared } from './_components/shared'

// Static generation, regenerated on demand by the publish hooks and otherwise
// after 60 seconds. `expireTime` (next.config.ts) is the 300-second hard
// ceiling for withdrawals (ADR-0008 R3, ADR-0010 D2).
export const revalidate = 60

/** Who he is and what he does, as a search result shows it. */
export async function generateMetadata() {
  const [settings, profile] = await Promise.all([getSiteSettings(), getProfile()])
  const name = settings?.ownerName ?? profile?.name
  return shared('/', name && profile?.title ? { title: { absolute: `${name}, ${profile.title}` } } : {})
}

/** Roles, schools and programmes with their periods, in the order they began. What has no period cannot stand on the line. */
function barsOf(experience: PublicExperience[], education: PublicEducation[], programmes: PublicProgram[]): RecordBar[] {
  const bars: (Omit<RecordBar, 'period'> & { period: RecordBar['period'] | null })[] = [
    ...experience.map((entry) => ({ key: `role-${entry.slug ?? entry.role}`, kind: 'work' as const, name: entry.organization ? shortName(entry.organization.name) : entry.role, detail: entry.organization ? entry.role : null, href: entry.slug ? `/experience/${entry.slug}` : null, period: entry.period })),
    ...education.map((entry) => ({ key: `school-${entry.slug ?? entry.title}`, kind: 'school' as const, name: entry.institution ? shortName(entry.institution.name) : entry.title, detail: entry.institution ? entry.title : null, href: entry.slug ? `/education/${entry.slug}` : null, period: entry.period })),
    ...programmes.map((entry) => ({ key: `programme-${entry.id}`, kind: 'training' as const, name: shortTitle(entry.title), detail: entry.issuer && !entry.title.startsWith(entry.issuer.name) ? entry.issuer.name : entry.courses.length > 0 ? plural(entry.courses.length, 'course') : null, href: entry.exhibit && entry.slug ? `/credentials/${entry.slug}` : null, period: entry.period })),
  ]
  return bars.flatMap((bar) => (bar.period ? [{ ...bar, period: bar.period }] : [])).sort(byStart)
}

/** The projects he chose come first, in his order; the two flagships have sections of their own. */
function othersOf(projects: PublicHomeProject[], chosen: readonly string[]): PublicHomeProject[] {
  const others = projects.filter((project) => project.gallery === 'collection' && project.standing !== 'design')
  const designs = projects.filter((project) => project.gallery === 'collection' && project.standing === 'design')
  const first = chosen.flatMap((slug) => others.find((project) => project.slug === slug) ?? [])
  return [...first, ...others.filter((project) => !first.includes(project)), ...designs]
}

/**
 * The homepage (ADR-0049): the sections the owner made visible, in the
 * owner's order (the `home` global). Every
 * section reads published, public records only, and a section with nothing
 * to show is left out.
 */
export default async function HomePage() {
  const base = siteUrl()
  const home = await getHome()
  const shows = (section: HomeSection) => home.sections.includes(section)
  const needsProjects = shows('axiis') || shows('fxil') || shows('bench')
  const [profile, settings, contact, profiles, projects, experience, education, credentials, tours] = await Promise.all([
    getProfile(),
    getSiteSettings(),
    getContactPublic(),
    shows('contact') || base ? getProfiles() : Promise.resolve([]),
    needsProjects ? listHomeProjects() : Promise.resolve([]),
    shows('record') ? listExperience() : Promise.resolve([]),
    shows('record') ? listEducation() : Promise.resolve([]),
    shows('record') ? listCredentialsGrouped() : Promise.resolve({ programs: [], standalone: [] }),
    shows('tours') ? listTours() : Promise.resolve([]),
  ])

  const name = profile?.name ?? settings?.ownerName ?? FALLBACK_SITE_NAME
  const actions = [home.primaryAction, home.secondaryAction].filter((action): action is PublicAction => action !== null)
  const axiis = bandProject(projects, 'axiis')
  const fxil = bandProject(projects, 'fxil')
  const others = othersOf(projects, home.featuredProjects.map((project) => project.slug))
  const bars = barsOf(experience, education, credentials.programs)

  const render: Record<HomeSection, () => ReactNode> = {
    hero: () => (
      <HomeHero
        name={name}
        title={profile?.title ?? null}
        location={profile?.location ?? null}
        lede={home.heroLede ?? home.positioning ?? profile?.positioningLine ?? null}
        actions={actions}
        portrait={home.portrait}
      />
    ),
    sides: () => (home.sides ? <Sides sides={home.sides} /> : null),
    tours: () => (tours.length > 0 ? <Doors tours={tours} /> : null),
    axiis: () => (axiis ? <AxiisBand project={axiis} /> : null),
    fxil: () => (fxil ? <FxilBand project={fxil} /> : null),
    bench: () => (others.length > 0 ? <Bench bench={home.bench} projects={others} /> : null),
    method: () => (home.method ? <Method method={home.method} /> : null),
    record: () => (bars.length > 0 ? <RecordBand bars={bars} heading={home.recordHeading} note={home.recordNote} /> : null),
    contact: () => (
      <ContactBand
        heading={home.contactHeading}
        channels={contact.channels}
        bookingUrl={contact.bookingUrl}
        bookingLabel={contact.bookingLabel}
        profiles={profiles.filter((link) => link.placements.includes('contact'))}
      />
    ),
  }

  return (
    <Frame section="home" bleed>
      {/* Who and what this is, in the terms of schema.org: only what the page itself says (ADR-0032). */}
      {base ? (
        <StructuredData
          data={{
            '@graph': [
              { '@type': 'WebSite', '@id': `${base}/#site`, name: settings?.siteName ?? FALLBACK_SITE_NAME, url: base, description: settings?.description ?? undefined, inLanguage: 'en', publisher: { '@id': `${base}/#person` } },
              {
                '@type': 'Person',
                '@id': `${base}/#person`,
                name: settings?.ownerName ?? name,
                url: base,
                jobTitle: profile?.title ?? undefined,
                homeLocation: profile?.location ? { '@type': 'Place', name: profile.location } : undefined,
                sameAs: profiles.filter((link) => link.placements.length > 0).map((link) => link.url),
              },
            ],
          }}
        />
      ) : null}
      {/* One h1 on every page: the hero's, or this one when the owner hides the hero. */}
      {shows('hero') ? null : (
        <h1>
          <VisuallyHidden>{name}</VisuallyHidden>
        </h1>
      )}
      {home.sections.map((section) => (
        <Fragment key={section}>{render[section]()}</Fragment>
      ))}
    </Frame>
  )
}
