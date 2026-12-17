import { Fragment, type ReactNode } from 'react'

import {
  ArrowLink,
  CapabilityMap,
  ContactBlock,
  FeatureEntry,
  FocusStrip,
  Hero,
  type PreviewRow,
  RecordPreview,
  Section,
  SectionHead,
  Showcase,
  VisuallyHidden,
} from '@/components/studio'
import { type HomeSection, identityOf, showcaseExhibit } from '@/content/home'
import { CREDENTIAL_KINDS, labelFor } from '@/content/options'
import { channelAvailability } from '@/server/correspondence/channels'
import {
  getContactPublic,
  getHome,
  getProfile,
  getSiteSettings,
  getWings,
  listCapabilities,
  listCredentialsGrouped,
  listEducation,
  listExperience,
  listShowcaseProjects,
} from '@/server/public-data'

import { FALLBACK_SITE_NAME, Frame } from './_components/frame'
import styles from './page.module.css'

// Static generation, regenerated on demand by the publish hooks and otherwise
// after 60 seconds. `expireTime` (next.config.ts) is the 300-second hard
// ceiling for withdrawals (ADR-0008 R3, ADR-0010 D2).
export const revalidate = 60

/** At most this many showcases, record rows and credentials: a preview, not a list. */
const SHOWCASE_LIMIT = 4
const PREVIEW_LIMIT = 4

/**
 * The homepage (S1 section 7): the sections the owner made visible, in the
 * owner's order (the `home` global). Every section reads published, public
 * records only, and a section with nothing to show is left out.
 */
export default async function HomePage() {
  const home = await getHome()
  const shows = (section: HomeSection) => home.sections.includes(section)
  const [profile, settings, wings, contact, channels, projects, capabilities, experience, education, credentials] =
    await Promise.all([
      getProfile(),
      getSiteSettings(),
      getWings(),
      getContactPublic(),
      shows('contact') ? channelAvailability() : Promise.resolve({ email: false, whatsapp: false }),
      shows('flagships') || shows('feature')
        ? listShowcaseProjects(home.featuredProjects.map((project) => project.slug))
        : Promise.resolve([]),
      shows('capabilities') ? listCapabilities() : Promise.resolve([]),
      shows('record') ? listExperience() : Promise.resolve([]),
      shows('record') ? listEducation() : Promise.resolve([]),
      shows('credentials') ? listCredentialsGrouped() : Promise.resolve({ programs: [], standalone: [] }),
    ])

  const name = profile?.name ?? settings?.ownerName ?? FALLBACK_SITE_NAME

  // Each project takes the identity of the exhibit it shows. The first
  // PrinceHQ project is the featured entry; the others are showcases.
  const placed = projects.map((project) => {
    const exhibitKey = showcaseExhibit(project.exhibits)
    return { project, exhibitKey, identity: identityOf(exhibitKey) }
  })
  const feature = placed.find((entry) => entry.identity === 'princehq') ?? null
  const flagships = placed.filter((entry) => entry !== feature).slice(0, SHOWCASE_LIMIT)

  const recordRows: PreviewRow[] = [
    ...experience.slice(0, PREVIEW_LIMIT).map((entry) => ({
      id: `experience-${entry.slug ?? entry.role}`,
      label: 'Experience',
      title: entry.role,
      detail: entry.organization?.name ?? null,
      href: entry.slug ? `/record/${entry.slug}` : null,
    })),
    ...education.slice(0, PREVIEW_LIMIT).map((entry) => ({
      id: `education-${entry.slug ?? entry.title}`,
      label: 'Education',
      title: entry.title,
      detail: entry.institution?.name ?? entry.programme,
      href: entry.slug ? `/record/${entry.slug}` : null,
    })),
  ]

  const credentialRows: PreviewRow[] = credentials.programs.slice(0, PREVIEW_LIMIT).map((program) => ({
    id: `credential-${program.id}`,
    label: labelFor(CREDENTIAL_KINDS, program.kind) || 'Credential',
    title: program.title,
    detail: program.issuer?.name ?? null,
    href: program.exhibit && program.slug ? `/archive/${program.slug}` : null,
    verifyUrl: program.verificationUrl,
  }))

  const render: Record<HomeSection, () => ReactNode> = {
    hero: () => (
      <Hero
        name={name}
        positioning={home.positioning ?? profile?.positioningLine ?? null}
        description={home.description}
        primaryAction={home.primaryAction}
        secondaryAction={home.secondaryAction}
        portrait={home.portrait}
      />
    ),
    focus: () => <FocusStrip items={home.focusItems} />,
    flagships: () =>
      flagships.length > 0 ? (
        <Section labelledBy="flagships-title" reveal={false}>
          <SectionHead id="flagships-title" eyebrow="Selected work" title="Flagships" lede={wings.work.intro} />
          <div className={styles.showcases}>
            {flagships.map((entry, index) => (
              <Showcase
                key={entry.project.slug}
                project={entry.project}
                exhibitKey={entry.exhibitKey}
                identity={entry.identity}
                index={index + 1}
                mirrored={index % 2 === 1}
              />
            ))}
          </div>
          <p className={styles.more}>
            <ArrowLink href="/work">All flagships</ArrowLink>
          </p>
        </Section>
      ) : null,
    feature: () =>
      feature ? (
        <Section labelledBy="feature-title" raised ruled reveal={false}>
          <FeatureEntry project={feature.project} exhibitKey={feature.exhibitKey} titleId="feature-title" />
        </Section>
      ) : null,
    capabilities: () =>
      capabilities.length > 0 ? (
        <Section surface="paper" labelledBy="capabilities-title">
          <SectionHead
            id="capabilities-title"
            eyebrow="Disciplines"
            title="Capabilities"
            lede="Each discipline links to the published projects and credentials that support it."
          />
          <CapabilityMap capabilities={capabilities} />
        </Section>
      ) : null,
    record: () =>
      recordRows.length > 0 ? (
        <Section labelledBy="record-title">
          <SectionHead id="record-title" eyebrow="Experience and education" title="Record" lede={wings.record.intro} />
          <RecordPreview rows={recordRows} />
          <p className={styles.more}>
            <ArrowLink href="/record">Read the full record</ArrowLink>
          </p>
        </Section>
      ) : null,
    credentials: () =>
      credentialRows.length > 0 ? (
        <Section surface="paper" labelledBy="credentials-title">
          <SectionHead id="credentials-title" eyebrow="Programmes" title="Credentials" lede={wings.archive.intro} />
          <RecordPreview rows={credentialRows} />
          <p className={styles.more}>
            <ArrowLink href="/archive">All credentials</ArrowLink>
          </p>
        </Section>
      ) : null,
    contact: () => (
      <Section labelledBy="contact-title" ruled>
        <ContactBlock
          titleId="contact-title"
          intro={wings.correspondence.intro}
          openTo={contact.openTo}
          channels={channels}
          bookingUrl={contact.bookingUrl}
          bookingLabel={contact.bookingLabel}
          timezoneLabel={contact.timezoneLabel}
        />
      </Section>
    ),
  }

  return (
    <Frame section="home" path="/" bleed>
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
