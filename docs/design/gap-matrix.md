# Strata / Studio: gap matrix

From the existing site (`main` after the P2-01, P2-02 and P2-03 merges) to the Strata / Studio standard (`DESIGN.md`), reviewed on 2026-12-15.

- **Keep:** stays as it is.
- **Redesign:** same function, new presentation.
- **Extend:** new capability.
- **Defer:** a later wave, with its dependency.

## Waves

| Wave | Scope |
| --- | --- |
| S1 | Design system and the homepage vertical slice |
| S2 | Navigation, route templates and every page |
| S3 | Rich detail interactions and admin appearance controls |
| S4 | The assistant |

## The matrix

| Area | Today | Decision | Wave | Dependencies and risks |
| --- | --- | --- | --- | --- |
| Stack, data model, public-data boundary, drafts and publication | Next.js 16, Payload 3, the public-data module, the review queue | **Keep** | — | None. Any change needs a separate verification (ADR-0012). |
| URLs | `/work`, `/collections`, `/laboratory`, `/record`, `/archive`, `/writing`, `/about`, `/ask`, `/correspondence`, `/cv`, `/colophon` | **Keep.** New labels point to the same URLs; nothing breaks. | S2 | Research has no route yet (see the Research row). |
| Tokens | P2-01 museum tokens; P2-04 climates (archived branch) | **Redesign** into `tokens.css` per DESIGN.md §2. Reuse the P2-04 contrast test. | S1 | Brass and stone on paper fail contrast (DESIGN.md §2.2). Enforced by a unit test. |
| Typography | Geist, Geist Mono, Newsreader, self-hosted | **Keep** the faces; **redesign** the scale | S1 | None |
| Header and navigation | Museum wings, static | **Redesign:** Work ▾, Research, Writing, Record ▾, About, Search, Contact; frosted header on scroll; `<details>` dropdowns enhanced | S1 (header), S2 (every route) | The keyboard order bug in P2-03 is admin-only and not affected. |
| Homepage | Atrium with wing cards | **Redesign:** the hero with portrait, the focus strip, the AXIIS and FXIL showcases, the PrinceHQ entry, capabilities, a record preview, contact, the footer | S1 | Portrait needs the public media route (below). With no data, sections hide. |
| Client behaviour | None (ADR-0010 D3) | **Extend:** one first-party enhancement module, external, no inline, no hydration (ADR-0015) | S1 | Must keep `script-src 'self'`. Budget 25 KB compressed. |
| Page transitions | None | **Extend:** cross-document View Transitions in CSS | S1 | Browsers without support simply navigate. |
| Search | `/ask` GET form, server search | **Keep** the route; **extend** with the Ctrl/Cmd+K palette over a public search index | S1 | The index must come from the public-data module only. Verified in S1-V. |
| Public media | Not served (P1-05 planned) | **Extend:** the eligibility-checked media route (ADR-0010 D9), first for the hero portrait and project covers | S1 | Privacy-sensitive: separate verification (S1-V). |
| Homepage configuration | Wings global (labels and intros) | **Extend:** a `home` global with typed fields (DESIGN.md §9) | S1 | Schema change; synthetic seed only on `dev`. |
| Flagship showcases | P2-02 exhibits: AXIIS console, AXIIS architecture, FXIL pipeline, PrinceHQ ledger | **Redesign** the framing; **keep** the honest exhibit content and labels. No returns-like charts. | S1 | Existing exhibit tests (including the private-terms check) must keep passing. |
| Project pages | `/work/[slug]` with exhibit blocks | **Redesign** the template: overview, public architecture, journey, evidence, related | S2 | Long titles, missing cover, no blocks |
| Collections and laboratory | Lists with query-string filters | **Redesign;** keep the shareable filters | S2 | — |
| Record | Experience, education, skills; no dates (ADR-0013) | **Redesign:** the one Strata timeline motif, ordered by `order`, never by date | S2 | Must stay date-free. |
| Credentials | `/archive` and `/archive/[slug]`, programme and course hierarchy | **Redesign** with a verification link and the course hierarchy, without duplicate counts | S2 | The P2-01-C1 credential-ID fix must be merged first. |
| Writing | Notes (essay, note) and decision records | **Redesign** the reading layout: 68ch, table of contents, copy link, print styles | S2 | — |
| Research | Not a separate archive | **Extend:** a research note kind with methods, findings, limitations and status; a `/research` route | S2 | Content model change. FXIL research content needs owner approval. |
| About, Contact, CV, Colophon | Server pages; contact channels by POST | **Redesign;** keep the POST channels | S2 | Contact buttons currently always show (P2-01-C1 trade-off). S2 adds a public "channel enabled" flag so an unset channel is hidden. |
| 404, loading and error states | Basic | **Redesign** | S2 | — |
| Media lightbox, image reveal, timeline interactions | None | **Extend** | S3 | Focus trap and restore; touch |
| Admin appearance controls | None | **Extend:** motion level, effects, section order, branding variants | S1 (motion level and home), S3 (rest) | Typed values only, no CSS injection |
| Admin look | Restyled Payload admin | **Keep** for now; align its tokens | S3 | The owner said the admin matters less than the site. |
| Assistant launcher and panel | `/ask` page | **Defer** | S4 | Needs the approved assistant plan, provider, rate limit and cost cap. |
| Theme switch (light and dark) | Not available | **Defer** | After S2 | Both surfaces must already feel finished; optional per the brief. |
| Hydration and nonce CSP | Off until P1-04 | **Defer** | P1-04 | ADR-0010 D3 |
