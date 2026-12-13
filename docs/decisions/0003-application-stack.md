# ADR-0003: Application stack (TypeScript, Next.js and Payload CMS, on PostgreSQL)

| Field | Value |
| --- | --- |
| Status | **Proposed**, amended by ADR-0008. Becomes Accepted after the P1-01 proof of concept and owner review (Gate G1). |
| Date | 2026-12-10 |
| Decided by | Owner, on the architect's recommendation |
| Reversibility | Hard once content and features accumulate. Content stays portable (PostgreSQL plus Markdown/JSON export), which limits lock-in. |
| Related | ADR-0004 (hosting), ADR-0005 (assistant), ADR-0007 (styling and motion), ADR-0008 (Phase Zero review resolutions) |

## Requirement
The vision (§10, §11, §15) and brief (§6, §15) require:

- a premium public site with rich, controlled motion and excellent SEO;
- a private control center with drafts, previews, revisions, scheduling, media, relationships and access control;
- structured content that generates pages automatically;
- an AI assistant over published content;
- low cost, portability, long-term maintainability, and suitability for AI-assisted engineering.

## Options considered

| Option | Advantages | Disadvantages |
| --- | --- | --- |
| **A. TypeScript end to end: Next.js (App Router) with Payload CMS 3 embedded, PostgreSQL** | One language and one deployable app. Payload provides the admin, drafts and versions, scheduled publishing, access control, uploads, relationships and APIs, defined as code. Open source (MIT) and self-hostable. Agents are strong in TypeScript and React. | Next.js has frequent security releases, so patching is mandatory. Payload 4 is in beta, so a major upgrade is ahead. The admin UI is Payload's, needing theming and custom views for the premium feel. |
| B. Astro public site plus a separate headless CMS | Best-in-class static performance for content sites | Two applications to build, deploy and secure. A headless CMS is still needed for the admin, so the core problem is not solved. |
| C. SvelteKit or Nuxt with a custom-built admin | Lean frameworks | Building revisions, scheduling, media, access control and the admin from scratch is a multi-month project in itself. Weak use of a solo developer's time. |
| D. Go or Rust backend, TypeScript frontend | Raw performance and memory efficiency | The workload is I/O-bound content delivery, cached at the edge, so the performance gain is irrelevant. Two languages, two toolchains, and a custom admin all the same. |
| E. Python (FastAPI) backend, TypeScript frontend | The owner knows it (AXIIS, FXIL). Strong AI ecosystem. | Two languages. No mature Python admin of comparable quality. The AI SDK ecosystem in TypeScript is now equally strong. |
| F. Hosted SaaS CMS (for example Sanity, Contentful) | Polished editor, no operations | Content lives in the vendor's cloud with usage-based pricing, which conflicts with ownership and portability (vision §13, brief §18). |
| G. Directus or Strapi | Mature open-source CMSs | Less code-first type safety than Payload. Separate app from the frontend. |

## Decision (proposed)
**Option A.**

- **Language:** TypeScript (strict mode), on **Node 24 for now** (ADR-0008 R10): the laptop runs Node 24 (P0-01), and Node 24 is in maintenance until April 2028. Node 26 became Active LTS in October 2026; moving to it is a later, planned task.
- **Web framework:** Next.js **16.2 or later** in the 16.x line, App Router. Payload 3.73 requires Next.js 16.2 or later (ADR-0008, Context). Patch releases are applied promptly.
- **CMS:** Payload **3.73 or later** in the 3.x stable line (3.73.0 added Next.js 16 support), embedded in the same Next.js app. Do **not** start on Payload 4 beta. Upgrade to 4.x after it reaches a stable release (target: the first minor release after it goes stable), as a planned task.
- **Database:** PostgreSQL, using Payload's official Postgres adapter. It provides relationships, full-text search and pgvector for the assistant (ADR-0005).
- **Media:** S3-compatible object storage through Payload's storage adapter (ADR-0004).
- **Package manager:** pnpm, with a workspace layout: `apps/web` for the Next.js and Payload app, and `tools/` for local CLIs. Add `packages/` only when a package is genuinely shared.

### Amendments from ADR-0008
- **Public data access (R2).** One server-only module, `apps/web/src/server/public-data/`, is the only path from the database to anything public: pages, page metadata, sitemap, feeds, structured data, the search index, and the assistant's index and answers. Every call in it passes `overrideAccess: false` with no user (Payload's Local API otherwise skips access control), selects an explicit allow-list of public fields, limits relationship depth, and re-checks eligibility (published **and** public) on every returned record and every populated relationship. Code under the public route group may not import Payload or the Payload config directly; an automated test fails if it does. Tests seed private related records and private fields and prove that neither appears in any public consumer.
- **Content Security Policy (R7).** Public pages stay statically generated or incrementally regenerated, with a hash-based CSP, not nonces. P1-01 shows a strict CSP on one cached public page (for example through Next.js Subresource Integrity support), or reports the gap and proposes the fallback. Admin and preview responses use per-request nonces, are rendered dynamically and are never cached (`Cache-Control: no-store`).
- **Visibility (R9).** v1 visibility is `public | private`; `unlisted` is deferred. Visibility propagates as described in `architecture/content-model.md`.

## Why this fits PrinceHQ
- The CMS features the vision demands (drafts, versions, scheduling, previews, relationships, access control, uploads) come ready-built and battle-tested. Custom effort goes into the experience: design, flagship environments, the assistant and the "Today" dashboard.
- Access control runs in Payload's data layer (collection and field access functions), not in the user interface. This satisfies brief §19's rule that hiding a button is not security.
- One language means one test toolchain, one type system end to end, and the lowest coordination cost between Claude Code and Codex.
- Schemas as code: content types live in version control, reviewed like any other change.

## Consequences and risks
- **Patch discipline is mandatory.** React Server Components had a critical (CVSS 10.0) remote-code-execution flaw in December 2025, and Next.js shipped further out-of-band security patches in 2026. Dependency monitoring and a fast patch path are Phase 2 requirements, not extras.
- **Payload's direction.** Payload joined Figma in 2025. Both companies state that it stays open source (MIT), and it remains self-hostable. If its direction changes, content is in PostgreSQL and exportable.
- **Admin look and feel.** Payload 4 redesigns the admin with new styling tokens and is working towards WCAG 2.2 AA. We therefore keep Payload 3 admin customizations light (branding, custom dashboard and views through documented APIs), and invest in the full premium admin experience after the 4.x upgrade.
- **Next.js and Vercel coupling.** Next.js runs outside Vercel through its Node server output and adapters (OpenNext for Cloudflare), which ADR-0004 relies on.
- **Cost:** all of these are open-source licences: no licence fees.

## Validation (P1-01 proof of concept)
1. Payload 3.73 or later with Next.js 16.2 or later runs locally on the owner's laptop. Measure memory and startup time against the ADR-0008 R10 budgets.
2. A credential, skill and project relationship can be modelled, with a published-only read access rule enforced in the data layer and the public-data module (R2).
3. Drafts and versions work. Scheduled publishing is deferred (ADR-0008 R6).
4. Hosting measurements (cold start and memory on the ADR-0004 candidate hosts) belong to P1-04 only; P1-01 measures the laptop only (ADR-0008 R5).
5. Lighthouse baseline of a sample public page.

## Sources (checked 2026-12-10)
- Payload releases (3.9x line, security releases): https://payloadcms.com/posts/releases/new-in-payload-release-v3920
- Payload 4 beta announcement: https://payloadcms.com/posts/releases/payload-4-beta-redesigned-admin-tanstack-mcp
- Payload joins Figma: https://www.figma.com/blog/payload-joins-figma/
- React Server Components advisory (CVE-2025-55182): https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components
- Next.js blog, security releases and 16.x: https://nextjs.org/blog
- Node.js release schedule: https://nodejs.org/about/releases/
