import { Fragment, type ReactNode } from 'react'

import { AxiisBand, Bench, ContactBand, Desk, FxilBand, HomeHero, Method, RecordBand } from '@/components/home'
import { TourDoors } from '@/components/tours/TourDoors'
import { StructuredData, VisuallyHidden } from '@/components/studio'
import { bandProject, type HomeSection } from '@/content/home'
import { programmesByCompletion } from '@/content/record'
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
  type PublicHomeProject,
  studiesOf,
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

/** "On my desk now" shows three projects. */
const DESK_LIMIT = 3

/** The featured projects in the owner's order, or the flagship tier when there are none. */
function deskProjects(projects: PublicHomeProject[], featured: readonly string[]): PublicHomeProject[] {
  const bySlug = new Map(projects.map((project) => [project.slug, project]))
  const chosen = featured.length > 0 ? featured.flatMap((slug) => bySlug.get(slug) ?? []) : projects.filter((project) => project.tier === 'flagship')
  return chosen.slice(0, DESK_LIMIT)
}

/**
 * The homepage (S2, docs/design/reference/home.html): the sections the
 * owner made visible, in the owner's order (the `home` global). Every
 * section reads published, public records only, and a section with nothing
 * to show is left out.
 */
export default async function HomePage() {
  const base = siteUrl()
  const home = await getHome()
  const shows = (section: HomeSection) => home.sections.includes(section)
  const needsProjects = shows('desk') || shows('axiis') || shows('fxil') || shows('bench')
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
  const desk = deskProjects(
    projects,
    home.featuredProjects.map((project) => project.slug),
  )
  const axiis = bandProject(projects, 'axiis')
  const fxil = bandProject(projects, 'fxil')
  const princehq = bandProject(projects, 'princehq')
  const bench = projects.filter((project) => project === princehq || (project.gallery === 'collection' && project.tier !== 'lab'))
  const record = { education: studiesOf(education, credentials.programs), experience, programmes: programmesByCompletion(credentials.programs) }
  const hasRecord = record.education.length + record.experience.length + record.programmes.length > 0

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
    tours: () => (tours.length > 0 ? <TourDoors tours={tours} /> : null),
    desk: () => (desk.length > 0 ? <Desk projects={desk} /> : null),
    axiis: () => (axiis ? <AxiisBand project={axiis} /> : null),
    fxil: () => (fxil ? <FxilBand project={fxil} /> : null),
    bench: () => (bench.length > 0 ? <Bench bench={home.bench} projects={bench} /> : null),
    method: () => (home.method ? <Method method={home.method} /> : null),
    record: () => (hasRecord ? <RecordBand {...record} note={home.recordNote} /> : null),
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
