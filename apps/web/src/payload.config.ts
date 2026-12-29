import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { LinkFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { readableConfig } from './admin/readable-rows'
import { Chronicle } from './collections/Chronicle'
import { Credentials } from './collections/Credentials'
import { DecisionRecords } from './collections/DecisionRecords'
import { Education } from './collections/Education'
import { Experience } from './collections/Experience'
import { Files } from './collections/Files'
import { Inquiries } from './collections/Inquiries'
import { Materials } from './collections/Materials'
import { Media } from './collections/Media'
import { Notes } from './collections/Notes'
import { Publications } from './collections/Publications'
import { Operations } from './collections/Operations'
import { Organizations } from './collections/Organizations'
import { Pages } from './collections/Pages'
import { Projects } from './collections/Projects'
import { Rooms } from './collections/Rooms'
import { Skills } from './collections/Skills'
import { Templates } from './collections/Templates'
import { Tours } from './collections/Tours'
import { Users } from './collections/Users'
import { About } from './globals/About'
import { Contact } from './globals/Contact'
import { Home } from './globals/Home'
import { Navigation } from './globals/Navigation'
import { Profile } from './globals/Profile'
import { Profiles } from './globals/Profiles'
import { SiteSettings } from './globals/SiteSettings'
import { Wings } from './globals/Wings'
import { Words } from './globals/Words'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const isProduction = process.env.NODE_ENV === 'production'

// Connection rule (P1-01 task B4, docs/engineering/local-development.md):
// local development, schema push and migrations use the direct connection
// (DATABASE_URL_UNPOOLED). Only the deployed runtime (NODE_ENV=production,
// which includes `next build` and `next start`) uses the pooled DATABASE_URL.
const connectionString = isProduction ? process.env.DATABASE_URL : process.env.DATABASE_URL_UNPOOLED

// Rich text offers no upload, relationship or block nodes and no internal
// links, so the body of a public record cannot embed a private one.
// (The public-data module re-checks stored JSON anyway.)
const EXCLUDED_FEATURES = new Set(['upload', 'relationship', 'blocks', 'inlineBlocks', 'link'])

export default buildConfig({
  // The Control Room (P2-03 section 1): dark by default, the PrinceHQ mark,
  // a local monogram for the avatar, and our own overview and pages (ADR-0025).
  // Component paths are relative to src/ (importMap.baseDir). Admin components
  // live in src/admin/, never in src/components/, which public pages share and
  // which may not import Payload (ADR-0008 R2, tests/unit/import-ban.test.ts).
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    theme: 'dark',
    dateFormat: 'd MMM yyyy, HH:mm',
    avatar: { Component: '/admin/components/Avatar#Avatar' },
    meta: {
      titleSuffix: ' · PrinceHQ Control Room',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/favicon.svg' }],
    },
    components: {
      graphics: {
        Logo: '/admin/components/Mark#Logo',
        Icon: '/admin/components/Mark#Icon',
      },
      // Names for the controls Payload leaves without one (ADR-0030).
      providers: ['/admin/components/Names#Names'],
      // ADR-0025: workspaces in place of a list of collections, and a search
      // over everything in the Control Room.
      Nav: '/admin/components/Nav#Nav',
      actions: ['/admin/components/HeaderActions#HeaderActions'],
      views: {
        dashboard: { Component: '/admin/components/Dashboard#Dashboard' },
        publishing: { Component: '/admin/components/PublishingView#PublishingView', path: '/publishing', exact: true, meta: { title: 'Publishing' } },
        confirm: { Component: '/admin/components/ConfirmView#ConfirmView', path: '/confirm', exact: true, meta: { title: 'To confirm' } },
        map: { Component: '/admin/components/MapView#MapView', path: '/map', exact: true, meta: { title: 'All pages' } },
        many: { Component: '/admin/components/ManyView#ManyView', path: '/many', exact: true, meta: { title: 'Changes to many' } },
        history: { Component: '/admin/components/PastView#PastView', path: '/history', exact: true, meta: { title: 'What was public' } },
        shares: { Component: '/admin/components/SharesView#SharesView', path: '/shares', exact: true, meta: { title: 'Shared links' } },
        health: { Component: '/admin/components/HealthView#HealthView', path: '/health', exact: true, meta: { title: 'Website health' } },
        recovery: { Component: '/admin/components/RecoveryView#RecoveryView', path: '/recovery', exact: true, meta: { title: 'Copies and recovery' } },
        studio: { Component: '/admin/components/StudioView#StudioView', path: '/studio/:workspace', exact: true, meta: { title: 'Workspace' } },
        review: { Component: '/admin/components/PublishingView#ReviewMoved', path: '/review', exact: true, meta: { title: 'Publishing' } },
      },
    },
  },
  // In the order of the Control Room's navigation (P2-03 section 1.2): within
  // a group, Payload lists collections and globals in this order.
  collections: [
    Projects,
    Rooms,
    Pages,
    Tours,
    Templates,
    Materials,
    Notes,
    Publications,
    Education,
    Experience,
    Credentials,
    Organizations,
    Skills,
    Inquiries,
    DecisionRecords,
    Media,
    Files,
    Users,
    Operations,
    Chronicle,
  ].map(readableConfig),
  globals: [SiteSettings, Navigation, Home, Profile, About, Wings, Contact, Profiles, Words].map(readableConfig),
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [
      ...defaultFeatures.filter((feature) => !EXCLUDED_FEATURES.has(feature.key)),
      LinkFeature({ enabledCollections: [] }),
    ],
  }),
  // What the button under Versions does here (ADR-0030, src/server/restore.ts).
  i18n: {
    translations: {
      en: {
        version: {
          restoreThisVersion: 'Bring this version back',
          restoreAsDraft: 'Bring this version back',
          confirmVersionRestoration: 'Bring this version back?',
          aboutToRestore: 'Everything goes back to how it was on {{versionDate}}, as a draft. Visitors keep what they see now until you publish it.',
          aboutToRestoreGlobal: 'Everything on this page goes back to how it was on {{versionDate}}, as a draft. Visitors keep what they see now until you publish it.',
          restoredSuccessfully: 'It is back as a draft. Visitors see no change yet.',
        },
      },
    },
  },
  secret: process.env.PAYLOAD_SECRET ?? '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  // ADR-0008 R4: GraphQL stays disabled until there is a need for it.
  graphQL: { disable: true },
  db: postgresAdapter({
    pool: { connectionString },
    // Integration tests set PAYLOAD_DB_SCHEMA to a throwaway schema; everything
    // else uses "public".
    schemaName: process.env.PAYLOAD_DB_SCHEMA || undefined,
    // Schema push only outside production. Production uses migrations.
    push: !isProduction,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  // No usage data leaves the machine (AGENTS.md rule 5).
  telemetry: false,
})
