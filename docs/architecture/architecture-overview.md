# Architecture overview (preliminary)

**Status:** Proposed, amended by ADR-0008 (R2, R3, R4, R6, R8) and ADR-0009 (C4, C5). It depends on ADR-0003 and ADR-0004 being accepted at Gate G1. Diagrams are text so that any agent can read them.

## 1. Shape of the system

PrinceHQ is **one application over one content core**, with derived views built from the published and public projection.

```
                ┌───────────────────────── Cloudflare edge (DNS, CDN, TLS, WAF) ─────────────────────────┐
 Visitors ──►   │  www.<domain>  → cached public pages                                                    │
                │  admin.<domain> → Cloudflare Access (identity check) → admin routes                     │
                └──────────────┬───────────────────────────────────────────────────────┬─────────────────┘
                               │                                                       │
                     ┌─────────▼────────────────────── PrinceHQ app (Next.js + Payload) ▼───────────────┐
                     │  Public routes via public-data module  Admin / Control center (owner only)       │
                     │  Search API · Inquiry API · Assistant API      Payload: auth, access control,     │
                     │                                              drafts, versions, jobs, uploads    │
                     └──────┬──────────────────────┬───────────────────────────┬──────────────────────┘
                            │                      │                           │
                   ┌────────▼────────┐   ┌─────────▼─────────┐       ┌─────────▼──────────┐
                   │ PostgreSQL      │   │ Object storage    │       │ External services  │
                   │ content, users, │   │ media, documents  │       │ email (notify),    │
                   │ versions, jobs, │   │ (private storage) │       │ AI model (if L3),  │
                   │ search, vectors │   │                   │       │ Turnstile          │
                   └─────────────────┘   └───────────────────┘       └────────────────────┘

 Outside the boundary, with NO connection in either direction:
   owner-resources/ and content-workbench/ (local, private) · AXIIS · FXIL
```

## 2. Boundaries enforced by architecture, not by the user interface

| Boundary | How it is enforced |
| --- | --- |
| Public vs. unpublished | **Public-data module (ADR-0008 R2, ADR-0009 C4).** One server-only module, `apps/web/src/server/public-data/`, is the only path from the database to public output. Search, assistant retrieval and citations all use it when building a response. An index may speed up search, and the module re-checks every hit against the database before returning it. Sitemap, feeds, structured data, social previews, counts and indexes all use the published and public projection. Every call passes `overrideAccess: false` with no user, selects an explicit allow-list of public fields, limits relationship depth, and re-checks eligibility (published **and** public) on every returned record and every populated relationship. Code under the public route group may not import Payload or the Payload config directly; an automated test fails if it does. Underneath, Payload access functions on every collection let anonymous reads return only `published` and `visibility = public`. Tests seed private related records and private fields and prove that neither appears in any public consumer. |
| Owner vs. everyone else | A separate admin hostname, Cloudflare Access in front of it, and Payload authentication with a second factor. No public sign-up (the users collection only allows creation by the owner). **Host boundary (ADR-0008 R4):** the admin interface and Payload's REST and GraphQL endpoints answer only on the admin host. On the public host, `/admin` and `/api/*` return 404, except for an explicit allow-list of public endpoints. GraphQL stays disabled until there is a need for it. In production, the origin validates the Cloudflare Access token on privileged routes (signature, audience and expiry), in addition to Payload's own login. Locally, the admin host is `localhost`. |
| Field-level privacy | Field access rules. For example, a credential ID is readable only when its "publish ID" flag is set. |
| Assistant | The read-only endpoint runs in the web application and retrieves records through the public-data module. The application retains database access and credentials. If L3 is enabled, the model provider receives retrieved passages as input for generation (ADR-0005, ADR-0009 C4). |
| Media | Uploads stay in private storage. The eligibility-checking media route is the authoritative public access path. Authenticated admins access private uploads through signed, expiring URLs (ADR-0009 C4). |
| Projects' live systems | No network path, no shared credentials, no shared database. Demos are recordings or isolated sandboxes. |

## 3. Main flows

- **Public read** follows the edge cache. On a miss, the server renders the page through the public-data module, then caches and tags the response by record.
- **Publish:** the owner presses Publish → Payload saves a version → an `afterChange` hook enqueues jobs: revalidate the affected pages, update the search index, update the assistant index (T5), refresh the sitemap, feeds and preview image → each job is logged. A failed job is retried, then surfaced on the "Today" dashboard.
- **Withdraw (unpublish, or make private):** deadlines per surface (ADR-0008 R3):

  | Surface | Deadline |
  | --- | --- |
  | Search results, assistant answers and citations | Immediate. Eligibility is re-checked against the database when the response is built. |
  | Public pages (HTML) | Target 60 seconds through on-demand revalidation. Hard ceiling 5 minutes through cache lifetime. |
  | Public media | Hard ceiling 5 minutes. Media is served through a route that checks eligibility, CDN caching is at most 5 minutes, and withdrawal triggers a purge. |

  Background jobs carry the record's version. A job for an older version, or for a record that is no longer eligible, does nothing, so a delayed job cannot republish anything. Tests withdraw a record while an indexing or purge job is failing and still meet these deadlines.
- **Scheduled publish:** deferred until a design that does not poll the database is chosen (ADR-0008 R6). No process may query the database on a schedule more often than every 30 minutes.
- **Inquiry:** form → Turnstile check → rate limit → stored in the `inquiries` collection → notification email, which contains no message body if privacy requires it.
- **Assistant (T5)** answers in v1 through L0 search and L1 owner-approved answers. L2 graph lookup and L3 generated answers with citations can ship only after the evaluation set shows a measured gain and the design meets both ADR-0008 R8 controls. Each sentence requires support from a cited passage, and each model call requires an atomic reservation of its worst-case cost before the call and settlement afterwards (ADR-0009 C5).

## 4. What the owner may change, and where (brief §15)

| Layer | Examples | Who changes it | Where |
| --- | --- | --- | --- |
| Ordinary content | Projects, certificates, publications, the Now page | Owner | Control center |
| Approved presentation | Featured items, ordering, homepage sections from a fixed set, theme option from a fixed set, motion level, announcement | Owner | Control center (constrained choices, not free CSS) |
| Administrative configuration | Navigation, contact settings, assistant settings and briefing, metadata | Owner | Control center: settings, with revisions |
| Security-sensitive operations | Sessions, second-factor reset, export, restore | Owner, with re-authentication | Control center: security area |
| Infrastructure | DNS, hosting, keys, backups schedule | Owner and engineer | Provider dashboards, environment variables, IaC; never in the app |
| Source code | New content types, new components, design system | Engineers and agents | Repository, through tasks and review |

## 5. Repository layout (planned for T2)

```
platform/
├── apps/web/              Next.js + Payload application
│   ├── src/app/(site)/    public routes
│   ├── src/app/(payload)/ admin routes (Payload)
│   ├── src/collections/   content types (schemas as code)
│   ├── src/server/public-data/  the only path from the database to public output (ADR-0008 R2)
│   ├── src/design/        tokens, primitives, motion
│   └── tests/             unit, integration, e2e, visual
├── tools/                 local CLIs (workspace init, content inventory, review packet)
├── docs/                  this documentation
└── .github/workflows/     CI: typecheck, lint, tests, a11y, budgets, secret scan
```

## 6. Long-term extensibility

- New content types are new Payload collections with access rules and a template. No routing rewrites are needed.
- Flagship environments are a project tier with sub-collections (milestones, releases, journal, docs). Each flagship has a canonical-domain field for a future move to its own site.
- The full content export (JSON plus Markdown plus media manifest) keeps the content independent of the code.
