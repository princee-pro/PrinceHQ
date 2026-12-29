import { Fragment, type ReactNode } from 'react'

import { Capabilities, capabilitiesOf, Contact, Experience, Introduction, Projects, Recent, Research, Study } from '@/components/home'
import { StructuredData, VisuallyHidden } from '@/components/studio'
import type { HomeSection } from '@/content/home'
import { WITH_RESULTS, WITHOUT_RESULTS } from '@/content/research'
import { siteUrl } from '@/content/site-url'
import { groupSkills } from '@/content/skill-groups'
import {
  getAbout,
  getContactPublic,
  getHome,
  getProfile,
  getProfiles,
  getSiteSettings,
  listCredentialsGrouped,
  listEducation,
  listExperience,
  listHomeProjects,
  listNotes,
  listPublications,
  listSkills,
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

/** The projects he chose come first, in his order; then what is built. A proposed design is never put beside them. */
function othersOf(projects: PublicHomeProject[], chosen: readonly string[]): PublicHomeProject[] {
  const built = projects.filter((project) => project.gallery === 'collection' && project.stage !== 'proposed')
  const first = chosen.flatMap((slug) => built.find((project) => project.slug === slug) ?? [])
  return [...first, ...built.filter((project) => !first.includes(project))].slice(0, 4)
}

/**
 * The homepage (ADR-0050): the sections the owner made visible, in his order
 * (the `home` global). Every section reads published, public records only,
 * and a section with nothing to show is left out.
 */
export default async function HomePage() {
  const base = siteUrl()
  const [home, profile, settings, about, contact, profiles, projects, publications, notes, skills, experience, education, credentials] = await Promise.all([
    getHome(),
    getProfile(),
    getSiteSettings(),
    getAbout(),
    getContactPublic(),
    getProfiles(),
    listHomeProjects(),
    listPublications(),
    listNotes(),
    listSkills(),
    listExperience(),
    listEducation(),
    listCredentialsGrouped(),
  ])

  const name = settings?.ownerName ?? profile?.name ?? FALLBACK_SITE_NAME
  const actions = [home.primaryAction, home.secondaryAction].filter((action): action is PublicAction => action !== null)
  const major = projects.filter((project) => project.gallery === 'flagship')
  const others = othersOf(projects, home.featuredProjects.map((project) => project.slug))
  const found = publications.filter((item) => WITH_RESULTS.includes(item.kind) && item.progress === 'complete')
  const lighter = publications.filter((item) => !found.includes(item) && !WITHOUT_RESULTS.includes(item.kind))
  const areas = capabilitiesOf(groupSkills(skills), projects)
  // Programmes stand in their own column, so the schools are listed without them.
  const studies = studiesOf(education, [])

  const render: Record<HomeSection, () => ReactNode> = {
    hero: () => (
      <Introduction
        name={name}
        profile={profile}
        lede={home.heroLede ?? home.positioning ?? profile?.positioningLine ?? null}
        actions={actions}
        portrait={home.portrait}
        profiles={profiles.filter((link) => link.placements.includes('header'))}
        languages={about?.languages ?? []}
        research={publications.length > 0}
      />
    ),
    bench: () => (major.length + others.length > 0 ? <Projects heading={home.bench.heading} lede={home.bench.lede} major={major} others={others} total={projects.length} /> : null),
    research: () => (found.length > 0 ? <Research items={found.slice(0, 3)} /> : null),
    capabilities: () => (areas.length > 0 ? <Capabilities areas={areas} /> : null),
    record: () => (experience.length > 0 ? <Experience roles={experience} heading={home.recordHeading} note={home.recordNote} /> : null),
    credentials: () => (studies.length + credentials.programs.length > 0 ? <Study studies={studies} programmes={credentials.programs} /> : null),
    recent: () => <Recent notes={notes} publications={lighter} />,
    contact: () => <Contact heading={home.contactHeading} contact={contact} profiles={profiles.filter((link) => link.placements.includes('contact'))} />,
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
      {home.sections.includes('hero') ? null : (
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
