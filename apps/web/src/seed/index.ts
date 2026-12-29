import { existsSync } from 'node:fs'
import path from 'node:path'

import config from '@payload-config'
import { getPayload, type CollectionSlug, type Payload, type RequiredDataFromCollectionSlug, type Where } from 'payload'
import sharp from 'sharp'

import { DEFAULT_SECTIONS } from '@/content/home'
import { EXHIBIT_NAMES } from '@/content/exhibit-names'
import { FILES_STATIC_DIR } from '@/content/materials'
import { MEDIA_STATIC_DIR } from '@/content/media'

import { endpointId, PRODUCTION_ENDPOINT_ID } from '../../scripts/check-env.mjs'
import { refuseNonSyntheticDatabase, SEED_OWNER_NAME, SEED_SITE_NAME, SeedRefused } from './guard'

// `pnpm seed` (repository root): synthetic demo content for local development.
// Every value is invented and labelled as such; nothing describes the owner.
// Idempotent: records are matched by slug, title or role and updated in place.
//
// P1-01 cases: a public published flagship, a private flagship, a draft, a
// program with a private course, and a public project linked to a private
// skill and a private organization.
// P2-01 cases (task section 7): every wing and every block type. One flagship
// with every block, a programme with three public courses, two experience
// entries of different engagement types, one education entry with modules,
// two notes, three decision records, wing intros, and the section 10 globals
// (Contact with the test values the smoke test looks for, Profiles, About).
// P2-03 cases: an `order` on every record entry and project, a tool beside
// the skills, and an education entry with the status "attended". The record
// entries show their dates (ADR-0018); projects keep theirs, so tests can
// prove that no project's date is ever rendered.
// S4 cases (ADR-0019): projects in two categories, of three kinds, with a
// drawing and a question; one without a status; a skill in two CV groups; a
// programme also listed under Education; every contact channel turned on.
//
// S2 cases: the homepage's fields (a profile title, each
// project's tagline, state note and headline, the homepage's band copy), a
// plain shape in the portrait slot, and two synthetic certificate
// images: one on a public course, one on a private course whose image must
// never be served.
//
// ADR-0013: before writing anything, the seed refuses a database that holds
// non-synthetic content (src/seed/guard.ts).

const quiet = { context: { disableRevalidate: true } } as const
const published = { _status: 'published', verification: 'unverified' } as const

// The seeded private contact values. scripts/smoke-test.ps1 fails if any GET
// response contains either.
const SEED_CONTACT = { publicEmail: 'curator@example.invalid', whatsappNumber: '250700000000' } as const

function refuseProduction(): void {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('seed refused: NODE_ENV is production')
  }
  for (const name of ['DATABASE_URL', 'DATABASE_URL_UNPOOLED']) {
    if (endpointId(process.env[name]) === PRODUCTION_ENDPOINT_ID) {
      throw new Error(`seed refused: ${name} points at the Neon production branch`)
    }
  }
}

function paragraph(text: string) {
  return {
    type: 'paragraph',
    version: 1,
    format: '',
    indent: 0,
    direction: 'ltr',
    textFormat: 0,
    textStyle: '',
    children: [{ type: 'text', version: 1, text, format: 0, style: '', mode: 'normal', detail: 0 }],
  }
}

/** Paragraphs; one that begins with "## " is a heading. */
function richText(...paragraphs: string[]) {
  const node = (text: string) => (text.startsWith('## ') ? { ...paragraph(text.slice(3)), type: 'heading', tag: 'h2' as const } : paragraph(text))
  return {
    root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: paragraphs.map(node) },
  } as const
}

const FILLER = 'This synthetic sentence stands where an argument would be, so that the page can be judged at a real length.'
const filler = (sentences: number) => Array.from({ length: sentences }, () => FILLER).join(' ')

const bySlug = (slug: string): Where => ({ slug: { equals: slug } })

/** The first day of a month ("2024-03") or a year ("2024"), as Payload stores dates. */
const on = (when: string) => new Date(`${when.length === 4 ? `${when}-01` : when}-01T00:00:00.000Z`).toISOString()

async function upsert<S extends CollectionSlug>(
  payload: Payload,
  collection: S,
  where: Where,
  data: RequiredDataFromCollectionSlug<S>,
  options: { draft?: boolean } = {},
): Promise<number> {
  const existing = await payload.find({ collection, where, limit: 1, depth: 0, draft: true, pagination: false })
  const found = existing.docs[0] as { id: number } | undefined
  const draft = options.draft === true
  // The Local API's overloads cannot be resolved for a generic slug; the data is typed by the caller.
  const write = found
    ? payload.update({ collection, id: found.id, data: data as never, draft, ...quiet })
    : payload.create({ collection, data: data as never, draft: draft as true, ...quiet })
  return ((await write) as { id: number }).id
}

/** One block of each of the ten types (P2-01 section 3), all synthetic. */
function everyBlock() {
  return [
    {
      blockType: 'narrative' as const,
      heading: 'The problem (synthetic)',
      body: richText(
        'This narrative block is seed data. It shows a drop cap, a measure of about seventy characters and a pull quote.',
        'A second paragraph, so the measure and the rhythm can be judged. Nothing here describes a real project.',
      ),
      dropCap: true,
      pullQuote: 'A synthetic pull quote, set beside the text.',
    },
    {
      blockType: 'specimen' as const,
      heading: 'Specimen (synthetic)',
      specimenId: 'DEMO-EX-001',
      rows: [{ label: 'Catalogue', value: 'Seed data (synthetic)' }],
    },
    {
      blockType: 'diagram' as const,
      heading: 'Architecture (synthetic)',
      title: 'Demo system diagram (synthetic)',
      description: 'A synthetic three-layer system: two interfaces, a service and a store.',
      graph: {
        nodes: [
          { id: 'web', label: 'Web interface', group: 'Interface' },
          { id: 'admin', label: 'Admin interface', group: 'Interface' },
          { id: 'service', label: 'Content service', group: 'Service' },
          { id: 'store', label: 'Record store', group: 'Data' },
        ],
        edges: [
          { from: 'web', to: 'service', label: 'reads' },
          { from: 'admin', to: 'service', label: 'writes' },
          { from: 'service', to: 'store', label: null },
        ],
      },
    },
    {
      blockType: 'pipeline' as const,
      heading: 'Stages (synthetic)',
      stages: [
        { name: 'Collect', status: 'done' as const, description: 'Synthetic stage one.' },
        { name: 'Shape', status: 'in-progress' as const, description: 'Synthetic stage two.' },
        { name: 'Publish', status: 'planned' as const },
        { name: 'Automate', status: 'not-authorised' as const, description: 'Waiting for an owner decision (synthetic).' },
      ],
    },
    {
      blockType: 'principles' as const,
      heading: 'Principles (synthetic)',
      items: [
        { statement: 'One record, many views.', rationale: 'A synthetic rationale.' },
        { statement: 'Nothing private by accident.', rationale: 'Another synthetic rationale.' },
      ],
    },
    // Two technical diagrams (ADR-0050). The headings and captions are seed text.
    {
      blockType: 'interfaceStudy' as const,
      heading: 'Diagram: a system (seed)',
      exhibitKey: 'diagram-axiis-system',
      caption: 'Seed data: an interfaceStudy block showing the diagram-axiis-system exhibit.',
    },
    {
      blockType: 'interfaceStudy' as const,
      heading: 'Diagram: a path (seed)',
      exhibitKey: 'diagram-fxil-path',
      caption: 'Seed data: an interfaceStudy block showing the diagram-fxil-path exhibit.',
    },
    {
      blockType: 'metrics' as const,
      heading: 'Figures (synthetic)',
      items: [
        { value: 3, unit: 'layers', label: 'Demo layers (synthetic)', source: 'https://example.com/demo-source' },
        { value: 42, label: 'Demo count (synthetic)', source: 'Seed data, src/seed/index.ts' },
        { value: 7, label: 'Demo days (synthetic)', source: 'A synthetic report', link: 'https://example.com/report', countedOn: '2026-01-15T00:00:00.000Z' },
      ],
    },
    {
      blockType: 'evidence' as const,
      heading: 'Evidence (synthetic)',
      items: [
        { label: 'Demo repository (synthetic)', url: 'https://example.com/repo', kind: 'repository' as const },
        { label: 'Demo decision record (synthetic)', url: '/colophon#demo-adr-0001', kind: 'decision-record' as const },
      ],
    },
    {
      blockType: 'timeline' as const,
      heading: 'Milestones (synthetic)',
      entries: [
        { date: on('2024-03'), precision: 'month' as const, title: 'Started (synthetic)' },
        { date: on('2024-09'), precision: 'month' as const, title: 'First prototype (synthetic)', description: 'Synthetic.' },
        { date: on('2025'), precision: 'year' as const, title: 'Alpha (synthetic)' },
      ],
    },
  ]
}

async function seedCollections(payload: Payload): Promise<void> {
  const byTitle = (title: string): Where => ({ title: { equals: title } })
  const byName = (name: string): Where => ({ name: { equals: name } })

  const publicOrg = await upsert(payload, 'organizations', byName('Example Lab (synthetic)'), {
    name: 'Example Lab (synthetic)',
    website: 'https://example.com',
    visibility: 'public',
    ...published,
  })
  const studioOrg = await upsert(payload, 'organizations', byName('Example Studio (synthetic)'), {
    name: 'Example Studio (synthetic)',
    website: 'https://example.com/studio',
    visibility: 'public',
    ...published,
  })
  const universityOrg = await upsert(payload, 'organizations', byName('Example University (synthetic)'), {
    name: 'Example University (synthetic)',
    website: 'https://example.com/university',
    visibility: 'public',
    ...published,
  })
  const privateOrg = await upsert(payload, 'organizations', byName('Confidential Client (synthetic)'), {
    name: 'Confidential Client (synthetic)',
    visibility: 'private',
    internalNotes: 'Synthetic private organization: must never appear on the public site.',
    ...published,
  })

  const skillA = await upsert(payload, 'skills', bySlug('demo-skill-systems'), {
    name: 'Demo Skill: Systems (synthetic)',
    slug: 'demo-skill-systems',
    discipline: 'software-engineering',
    groups: ['software', 'cloud-devops'],
    visibility: 'public',
    ...published,
  })
  const skillB = await upsert(payload, 'skills', bySlug('demo-skill-models'), {
    name: 'Demo Skill: Models (synthetic)',
    slug: 'demo-skill-models',
    discipline: 'ai-systems',
    groups: ['ai-ml'],
    visibility: 'public',
    ...published,
  })
  const skillC = await upsert(payload, 'skills', bySlug('demo-skill-pipelines'), {
    name: 'Demo Skill: Pipelines (synthetic)',
    slug: 'demo-skill-pipelines',
    discipline: 'data-engineering',
    visibility: 'public',
    ...published,
  })
  const privateSkill = await upsert(payload, 'skills', bySlug('demo-skill-private'), {
    name: 'Demo Private Skill (synthetic)',
    slug: 'demo-skill-private',
    discipline: 'research',
    visibility: 'private',
    ...published,
  })
  await upsert(payload, 'skills', bySlug('demo-tool-editor'), {
    name: 'Demo Tool: Editor (synthetic)',
    slug: 'demo-tool-editor',
    discipline: 'software-engineering',
    kind: 'tool',
    visibility: 'public',
    ...published,
  })

  // Wing A: flagships. The first one carries every block type.
  const flagship = await upsert(payload, 'projects', bySlug('demo-public-flagship'), {
    title: 'Demo Flagship (synthetic)',
    order: 1,
    slug: 'demo-public-flagship',
    cvLine: 'A synthetic sentence for a synthetic CV.',
    gallery: 'flagship',
    tier: 'flagship',
    status: 'prototype',
    category: 'software-engineering',
    nature: 'independent-engineering',
    figure: 'strata',
    question: 'What does a synthetic flagship look like when every block is used?',
    discipline: ['software-engineering', 'ai-systems'],
    role: 'Designer and builder (synthetic)',
    startDate: on('2024-03'),
    periodPrecision: 'month',
    summary: 'A synthetic flagship project for local development. Not real content.',
    tagline: 'A synthetic research system, seeded for the homepage (synthetic).',
    stateNote: 'Paused for a synthetic reason',
    headline: 'A synthetic laboratory that distrusts its own numbers.',
    parts: [
      { name: 'Synthetic quotes', standing: 'design', text: 'A synthetic first room.' },
      { name: 'Synthetic clocks', standing: 'runs', text: 'A synthetic second room.' },
    ],
    body: richText(
      'This record is seed data. It exists so the public pages have something to render.',
      'It is published and public, so anonymous visitors may see it.',
    ),
    skills: [skillA, skillB],
    stack: [skillA, skillC],
    organizations: [publicOrg],
    links: [
      { label: 'Demo repository (synthetic)', url: 'https://example.com/repo', kind: 'repository' },
      { label: 'Demo documentation (synthetic)', url: 'https://example.com/docs', kind: 'documentation' },
    ],
    blocks: everyBlock(),
    visibility: 'public',
    sources: 'Synthetic: no source.',
    internalNotes: 'Synthetic internal note: must never appear on the public site.',
    ...published,
  })
  await upsert(payload, 'projects', bySlug('demo-flagship-two'), {
    title: 'Demo Flagship Two (synthetic)',
    order: 2,
    slug: 'demo-flagship-two',
    gallery: 'flagship',
    tier: 'flagship',
    status: 'in-development',
    category: 'ai-ml',
    nature: 'independent-engineering',
    figure: 'gate',
    discipline: ['data-engineering'],
    startDate: on('2023-05'),
    endDate: on('2024-01'),
    periodPrecision: 'month',
    summary: 'A second synthetic flagship, so the Work wing shows more than one entrance.',
    role: 'Founder and architect (synthetic)',
    tagline: 'A synthetic personal system that asks before it acts.',
    stateNote: 'In active synthetic development',
    headline: 'The synthetic system asks before it acts.',
    stack: [skillA, skillB, skillC],
    blocks: [
      {
        blockType: 'narrative',
        heading: 'Overview (synthetic)',
        body: richText('A short synthetic narrative for the second flagship.'),
      },
      // S1: the homepage showcases take their visual from these exhibits.
      {
        blockType: 'interfaceStudy',
        heading: 'Diagram: a message (seed)',
        exhibitKey: 'diagram-axiis-message',
        caption: 'Seed data: an interfaceStudy block showing the diagram-axiis-message exhibit.',
      },
    ],
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'projects', bySlug('demo-flagship-three'), {
    title: 'Demo Flagship Three (synthetic)',
    order: 3,
    slug: 'demo-flagship-three',
    gallery: 'flagship',
    tier: 'flagship',
    status: 'concept',
    discipline: ['research'],
    startDate: on('2025'),
    periodPrecision: 'year',
    summary: 'A third synthetic flagship, with a year-precision period.',
    tagline: 'A synthetic site and control room, built in the open.',
    stateNote: 'In synthetic development',
    stack: [skillA],
    links: [{ label: 'Demo source (synthetic)', url: 'https://example.com/source', kind: 'repository' }],
    blocks: [
      {
        blockType: 'interfaceStudy',
        heading: 'Something to try (seed)',
        exhibitKey: 'princehq-reader',
        caption: 'Seed data: an interfaceStudy block showing the princehq-reader exhibit.',
      },
    ],
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'projects', bySlug('demo-private-flagship'), {
    title: 'Demo Private Flagship (synthetic)',
    order: 4,
    slug: 'demo-private-flagship',
    gallery: 'flagship',
    tier: 'flagship',
    status: 'concept',
    summary: 'Published but private: must never appear on the public site.',
    visibility: 'private',
    ...published,
  })
  await upsert(
    payload,
    'projects',
    bySlug('demo-draft'),
    {
      title: 'Demo Draft (synthetic)',
      slug: 'demo-draft',
      gallery: 'flagship',
      tier: 'flagship',
      status: 'concept',
      summary: 'Public but never published: must never appear on the public site.',
      visibility: 'public',
      verification: 'unverified',
      _status: 'draft',
    },
    { draft: true },
  )

  // Wing B: collections.
  await upsert(payload, 'projects', bySlug('demo-linked-private-skill'), {
    title: 'Demo Project With A Private Skill (synthetic)',
    order: 2,
    slug: 'demo-linked-private-skill',
    gallery: 'collection',
    tier: 'standard',
    category: 'software-engineering',
    nature: 'design-study',
    figure: 'state-machine',
    question: 'Which synthetic moves are allowed?',
    discipline: ['software-engineering'],
    startDate: on('2022-02'),
    endDate: on('2022-11'),
    periodPrecision: 'month',
    summary: 'Public, and linked to a private skill and a private organization that must not be shown.',
    stateNote: 'In use (synthetic)',
    stack: [skillA, privateSkill],
    skills: [skillA, privateSkill],
    organizations: [publicOrg, privateOrg],
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'projects', bySlug('demo-cabinet-data'), {
    title: 'Demo Data Cabinet (synthetic)',
    order: 1,
    slug: 'demo-cabinet-data',
    gallery: 'collection',
    tier: 'standard',
    status: 'completed',
    category: 'data-science',
    nature: 'research',
    figure: 'price-gaps',
    question: 'What do the missing synthetic weeks say?',
    discipline: ['data-engineering', 'ml-data-science'],
    startDate: on('2021'),
    endDate: on('2021'),
    periodPrecision: 'year',
    summary: 'A synthetic cabinet for the discipline and status filters.',
    stateNote: 'Delivered (synthetic)',
    skills: [skillC],
    stack: [skillC],
    organizations: [publicOrg],
    links: [{ label: 'Demo cabinet source (synthetic)', url: 'https://example.com/cabinet-source', kind: 'repository' }],
    visibility: 'public',
    ...published,
  })

  // Wing C: laboratory.
  await upsert(payload, 'projects', bySlug('demo-lab-idea'), {
    title: 'Demo Idea (synthetic)',
    order: 1,
    slug: 'demo-lab-idea',
    gallery: 'laboratory',
    labStatus: 'idea',
    tier: 'lab',
    status: 'concept',
    figure: 'cited-claim',
    category: 'data-science',
    question: 'Would a synthetic idea be worth building?',
    discipline: ['research'],
    summary: 'A synthetic idea on the laboratory bench.',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'projects', bySlug('demo-lab-experiment'), {
    title: 'Demo Experiment (synthetic)',
    order: 2,
    slug: 'demo-lab-experiment',
    gallery: 'laboratory',
    labStatus: 'experiment',
    tier: 'lab',
    status: 'prototype',
    figure: 'odd-cell',
    category: 'ai-ml',
    question: 'Does a synthetic experiment teach anything?',
    discipline: ['ai-systems'],
    startDate: on('2025-02'),
    periodPrecision: 'month',
    summary: 'A synthetic experiment, in progress.',
    visibility: 'public',
    ...published,
  })

  // Wing D: the archive. A programme with three public courses, one private
  // course, and a single credential whose ID stays hidden. S2: a certificate
  // image on a public course and one on the private course.
  const publicCertificate = await seedImage(payload, CERTIFICATE_ONE)
  const privateCertificate = await seedImage(payload, CERTIFICATE_PRIVATE)
  const program = await upsert(payload, 'credentials', byTitle('Demo Program (synthetic)'), {
    title: 'Demo Program (synthetic)',
    slug: 'demo-program',
    kind: 'program',
    issuer: publicOrg,
    status: 'in-progress',
    startedOn: on('2024-01'),
    listInEducation: true,
    narrative: 'A synthetic programme that ran over several months.',
    exhibit: true,
    syllabus: [
      { topic: 'Demo topic one: foundations (synthetic)' },
      { topic: 'Demo topic two: practice (synthetic)' },
      { topic: 'Demo topic three: a capstone (synthetic)' },
    ],
    skills: [skillA, skillB],
    relatedProjects: [flagship],
    verificationUrl: 'https://example.com/verify/demo-program',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'credentials', byTitle('Demo Course One (synthetic)'), {
    title: 'Demo Course One (synthetic)',
    slug: 'demo-course-one',
    kind: 'course',
    parent: program,
    issuer: publicOrg,
    status: 'completed',
    completedOn: on('2024-02'),
    exhibit: true,
    syllabus: [{ topic: 'Demo course topic (synthetic)' }],
    skills: [skillA],
    credentialId: 'DEMO-0001',
    publishCredentialId: true,
    verificationUrl: 'https://example.com/verify/demo-0001',
    certificateImage: publicCertificate,
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'credentials', byTitle('Demo Course Two, private (synthetic)'), {
    title: 'Demo Course Two, private (synthetic)',
    kind: 'course',
    parent: program,
    status: 'in-progress',
    certificateImage: privateCertificate,
    visibility: 'private',
    ...published,
  })
  await upsert(payload, 'credentials', byTitle('Demo Course Three (synthetic)'), {
    title: 'Demo Course Three (synthetic)',
    slug: 'demo-course-three',
    kind: 'course',
    parent: program,
    issuer: publicOrg,
    status: 'completed',
    completedOn: on('2024-06'),
    verificationUrl: 'https://example.com/verify/demo-0003',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'credentials', byTitle('Demo Course Four (synthetic)'), {
    title: 'Demo Course Four (synthetic)',
    slug: 'demo-course-four',
    kind: 'course',
    parent: program,
    issuer: publicOrg,
    status: 'in-progress',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'credentials', byTitle('Demo Certificate (synthetic)'), {
    title: 'Demo Certificate (synthetic)',
    kind: 'single',
    issuer: publicOrg,
    status: 'completed',
    completedOn: on('2023-11'),
    credentialId: 'DEMO-HIDDEN-ID',
    publishCredentialId: false,
    visibility: 'public',
    ...published,
  })

  // Wing E: the record. Two education entries (one "attended"), two public
  // roles of different engagement types, and one private role.
  await upsert(payload, 'education', byTitle('Demo Degree (synthetic)'), {
    title: 'Demo Degree (synthetic)',
    order: 1,
    slug: 'demo-degree',
    level: 'bachelor',
    programme: 'Demo Programme in Systems (synthetic)',
    faculty: 'Faculty of Examples (synthetic)',
    institution: universityOrg,
    status: 'in-progress',
    startDate: on('2022-09'),
    periodPrecision: 'month',
    modules: [
      // With something to read, a subject has a page; the others are only listed (S3).
      {
        name: 'Demo module: data structures (synthetic)',
        summary: 'A synthetic subject with a page of its own.',
        topics: [{ topic: 'Demo topic: trees (synthetic)' }, { topic: 'Demo topic: graphs (synthetic)' }],
        skills: [skillA, privateSkill],
      },
      { name: 'Demo module: distributed systems (synthetic)' },
      { name: 'Demo module: research methods (synthetic)' },
    ],
    roles: [{ role: 'Demo class representative (synthetic)' }],
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'education', byTitle('Demo School (synthetic)'), {
    title: 'Demo School (synthetic)',
    order: 2,
    slug: 'demo-school',
    level: 'secondary',
    institution: universityOrg,
    status: 'attended',
    startDate: on('2018-01'),
    endDate: on('2019-12'),
    periodPrecision: 'month',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'experience', { role: { equals: 'Demo Engineer (synthetic)' } }, {
    role: 'Demo Engineer (synthetic)',
    order: 1,
    slug: 'demo-engineer',
    engagementType: 'contract',
    organization: studioOrg,
    orgUrl: 'https://example.com/studio',
    startDate: on('2023-01'),
    endDate: on('2024-06'),
    periodPrecision: 'month',
    location: 'Example City (synthetic)',
    mode: 'remote',
    titles: [{ title: 'Engineer (synthetic)' }, { title: 'Lead engineer (synthetic)' }],
    summary: 'A synthetic contract role with a case study.',
    methods: [{ method: 'Demo method: design reviews (synthetic)' }, { method: 'Demo method: test first (synthetic)' }],
    stack: [skillA, skillC],
    blocks: [
      {
        blockType: 'narrative',
        heading: 'Case study (synthetic)',
        body: richText('A synthetic case study, written in blocks like an exhibit.'),
      },
      {
        blockType: 'pipeline',
        heading: 'What was delivered (synthetic)',
        stages: [
          { name: 'Audit', status: 'done' },
          { name: 'Rebuild', status: 'done' },
          { name: 'Hand-over', status: 'done' },
        ],
      },
    ],
    confidentiality: 'Some details are left out at the client’s request (synthetic note).',
    referencesOnRequest: true,
    relatedProjects: [flagship],
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'experience', { role: { equals: 'Demo Analyst (synthetic)' } }, {
    role: 'Demo Analyst (synthetic)',
    order: 2,
    slug: 'demo-analyst',
    engagementType: 'programme-simulation',
    organization: publicOrg,
    organizationConfidential: true,
    startDate: on('2021'),
    endDate: on('2022'),
    periodPrecision: 'year',
    mode: 'hybrid',
    summary: 'A synthetic simulation programme with a confidential organisation and a year-precision period.',
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'experience', { role: { equals: 'Demo Role (synthetic)' } }, {
    role: 'Demo Role (synthetic)',
    order: 3,
    organization: privateOrg,
    organizationConfidential: true,
    summary: 'Synthetic experience record.',
    visibility: 'private',
    ...published,
  })

  // Wing F: writing. Two public notes and one private note.
  await upsert(payload, 'notes', bySlug('demo-note-one'), {
    title: 'Demo Essay (synthetic)',
    slug: 'demo-note-one',
    kind: 'essay',
    publishedOn: on('2024-05'),
    summary: 'A synthetic essay with a body and a principles block.',
    body: richText(
      `A synthetic essay body. ${filler(2)}`,
      filler(4),
      '## What was asked (synthetic)',
      filler(5),
      filler(2),
      '## What was found (synthetic)',
      filler(7),
      filler(3),
      filler(1),
      '## What I would do now (synthetic)',
      filler(4),
      filler(2),
    ),
    blocks: [
      {
        blockType: 'figure',
        heading: 'A picture (synthetic)',
        image: await seedImage(payload, ESSAY_PICTURE),
        caption: 'A synthetic picture among the parts of an article.',
        credit: 'Seed data',
      },
      {
        blockType: 'principles',
        heading: 'Three rules (synthetic)',
        items: [{ statement: 'Write it down.' }, { statement: 'Link the evidence.' }, { statement: 'Say what is unknown.' }],
      },
    ],
    tags: ['demo', 'synthetic'],
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'notes', bySlug('demo-note-two'), {
    title: 'Demo Note (synthetic)',
    slug: 'demo-note-two',
    kind: 'note',
    publishedOn: on('2025-01'),
    summary: 'A short synthetic note.',
    body: richText('A short synthetic note.'),
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'notes', bySlug('demo-private-note'), {
    title: 'Demo Private Note (synthetic)',
    slug: 'demo-private-note',
    kind: 'note',
    summary: 'Published but private: must never appear on the public site.',
    visibility: 'private',
    ...published,
  })

  // Room H: the colophon's decision records.
  const decisions = [
    { number: 1, title: 'Demo decision: one content record (synthetic)', decisionStatus: 'accepted' as const },
    { number: 2, title: 'Demo decision: server-rendered pages (synthetic)', decisionStatus: 'accepted' as const },
    { number: 3, title: 'Demo decision: a later revision (synthetic)', decisionStatus: 'proposed' as const },
  ]
  for (const decision of decisions) {
    const slug = `demo-adr-${String(decision.number).padStart(4, '0')}`
    await upsert(payload, 'decision-records', bySlug(slug), {
      ...decision,
      slug,
      summary: 'A synthetic decision record for the colophon.',
      body: richText('Context, decision and consequences, all synthetic.'),
      visibility: 'public',
      ...published,
    })
  }
}

async function seedGlobals(payload: Payload): Promise<void> {
  await payload.updateGlobal({
    slug: 'profile',
    data: {
      name: SEED_OWNER_NAME,
      title: 'Demo systems engineer (synthetic)',
      location: 'Demo City (synthetic)',
      positioningLine: 'Synthetic profile for local development. Replace through the admin.',
      nowLine: 'seeded by pnpm seed',
      ...published,
    },
    ...quiet,
  })
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      siteName: SEED_SITE_NAME,
      ownerName: 'Demo Owner (synthetic)',
      description: 'Local development site with synthetic content.',
      footerNote: 'Synthetic seed data',
      _status: 'published',
    },
    ...quiet,
  })

  const intro = (wing: string) => ({ intro: `The ${wing}, filled with synthetic seed data.` })
  await payload.updateGlobal({
    slug: 'wings',
    data: {
      atrium: { label: 'Atrium · Floor plan (synthetic)', intro: 'A synthetic floor plan. Every room below holds seed data only.' },
      work: intro('flagship galleries'),
      collections: intro('collections'),
      laboratory: intro('laboratory'),
      archive: intro('archive of credentials'),
      record: intro('record'),
      writing: intro('writing wing'),
      about: { intro: 'A synthetic portrait of a synthetic maker.' },
      skills: { showFirstMet: true },
      uncounted: [{ what: 'A synthetic number nobody has', why: 'Nobody counted it.' }],
      colophon: {
        intro: 'How this demo is built (synthetic).',
        team: [
          { member: 'Demo Owner (synthetic)', responsibility: 'Decides and merges' },
          { member: 'Demo Agent (synthetic)', responsibility: 'Builds on a task branch' },
        ],
        governance: [{ rule: 'One task, one branch (synthetic).' }, { rule: 'No invented facts (synthetic).' }],
      },
      correspondence: { intro: 'A synthetic desk. Messages are stored privately; nothing is emailed.' },
      ask: { intro: 'Search the synthetic record.' },
      _status: 'published',
    },
    ...quiet,
  })

  await payload.updateGlobal({
    slug: 'contact',
    data: {
      showEmail: true,
      showWhatsapp: true,
      showBooking: true,
      ...SEED_CONTACT,
      bookingUrl: 'https://example.com/book',
      bookingLabel: 'Book a 30-minute conversation',
      timezoneLabel: 'Example City · UTC+2 (synthetic)',
      openTo: [{ line: 'Demo collaborations (synthetic)' }, { line: 'Demo questions about the record (synthetic)' }],
      showOpenTo: true,
      _status: 'published',
    },
    ...quiet,
  })

  await payload.updateGlobal({
    slug: 'profiles',
    data: {
      entries: [
        { network: 'Code (synthetic)', url: 'https://example.com/code', placements: ['header', 'footer', 'contact'], order: 1 },
        { network: 'Network (synthetic)', url: 'https://example.com/network', placements: ['footer', 'contact'], order: 2 },
        // An empty URL never renders.
        { network: 'Empty (synthetic)', url: '', placements: ['footer'], order: 3 },
      ],
      _status: 'published',
    },
    ...quiet,
  })

  await payload.updateGlobal({
    slug: 'about',
    data: {
      blocks: [
        {
          blockType: 'narrative',
          body: richText(
            'The demo owner is a synthetic person who keeps this synthetic museum.',
            'This third-person narrative is seed data and describes nobody.',
          ),
          dropCap: true,
        },
      ],
      location: 'Example City (synthetic)',
      languages: [
        { language: 'Demo language one (synthetic)', level: 'native' },
        { language: 'Demo language two (synthetic)', level: 'professional' },
      ],
      interests: [{ interest: 'Demo interest (synthetic)' }, { interest: 'Another demo interest (synthetic)' }],
      _status: 'published',
    },
    ...quiet,
  })
}

// Seed images are drawn here, so no image file enters Git, and none shows a
// person: the two sides of the portrait slot, and two synthetic certificates.
type SeedImage = { alt: string; name: string; svg: string }

/** ADR-0049: a plain shape where a person would stand, once as a surface and once in lines, in the same place. */
const FIGURE = 'M960 150c110 0 180 90 180 210 0 130-70 240-180 240s-180-110-180-240c0-120 70-210 180-210zM560 900c20-180 200-260 400-260s380 80 400 260z'
const PLACEHOLDER: SeedImage = {
  alt: 'A plain shape in the portrait slot (synthetic seed image, not a photograph)',
  name: 'seed-portrait-shape.webp',
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1500" viewBox="0 0 1440 900"><rect width="1440" height="900" fill="#0b0c0c"/><path d="${FIGURE}" fill="#4a4c4a"/></svg>`,
}
const PLACEHOLDER_DRAWN: SeedImage = {
  alt: 'The same plain shape, drawn in lines (synthetic seed image)',
  name: 'seed-portrait-lines.webp',
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1500" viewBox="0 0 1440 900"><defs><clipPath id="c"><path d="${FIGURE}"/></clipPath></defs><rect width="1440" height="900" fill="#0b0c0c"/><g clip-path="url(#c)">${Array.from({ length: 90 }, (_, line) => `<rect y="${line * 10}" width="1440" height="4" fill="#c9a46a"/>`).join('')}</g></svg>`,
}

function certificateSvg(title: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1131" viewBox="0 0 1600 1131">
  <rect width="1600" height="1131" fill="#f3efe7"/>
  <rect x="48" y="48" width="1504" height="1035" fill="none" stroke="#7a5c27" stroke-width="6"/>
  <rect x="72" y="72" width="1456" height="987" fill="none" stroke="#d3ccbf" stroke-width="2"/>
  <g fill="#151716" font-family="Georgia, serif" text-anchor="middle">
    <text x="800" y="330" font-size="44" fill="#6b655c">Synthetic certificate of completion</text>
    <text x="800" y="520" font-size="84">${title}</text>
    <text x="800" y="660" font-size="36" fill="#3c3934">Seed data for local development. Not a real certificate.</text>
    <text x="800" y="900" font-size="32" fill="#6b655c">Example Lab (synthetic)</text>
  </g>
</svg>`
}

const ESSAY_PICTURE: SeedImage = {
  alt: 'Synthetic drawing of twelve bars of growing height (seed image)',
  name: 'seed-essay-picture.webp',
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><rect width="1600" height="900" fill="#f3efe7"/>${Array.from({ length: 12 }, (_, bar) => `<rect x="${120 + bar * 115}" y="${780 - (bar + 1) * 50}" width="70" height="${(bar + 1) * 50}" fill="#7a5c27"/>`).join('')}</svg>`,
}

const CERTIFICATE_ONE: SeedImage = {
  alt: 'Synthetic certificate for Demo Course One (seed image, not a real certificate)',
  name: 'seed-certificate-demo-course-one.webp',
  svg: certificateSvg('Demo Course One'),
}
const CERTIFICATE_PRIVATE: SeedImage = {
  alt: 'Synthetic certificate for a private course (seed image, must never be served)',
  name: 'seed-certificate-private-course.webp',
  svg: certificateSvg('Demo Course Two'),
}

async function seedImage(payload: Payload, image: SeedImage): Promise<number> {
  const data = await sharp(Buffer.from(image.svg)).webp({ quality: 80 }).toBuffer()
  const file = { data, mimetype: 'image/webp', name: image.name, size: data.length }
  const existing = await payload.find({
    collection: 'media',
    where: { alt: { equals: image.alt } },
    limit: 1,
    depth: 0,
    pagination: false,
  })
  const found = existing.docs[0]
  // The database is shared between worktrees, the files are not: upload again
  // when this worktree's media folder lacks the file.
  const current = found?.filename?.startsWith(image.name.replace(/\.webp$/, '')) === true
  if (found?.filename && current && existsSync(path.resolve(MEDIA_STATIC_DIR, found.filename))) return found.id
  const write = found
    ? payload.update({ collection: 'media', id: found.id, data: { alt: image.alt, visibility: 'public' }, file, ...quiet })
    : payload.create({ collection: 'media', data: { alt: image.alt, visibility: 'public' }, file, ...quiet })
  return (await write).id
}

/** One file per name; the bytes are synthetic and written here. */
async function seedFile(payload: Payload, name: string, words: string): Promise<number> {
  const found = (await payload.find({ collection: 'files', where: { filename: { equals: name } }, limit: 1, depth: 0, pagination: false })).docs[0]
  if (found?.filename && existsSync(path.resolve(FILES_STATIC_DIR, found.filename))) return found.id
  if (found) await payload.delete({ collection: 'files', id: found.id })
  const data = Buffer.from(words)
  return (await payload.create({ collection: 'files', data: {}, file: { data, mimetype: 'text/plain', name, size: data.length }, ...quiet })).id
}

const CHECKED = { checkedPrivacy: true, checkedLicence: true, checkedPublication: true, offerDownload: true }

/** S6-B cases (ADR-0024): a material that is offered, one whose checks are missing, and a CV file. */
async function seedMaterials(payload: Payload, project: number): Promise<{ offered: number; described: number }> {
  const file = await seedFile(payload, 'seed-demo-method.md', '# A synthetic method\n\nSeed data for local development.\n')
  const offered = await upsert(payload, 'materials', bySlug('demo-method'), {
    title: 'A synthetic method (synthetic)',
    slug: 'demo-method',
    kind: 'notebook',
    project,
    summary: 'A synthetic notebook, described before it is offered.',
    version: 'Synthetic edition 0.1',
    versionDate: on('2025-03'),
    facts: [{ label: 'Runs on', value: 'Nothing (synthetic)' }, { label: 'Data inside', value: 'None (synthetic)' }],
    contents: [{ part: 'A first part (synthetic)', says: 'It says nothing real.' }, { part: 'A second part (synthetic)' }],
    limits: [{ limit: 'It is not a real notebook.' }],
    terms: 'Synthetic terms.',
    file,
    ...CHECKED,
    visibility: 'public',
    ...published,
  })
  const described = await upsert(payload, 'materials', bySlug('demo-unchecked'), {
    title: 'A material nobody checked yet (synthetic)',
    slug: 'demo-unchecked',
    kind: 'document',
    project,
    summary: 'It has a file, but not its three checks.',
    file,
    visibility: 'public',
    ...published,
  })
  await upsert(payload, 'materials', bySlug('demo-cv-file'), {
    title: 'CV of the demo owner (synthetic)',
    slug: 'demo-cv-file',
    kind: 'cv',
    versionDate: on('2025-04'),
    file: await seedFile(payload, 'seed-demo-cv.txt', 'A synthetic CV of nobody.\n'),
    ...CHECKED,
    visibility: 'public',
    ...published,
  })
  return { offered, described }
}

/** S5-B cases (ADR-0021): a room with every exhibit a visitor can work and every block of the rooms, and a private page of it. */
async function seedRooms(payload: Payload): Promise<void> {
  const { docs } = await payload.find({ collection: 'projects', where: { slug: { equals: 'demo-flagship-two' } }, limit: 1, depth: 0, select: { slug: true } })
  const project = docs[0]?.id
  if (!project) return
  const room = (slug: string, data: Record<string, unknown>) =>
    upsert(payload, 'rooms', { and: [{ project: { equals: project } }, { slug: { equals: slug } }] }, { project, slug, visibility: 'public', ...published, ...data } as never)
  await payload.update({ collection: 'projects', id: project, data: { identity: 'axiis' }, ...quiet })
  const materials = await seedMaterials(payload, project)
  await room('demo-exhibits', {
    title: 'Every exhibit (synthetic)',
    navLabel: 'Exhibits',
    order: 1,
    lede: 'A synthetic page with each exhibit once.',
    drawing: 'requests',
    blocks: EXHIBIT_NAMES.map((exhibitKey) => ({ blockType: 'interfaceStudy', exhibitKey })),
  })
  await room('demo-blocks', {
    title: 'Every block of a room (synthetic)',
    navLabel: 'Blocks',
    order: 2,
    state: 'in-development',
    drawing: 'fork',
    searchTerms: 'synthetic-room-word',
    blocks: [
      {
        blockType: 'layers',
        heading: 'Layers (synthetic)',
        items: [
          { name: 'Demo layer one', state: 'works', plain: 'A synthetic plain sentence.', technical: 'A synthetic technical sentence.', refuses: 'do anything real.' },
          { name: 'Demo layer two', state: 'planned', plain: 'Another synthetic sentence.' },
        ],
      },
      {
        blockType: 'decisions',
        heading: 'Decisions (synthetic)',
        items: [
          { question: 'A synthetic question?', choice: 'A synthetic choice', others: 'One synthetic option\nAnother synthetic option', why: 'A synthetic reason.', price: 'A synthetic price.' },
          { question: 'A second synthetic question?', choice: 'A second synthetic choice', why: 'A second synthetic reason.' },
        ],
      },
      { blockType: 'table', heading: 'Table (synthetic)', caption: 'A synthetic table', rows: 'Part | Before | After\nShape | One | Three\nScreen | Web', note: 'A synthetic note.' },
      {
        blockType: 'standings',
        heading: 'Where it stands (synthetic)',
        items: [
          { part: 'Demo part one', state: 'works', note: 'Synthetic.' },
          { part: 'Demo part two', state: 'experimental' },
          { part: 'Demo part three', state: 'ruled-out', note: 'Synthetic.' },
        ],
      },
      {
        blockType: 'history',
        heading: 'How it changed (synthetic)',
        basis: 'Synthetic reports.',
        steps: [
          { name: 'A first one (synthetic)', was: 'A synthetic thing with two parts.' },
          { name: 'A second one (synthetic)', was: 'The same, with a synthetic third part.', changed: 'Somebody synthetic asked for it.' },
          { name: 'Today (synthetic)', was: 'One part is gone.', changed: 'Nobody synthetic used it.' },
        ],
        parts: [
          { name: 'A core (synthetic)', first: 1, turns: '2' },
          { name: 'An old part (synthetic)', first: 1, last: 2 },
          { name: 'A new part (synthetic)', first: 2, turns: '3' },
        ],
      },
      { blockType: 'turns', heading: 'Where I changed my mind (synthetic)', items: [{ before: 'A synthetic belief.', happened: 'A synthetic surprise.', after: 'A synthetic habit, with an example term in it.' }] },
      { blockType: 'questions', heading: 'Ask me about this (synthetic)', items: [{ question: 'A synthetic interview question?', answer: 'A synthetic answer.' }] },
      { blockType: 'material', heading: 'Take it with you (synthetic)', material: materials.offered },
      { blockType: 'material', material: materials.described },
    ],
  })
  await room('demo-private-room', { title: 'Private room (synthetic)', order: 3, visibility: 'private', blocks: [] })
}

/** ADR-0051: one of each kind of research text, with every part it can have. None of the numbers was measured. */
async function seedPublications(payload: Payload): Promise<void> {
  const { docs } = await payload.find({ collection: 'projects', where: { slug: { equals: 'demo-flagship-two' } }, limit: 1, depth: 0, select: { slug: true } })
  const read = { reviewed: true, reviewedOn: on('2025-05'), assistance: 'A synthetic sentence on how it was made.', publishedOn: on('2025-05') }
  const publication = (slug: string, data: Record<string, unknown>) => upsert(payload, 'publications', bySlug(slug), { slug, visibility: 'public', ...published, ...read, ...data } as never)
  const first = await publication('demo-investigation', {
    title: 'What does a synthetic experiment show?',
    kind: 'investigation',
    progress: 'complete',
    featured: true,
    version: '1.0',
    subjects: ['evaluation', 'machine-learning'],
    methods: ['A synthetic method', 'Another synthetic method'],
    abstract: 'A synthetic abstract. It stands where a real one would say what was asked, what was done and what came out.',
    question: 'Is a synthetic question answered here?',
    finding: 'A synthetic finding in one sentence.',
    projects: docs[0] ? [docs[0].id] : [],
    dataSource: 'Synthetic numbers, made for the tests of this website.',
    limitations: ['It says nothing about anything real.', 'It was never run.'],
    reproduce: 'python synthetic/run.py',
    setup: ['Seed 1'],
    references: [
      { authors: 'Example, A., & Sample, B.', title: 'A synthetic paper', where: 'Journal of Nothing', year: 2020, url: 'https://example.invalid/paper' },
      { authors: 'Placeholder, C.', title: 'A synthetic book without a link', year: 1999 },
    ],
    blocks: [
      { blockType: 'prose', heading: 'The question (synthetic)', body: richText('A synthetic sentence with a formula, $a^2 + b^2$, and a reference [1]. A number that is no reference, [9], stays as it is.', filler(3)) },
      { blockType: 'equation', tex: String.raw`\hat{y} = \frac{1}{n} \sum_{i=1}^{n} x_i`, words: 'A synthetic mean.' },
      { blockType: 'chart', title: 'A synthetic chart of lines.', caption: 'Synthetic intervals.', kind: 'lines', scale: 'log', percent: true, xLabel: 'Synthetic steps', yLabel: 'Synthetic share', from: 0, to: 1, mark: 0.5, markLabel: 'Half', source: 'synthetic/results.json', data: 'First line, 1, 0.5, 0.45, 0.55\nFirst line, 10, 0.6, 0.55, 0.65\nFirst line, 100, 0.8, 0.75, 1.4\nA second line with a longer name, 1, 0.5\nA second line with a longer name, 10, 0.52\nA second line with a longer name, 100, 0.51' },
      { blockType: 'chart', heading: 'More charts (synthetic)', title: 'A synthetic chart of dots.', kind: 'dots', xLabel: 'Synthetic value', yLabel: 'Synthetic things', source: 'synthetic/results.json', data: 'One, A thing, 1.2, 1, 1.4\nOne, Another thing, 2.5, 2, 3\nTwo, A thing, 2.2\nTwo, Another thing, 3.1' },
      { blockType: 'chart', title: 'A synthetic chart of cells.', kind: 'cells', percent: true, xLabel: 'Synthetic columns', yLabel: 'Synthetic share', source: 'synthetic/results.json', data: 'Row one, 0, 0\nRow one, 50, 0.45\nRow two, 0, 0.8\nRow two, 50, 1' },
      { blockType: 'table', caption: 'A synthetic table', rows: 'Part | Value\nOne | 1 [2]\nTwo | $x_2$', note: 'A synthetic note.' },
      { blockType: 'code', language: 'Python', code: 'print("synthetic")  # a line that is long enough to need its own scroll bar on a telephone and on nothing else', caption: 'A synthetic program' },
      { blockType: 'callout', title: 'Set apart (synthetic)', text: 'A synthetic warning with a reference [2].' },
      { blockType: 'interfaceStudy', heading: 'Try it (synthetic)', exhibitKey: 'explore-grid', caption: 'A synthetic caption.' },
    ],
  })
  await publication('demo-long-title', {
    title: 'A second synthetic investigation whose title is about as long as any title of this site may ever become (synthetic)',
    kind: 'experiment',
    progress: 'complete',
    subjects: ['statistics'],
    methods: ['A synthetic method'],
    abstract: `${filler(3)}`,
    question: 'Does a long title break the page?',
    dataSource: 'Synthetic.',
    limitations: ['Synthetic.'],
    reproduce: 'python synthetic/second.py',
    references: [{ authors: 'Example, A.', title: 'A synthetic paper' }],
    blocks: [{ blockType: 'prose', heading: 'One part', body: richText(filler(2)) }],
  })
  await publication('demo-note', { title: 'A synthetic note', kind: 'note', progress: 'complete', subjects: ['software-architecture'], abstract: 'A synthetic note without a chart.', related: [first], blocks: [{ blockType: 'prose', heading: 'A part (synthetic)', body: richText(filler(2)) }] })
  await publication('demo-ongoing', { title: 'A synthetic experiment that is still running', kind: 'article', progress: 'ongoing', subjects: ['statistics'], abstract: 'A synthetic text that is not finished.', question: 'When will it end?', blocks: [] })
  await publication('demo-proposal', { title: 'A synthetic proposal', kind: 'proposal', progress: 'proposed', subjects: ['agentic-ai'], abstract: 'A synthetic plan.', question: 'What would be asked?', blocks: [{ blockType: 'prose', heading: 'The plan (synthetic)', body: richText(filler(1)) }] })
  // Published and not public: no address, no line in a list, no word in the search may show it.
  await publication('demo-private-research', { title: 'SYNTHETIC-PRIVATE-RESEARCH', kind: 'note', progress: 'complete', visibility: 'private', reviewed: false, subjects: ['algorithms'], abstract: 'SYNTHETIC-PRIVATE-RESEARCH', blocks: [] })
}

async function seedWords(payload: Payload): Promise<void> {
  await payload.updateGlobal({
    slug: 'words',
    data: {
      words: [
        { word: 'Example term', also: 'ET', plain: 'A synthetic word with a synthetic meaning.' },
        { word: 'Unused word', plain: 'A synthetic word that no page uses.' },
      ],
      _status: 'published',
    },
    ...quiet,
  })
}

async function seedHome(payload: Payload): Promise<void> {
  const [placeholder, drawn] = [await seedImage(payload, PLACEHOLDER), await seedImage(payload, PLACEHOLDER_DRAWN)]
  const projects = await payload.find({
    collection: 'projects',
    where: { slug: { in: ['demo-public-flagship', 'demo-flagship-two', 'demo-flagship-three'] } },
    limit: 3,
    depth: 0,
    pagination: false,
    select: { slug: true },
  })
  const idOf = (slug: string) => projects.docs.find((doc) => doc.slug === slug)?.id
  // The projects he chose, before the others.
  const featured = ['demo-flagship-two', 'demo-public-flagship', 'demo-flagship-three'].flatMap((slug) => idOf(slug) ?? [])
  await payload.updateGlobal({
    slug: 'home',
    data: {
      heroLede:
        'A synthetic hero paragraph for local development: the owner replaces it through the admin. It is long enough to wrap like the reference.',
      positioning: 'A synthetic positioning line for local development: systems, data and interfaces.',
      description: 'Seed data. The homepage shows invented content only; the owner replaces it through the admin.',
      primaryAction: { label: 'See the systems', target: 'work' },
      secondaryAction: { label: 'Read my record', target: 'record' },
      portrait: placeholder,
      portraitDrawing: drawn,
      portraitFocusX: 50,
      portraitFocusY: 15,
      showPortrait: true,
      // The reference's fade.
      scrim: 'strong',
      sides: { heading: 'Everything synthetic has two sides.', lede: 'A synthetic paragraph about the two sides, above what the three ways of drawing mean.' },
      recordHeading: 'A synthetic record, often at once.',
      bench: {
        heading: 'Synthetic platforms and products.',
        lede: 'A synthetic paragraph above the other projects. The rows come from the projects themselves.',
      },
      method: {
        heading: 'A synthetic method heading, kept honest by rules.',
        lede: 'A synthetic paragraph about the working method. The owner replaces it through the admin.',
        steps: [
          { title: 'Direction', detail: 'A synthetic first step.' },
          { title: 'Brief', detail: 'A synthetic second step.' },
          { title: 'Build', detail: 'A synthetic third step.' },
          { title: 'Verify', detail: 'A synthetic fourth step.' },
          { title: 'Merge', detail: 'A synthetic fifth step.' },
        ],
      },
      recordNote: 'A synthetic note under the record: details stay confidential (synthetic).',
      contactHeading: 'Tell me what you are building (synthetic).',
      featuredProjects: featured,
      sections: DEFAULT_SECTIONS.map((section) => ({ section, visible: true })),
      // Full, so every controller can be checked in development.
      motionLevel: 'full',
      effects: { magnetic: true, spotlight: true, tilt: true, cursor: true, drift: true, reveal: true },
      _status: 'published',
    },
    ...quiet,
  })
}

/** ADR-0035: a page of the owner's, one below it, one in the footer, and one that is private. */
async function seedOwnPages(payload: Payload): Promise<void> {
  const page = (slug: string, data: Record<string, unknown>) => upsert(payload, 'pages', { slug: { equals: slug } }, { slug, visibility: 'public', ...published, ...data } as never)
  await page('demo-now', { title: 'Now (synthetic)', navLabel: 'Demo now', lede: 'A synthetic page of its own.', place: 'about', drawing: 'none', showUpdated: true, order: 1, blocks: [{ blockType: 'principles', heading: 'This month', items: [{ statement: 'First', rationale: 'A synthetic sentence.' }] }] })
  const { docs } = await payload.find({ collection: 'pages', where: { slug: { equals: 'demo-now' } }, limit: 1, depth: 0 })
  await page('demo-before', { title: 'Before (synthetic)', lede: 'A synthetic page below another.', parent: docs[0]?.id, order: 1 })
  await page('demo-notice', { title: 'Notice (synthetic)', lede: 'A synthetic page in the footer.', place: 'footer', order: 2 })
  await page('demo-hidden', { title: 'Hidden (synthetic)', lede: 'A synthetic private page.', place: 'about', order: 3, visibility: 'private' })
}

/** ADR-0038: two tours, one with a short way, and a stop on a page that is not public. */
async function seedTours(payload: Payload): Promise<void> {
  const tour = (slug: string, data: Record<string, unknown>) => upsert(payload, 'tours', { slug: { equals: slug } }, { slug, visibility: 'public', ...published, ...data } as never)
  await tour('demo-hiring', {
    title: 'I am testing',
    question: 'Does a synthetic tour lead somewhere?',
    lede: 'It shows three synthetic pages.',
    order: 1,
    stops: [
      { address: '/projects/demo-flagship-two', say: 'A synthetic project, from its top.', minutes: 2, short: true },
      { address: '/demo-hidden', say: 'Nobody sees this stop.', minutes: 9, short: true },
      { address: '/credentials', part: 'library', title: 'The proof', say: 'A synthetic library.', minutes: 3 },
      { address: '/skills', say: 'Synthetic skills.', minutes: 1, short: true },
    ],
    ending: 'The synthetic end.',
    limits: 'Everything that is real.',
    next: 'cv',
  })
  await tour('demo-reading', { title: 'I am reading', question: 'Is there a second one?', order: 2, stops: [{ address: '/about', say: 'One stop only.', minutes: 1 }] })
}

refuseProduction()
const payload = await getPayload({ config })
try {
  await refuseNonSyntheticDatabase(payload)
  await seedCollections(payload)
  await seedRooms(payload)
  await seedPublications(payload)
  await seedOwnPages(payload)
  await seedTours(payload)
  await seedGlobals(payload)
  await seedWords(payload)
  await seedHome(payload)
  // Totals let a second run show that nothing was duplicated.
  const slugs = [
    'organizations',
    'skills',
    'projects',
    'rooms',
    'publications',
    'pages',
    'tours',
    'materials',
    'credentials',
    'education',
    'experience',
    'notes',
    'decision-records',
  ] as const
  const totals = await Promise.all(
    slugs.map(async (collection) => `${collection}=${(await payload.count({ collection })).totalDocs}`),
  )
  payload.logger.info(`seed: synthetic demo content is in place (${totals.join(' ')})`)
} catch (error) {
  if (!(error instanceof SeedRefused)) throw error
  payload.logger.error(error.message)
  process.exitCode = 1
} finally {
  await payload.destroy()
}
