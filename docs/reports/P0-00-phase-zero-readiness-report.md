# PrinceHQ — Phase Zero Technical Readiness Report

> **Exported** on 2026-12-10 from the shared report doc (https://claude.ai/artifact/2ewyDat1pCpWw93XYUM8Bk). Two diagrams are replaced by text placeholders here; see the doc for them.


Dec 10, 2026 · @prince

## Summary

PrinceHQ is ready to run Phase Zero on your laptop. It is not yet ready for implementation. The governance, architecture direction, privacy boundary and workspace kit are prepared and tested in my workspace, but nothing has run on your machine yet.

- **Done (Implemented):**
  - the engineering governance and a two-agent collaboration model;
  - 7 architecture decision records (3 Accepted, 2 of them provisionally until G0; 4 Proposed);
  - a preliminary architecture, content model and security baseline;
  - a private workspace layout with an initializer script, 13 fill-in templates and a pre-commit privacy guard;
  - agent onboarding files (`AGENTS.md`, `CLAUDE.md`);
  - two self-contained agent tasks: P0-01 and P0-02.
- **Tested by me, not yet independently verified:** in a scratch repository, the guard blocked 9 of 9 unsafe commits and allowed 3 of 3 legitimate ones. The ignore rules behaved correctly on 14 paths. The initializer never overwrote anything and refused to run inside a Git repository. Under the two-key rule, these only count as Verified after P0-02.
- **Not done, because I cannot do it from here:** environment discovery on your laptop. Your computer connected during this session, but the bridge exposes files, not your Windows shell, and no folder is shared with this chat. P0-01 (Claude Code) does the discovery.
- **Main recommendation (Proposed):**
  - TypeScript throughout: Next.js 16, Payload CMS 3 and PostgreSQL;
  - Neon for the database, Cloudflare R2 for media, and Cloudflare for the edge (CDN, admin protection through Access, Turnstile);
  - the compute host chosen by measurement in a proof of concept;
  - expected baseline cost of about $5 to $10 a month, plus about $10.46 a year for a domain.
- **One flag:** no `.claude` folder exists in your Windows user profile, so Claude Code may not be installed yet. P0-01 has a fallback if so.

Status words follow the project vocabulary: Planned, In progress, Implemented, Verified, Accepted, Blocked, Known limitation. Anything I could not check myself is labelled observed, reported or unknown.

## 1. Understanding of PrinceHQ

PrinceHQ is a permanent, owner-controlled system of record for your professional life. It has three faces over one structured content core.

- **Public headquarters:** a multi-page site whose credibility comes from linked evidence.
- **Control center:** a private admin where you manage everything without touching code.
- **Assistant:** a guide that answers only from published content.

Five constraints shape every technical choice:

1. **Built by one person with AI agents, not a team.** Scope must be phased, and verification must be cheap and automatic.
2. **Privacy is foundational.** The workspace will hold ID documents, unpublished research and confidential project material that must never leak through Git, the website, the assistant or the agents themselves.
3. **Low recurring cost, with real ownership.** Prefer open source and portable standards. Content must never be locked in a vendor's cloud.
4. **Decades of life.** Content outlives every redesign and framework.
5. **Continuity without memory.** Claude Code, Codex and ChatGPT share no history, so the repository must hold the project's entire memory.

I read your brief's "FIXL/FXIL" as one project, FX Intelligence Lab. Its public name remains open decision D-01.

## 2–3. Environment findings and agent capabilities

Only a few facts about your laptop are verified. Everything else is either observed indirectly or reported by you earlier, and P0-01 replaces both with verified results.

| Item | Finding | Basis |
| --- | --- | --- |
| Platform | Windows, x64; the device name is "prince" | **Observed** today through the Claude desktop bridge |
| Claude desktop app | Installed and connected to this chat | **Observed** |
| Shared folders | None yet. The PrinceHQ folder is not shared with this chat. | **Observed** |
| Shell access from this chat | None. The bridge gives a Linux VM with shared folders mounted, not your Windows shell. | **Observed** (the bridge's own error message) |
| Tool folders in your user profile | `.codex`, `.cargo` and `.rustup`, `.ollama`, `.lmstudio`, `.supabase`, `.netlify`, `.gemini`, `.copilot`, `.vscode` | **Observed**, folder names only. Not proof that the tools work. |
| Claude Code | **No `.claude` folder seen**, so it may not be installed under this account | **Observed**. P0-01 confirms with `claude --version`. |
| Windows edition | Windows 11 Home | Reported earlier |
| Hardware | HP ENVY x360 15, i7-8565U, about 8 GB RAM, 256 GB SSD; upgrade to 32 GB plus a 1 TB HDD in progress | Reported earlier |
| Node.js, Git, pnpm, Python, WSL, Docker, GitHub CLI, Codex CLI version | Unknown | P0-01 |

Note: the desktop app reports Node 24.23.0. That is the app's own runtime, not evidence of a system-wide Node installation.

### Agent capabilities that shape the workflow

| Capability | Claude Code | Codex CLI |
| --- | --- | --- |
| Instruction file | Reads `CLAUDE.md`. Since v2.1.277 it falls back to `AGENTS.md` when no `CLAUDE.md` exists. A `CLAUDE.md` containing `@AGENTS.md` loads both. | Reads `AGENTS.md` natively |
| Sandbox on native Windows | **None.** It relies on permission rules (a sandbox is available under WSL2). Git for Windows is optional; it supplies the Bash tool. | Native Windows sandbox ("elevated" mode preferred). Blocks writes outside the working folder and network access without approval. |
| Parallel isolation | Built-in `--worktree` / `-w` flag | Any Git worktree |
| Review support | Can review, but should not review its own work | `/review` and `codex review` modes |
| Git in sandbox | Normal, within the permission rules | Keeps `.git` read-only, so commits need approval or are made by you |

The consequence for our setup: on native Windows, the privacy boundary cannot rely on Claude Code's sandbox. That is one of the reasons the private folders sit physically outside the repository (section 4).

## 4–6. Workspace, private resources and how to submit material

`PrinceHQ` stays a plain folder, and the Git repository is a subfolder of it. Your private material therefore sits physically outside version control, and outside the working directory of any agent started in the repository (ADR-0002).

```
PrinceHQ/                 plain folder (never a Git repository)
├── START-HERE.md         your guide
├── owner-resources/      your raw materials (private)
├── content-workbench/    inventory, extracted facts, conflicts, approved content (private)
├── platform/             the Git repository: code, docs, agent instructions
└── worktrees/            one checkout per agent task
```

I kept your proposed resource structure with three changes. I added `90-restricted/` for documents no AI agent may ever read, `_templates/` for the fill-in forms, and a README in every folder explaining what goes there.

```
owner-resources/
├── 00-inbox/                          unsure? put it here
├── 01-personal-profile/               profile.md
├── 02-photographs/                    originals only; see photo-guidance.md
├── 03-resumes-and-cvs/
├── 04-certificates/                   certificate.md per certificate or program
├── 05-education/                      education.md per program
├── 06-professional-experience/        experience.md per role
├── 07-projects/  AXIIS/  FIXL/  other-projects/   project.md each
├── 08-research/   09-publications/   10-achievements/
├── 11-skills-and-training/   12-social-and-professional-links/   13-contact-information/
├── 14-design-references/   15-media-and-demonstrations/
├── 16-future-initiatives/   17-additional-materials/
├── 90-restricted/                     ID, contracts, transcripts with ID numbers: never read by agents
└── _templates/                        13 fill-in forms
```

**How to submit material:**

1. Drop files in the matching folder. If you are unsure, use `00-inbox/`.
2. Copy a template from `_templates/` beside the files and fill in what you know.
3. Mark anything public explicitly. Contact details and credential IDs are private by default.

Nothing becomes public by being in these folders. Every fact is extracted with its source, cross-checked, and shown to you for approval first. The full guide, with a table for every folder, is `START-HERE.md`. It is generated from the same definition file as the folders, so the two cannot drift apart. Templates are provided for your profile, links, contact details, projects, certificates, education, experience, research, publications and achievements, plus a resource note, photo guidance and a collection checklist.

## 7–8. Governance and the Claude Code / Codex collaboration model

The model keeps your FXIL arrangement and adds isolation and a fixed vocabulary. The architect designs, one agent implements, a different agent verifies, and you approve merges. The full text is in `docs/governance/` and ADR-0006.

**Core rules**

- **Two-key rule.** The agent that implements a task never verifies it.
- **Roles are assigned per task, not per agent.** Claude Code implements and Codex verifies by default. The roles swap for tooling, test and hardening work, so each agent's blind spots get checked by the other.
- **Fixed status words:** Planned, In progress, Implemented, Verified, Accepted, Blocked, Known limitation. Each requires specific evidence.
- **Risk tiers keep the process light:**
  - R1 (documentation, copy) needs only a self-check;
  - R2 (features) needs an independent verifier;
  - R3 (authentication, publication, uploads, assistant, migrations, deployment) adds a security checklist and your sign-off.
- **Your approval is required** for financial, irreversible, publication, account, ownership, deployment and major security decisions. This is the list from brief §23, recorded in governance §6.

**Collaboration mechanics**

| Mechanism | How it works |
| --- | --- |
| Isolation | One task, one branch (`task/<id>-<name>`), one worktree (`PrinceHQ/worktrees/<id>`). Write scopes are declared in the task file. Shared hot files (lockfile, schema, tokens, CI) have one owner at a time. |
| Hand-offs | Files only: task file, then report, then review. Kickoff prompts are three sentences, because the task file is self-contained. |
| External review | A review packet you pass to ChatGPT: task, report, review, `git diff --stat`, and the relevant ADRs. ChatGPT is asked to challenge the work, not to summarize it. |
| Corrections | "Changes required" becomes task `<id>-C1`. Fixes are never applied quietly during a review. |
| Concurrency | Run one active agent at a time until your RAM upgrade is confirmed. After that, only tasks with disjoint write scopes run in parallel, and never an implementer and the verifier of the same task. |
| Safety settings | Never run full-access or skip-permission modes. Claude Code uses permission rules in `.claude/settings.json`. Codex uses its sandbox with approval on request. |

**What changed from FXIL**

- **Simplified:** risk tiers, so documentation tasks skip the separate verifier.
- **Added:** written write scopes, worktrees, a status vocabulary, a review-packet format and the privacy boundary for owner resources.

## 9–11. Technology research, recommended stack and alternatives

I recommend TypeScript throughout, on Next.js 16 with Payload CMS 3 and PostgreSQL. It is the only option that delivers the vision's control center (drafts, versions, scheduling, media, relationships, access control) ready-made, in one language, while staying open source and self-hostable. Status: Proposed. It becomes Accepted after the P1-01 proof of concept and Gate G1.

### Research findings that drove the choice (checked 2026-12-10)

| Finding | Implication |
| --- | --- |
| [Payload](https://payloadcms.com/posts/releases/new-in-payload-release-v3920) is on a steady 3.9x release line with frequent security releases. [Payload 4 is in beta](https://payloadcms.com/posts/releases/payload-4-beta-redesigned-admin-tanstack-mcp), with a redesigned admin. | Start on stable 3.x. Keep admin customizations light until the 4.x upgrade, then invest in the premium admin. |
| [Payload joined Figma in 2025](https://www.figma.com/blog/payload-joins-figma/). Both say it remains open source (MIT). | An acceptable stewardship risk: content sits in PostgreSQL and can be exported. |
| [Next.js](https://nextjs.org/blog) is on 16.5 (December 2026). React Server Components had a [critical RCE in December 2025](https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components), with further out-of-band patches in 2026. | Patch discipline (dependency alerts, fast upgrades) is part of the plan from T2. |
| [Astro joined Cloudflare](https://www.cloudflare.com/press/press-releases/2026/cloudflare-acquires-astro-to-accelerate-the-future-of-high-performance-web-development/) in January 2026 and stays MIT. | A strong content framework, but it would need a second app for the admin. Rejected for complexity. |
| [Payload runs on Cloudflare Workers](https://blog.cloudflare.com/payload-cms-workers/), including with external Postgres. The Workers limits are [128 MB memory and a 10 MB bundle on Paid](https://developers.cloudflare.com/workers/platform/limits). | A credible $5-a-month host, but memory, image processing and scheduling must be proven in a proof of concept. |
| [Vercel Hobby](https://vercel.com/docs/plans/hobby) is non-commercial only, and its [terms](https://vercel.com/terms) allow training on Hobby content. Pro is $20 a month. | Not chosen: conflicts with ownership and budget. |
| Hetzner raised VPS prices [twice in 2026](https://heise.de/-11333037). | Self-managed servers are no longer the obvious cheap option, and they add operations work for a solo builder. |
| The [Neon Free plan](https://neon.com/faqs/managed-postgres-databases-free-tier) offers 1 GB and 100 compute-unit-hours per project, scale-to-zero, and no card. | Free Postgres that fits a low-traffic site and stays portable. |
| [Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/pricing) costs $0.10 / $0.50 per million tokens (prompts up to 100K tokens). | Generated assistant answers cost fractions of a cent, so the assistant is economically sustainable. |
| [CSS scroll-driven animations became Baseline](https://infoq.com/news/2026/12/firefox-159-scroll-animations) in October 2026. Same-document View Transitions are Baseline. | Rich motion is possible with CSS first and fewer JavaScript libraries. |

### Recommended stack

| Layer | Choice | Why |
| --- | --- | --- |
| Language | TypeScript (strict), on Node.js Active LTS (26, with 24 as fallback) | One language end to end, and the strongest fit for agent-assisted work |
| Application | Next.js 16 (App Router) with Payload 3 embedded | One deployable app. Public pages and admin share the type-safe content model. |
| Database | PostgreSQL (Neon) | Relationships, full-text search, pgvector; portable |
| Media | Cloudflare R2, through Payload's S3-compatible storage | No egress fees, 10 GB free, portable API |
| Edge and security | Cloudflare DNS, CDN, Access (admin), Turnstile, Web Analytics | Free plans with defense in depth |
| Styling and motion | Design tokens with CSS Modules; CSS-first motion; Motion library only where needed | Protects a distinctive design system |
| Assistant | AI SDK (provider-agnostic), Claude Haiku 5.5 by default, pgvector | Cheap, swappable, layered |
| Testing | Vitest, Playwright (3 engines, visual), axe, Lighthouse CI, gitleaks | Covers every verification category in brief §20 |
| Tooling | pnpm workspace; GitHub (private repository) plus Actions for CI | Standard and free at this scale |

### Alternatives considered and why they lost

| Alternative | Reason |
| --- | --- |
| Astro, plus a separate headless CMS | Two apps to build and secure. The admin problem stays unsolved. |
| SvelteKit or Nuxt, with a custom admin | Months spent rebuilding CMS features instead of the experience |
| Go or Rust backend | No benefit for I/O-bound, edge-cached content. Two languages, and a custom admin anyway. |
| Python (FastAPI) backend | Familiar from AXIIS, but it means two languages and no comparable admin |
| Hosted CMS (Sanity, Contentful) | Content locked in the vendor's cloud, with usage pricing |
| Directus or Strapi | Weaker code-first typing, and a separate app |

## 12. Preliminary system architecture

PrinceHQ is one Next.js and Payload application over one PostgreSQL content core. It sits behind Cloudflare's edge, with the admin on its own hostname behind Cloudflare Access. There are no microservices. The few derived services (search index, feeds, assistant index) are rebuilt from published records by publish jobs.

&#91;embedded content: Architecture · edge, app, data stores, and what stays outside\]

Visitors and the owner arrive through separate hostnames. Your private folders and your other projects have no path into the system.

**Boundaries enforced in the architecture, not the UI (brief §19)**

| Boundary | Enforcement |
| --- | --- |
| Published vs. unpublished | Payload access functions on every collection, so anonymous reads return only records that are published and public. Integration tests try to read drafts and must fail. |
| Owner vs. everyone | A separate admin hostname, then Cloudflare Access, then Payload login with a second factor. No public sign-up. |
| Field-level privacy | Field access rules. For example, a credential ID is only readable when its publish flag is set. |
| Assistant | A separate published-only index, with no database credentials and no write tools |
| Private media | A private bucket or prefix with signed, expiring URLs. Public media is copied on publish. |
| Project systems (AXIIS, FXIL and other private work) | No network path, credentials or database in common. Demos are recordings or sandboxes. |

**What you can change without code (brief §15)**

- Ordinary content.
- Approved presentation choices from designed options: featured items, ordering, homepage sections, theme, motion level, announcement.
- Administrative settings: navigation, contact, assistant briefing and metadata.
- Security operations, with re-authentication.

Infrastructure stays in provider dashboards, and new content types or components stay in code. The detailed version, including the publish, inquiry and assistant flows, is in `docs/architecture/architecture-overview.md` and `content-model.md`.

## 13. Security and privacy strategy

The strategy is layered defense, with private-by-default everywhere. Every privacy control has at least one backup control, so a single mistake is contained. Full threat table: `docs/security/security-baseline.md`.

| Risk | Primary control | Backup control |
| --- | --- | --- |
| Private files reaching Git | Physical separation: private folders sit outside the repository | `.gitignore` rules, plus a pre-commit guard that blocks private paths, secrets, personal document and media types, files over 5 MB and secret-shaped strings |
| Agents reading private files | Private folders sit outside the agents' working directory; `90-restricted/` is never read | Claude Code deny rules (created in P0-01) and Codex's sandbox. Content tasks must name exact paths. |
| Unauthorized admin access | Cloudflare Access on the admin hostname | Payload login with a second factor, rate limiting, short sessions, no sign-up |
| Publishing by accident | Everything starts as draft and private; state and visibility are separate | A pre-publish scan for phone numbers, emails, ID numbers and keys; preview; one-click unpublish; versions |
| Access-control bugs | Rules in Payload's data layer, deny by default | Negative integration tests on every collection |
| Malicious uploads | MIME allowlist plus magic-byte checks and size limits | Metadata stripping; uploads never served as executable; a private bucket |
| XSS and injection | React escaping, sanitized Markdown, ORM queries | Strict Content-Security-Policy with nonces |
| Assistant leaks or prompt injection | A published-only index with no tools | Mandatory citations, an adversarial evaluation set, a spending cap |
| Supply chain and framework CVEs | Lockfile, dependency review in every task | Automated update PRs, a CI audit, fast patching of Next.js and Payload releases |
| Data loss | Version history | Nightly `pg_dump` to separate storage, plus a quarterly restore drill with evidence |

Tasks touching authentication, publication, uploads, the assistant, migrations or deployment are rated R3. They need negative tests, which the verifier runs itself, and your sign-off.

## 14–15. Infrastructure, deployment and costs

The expected baseline is about $5 to $10 a month, plus about $10.46 a year for a .com domain, plus capped assistant usage. Nothing has been bought or provisioned. Every paid item, and every account in your name, needs your approval (ADR-0004).

**Compute host: chosen by measurement, not assumption**

| Option | Cost | Decides on |
| --- | --- | --- |
| A. Cloudflare Workers (Paid), through OpenNext, with Postgres via Hyperdrive | $5 a month minimum | Whether Payload fits within 128 MB of memory and a 10 MB bundle, how images are handled (no `sharp`), and whether scheduling works through Cron Triggers |
| B. A Node container on Railway (Hobby) | $5 a month minimum, which includes $5 of usage | Measured memory and usage after 7 days |

I lean towards A if the proof of concept passes, and B otherwise. The database (Neon) and storage (R2) are the same in both, so switching is cheap.

**Costs by category**

| Category | Items | Cost |
| --- | --- | --- |
| Local development | Node, Git, pnpm, Playwright, editors | $0 (Claude Code and Codex are your existing subscriptions) |
| Initial | A .com domain through Cloudflare Registrar, at cost | About $10.46 a year, renewing at the same price |
|  | A portrait photo session (optional) | One-off, at your discretion |
| Recurring baseline | Compute (A or B) | $5 a month minimum |
|  | Neon Free; R2 within 10 GB; Cloudflare DNS, CDN, Access, Turnstile, Analytics; Resend Free (3,000 emails a month, 100 a day); a private GitHub repository | $0 |
| Usage-based | Assistant (Claude Haiku 5.5): about $0.0006 per generated answer | Capped, for example at $5 a month. Search and briefing answers are free. |
| Future scaling | Neon Launch at $0.106 per compute-unit-hour; R2 at $0.015 per GB-month; Workers or Railway usage beyond what is included | Only if free limits are reached. Alerts are set before launch. |
| Optional premium | Vercel Pro, paid analytics, paid email tiers | Not planned |

**Deployment path**

CI runs on every pull request: type check, lint, tests, accessibility, budgets and secret scanning. Preview deployments follow from T2. Production deploys only after Gate G3 and your explicit approval. Free tiers have hard limits, so the launch checklist includes usage alerts and an upgrade path for each service.

## 16–18. Design system, content management and assistant

### 16. Design system engineering

Agents build pages only from a closed vocabulary. Missing pieces become design-system tasks, never one-off styles. The layers are built in order:

1. **Tokens:** colour, type, spacing, radius, motion and breakpoints.
2. **Primitives:** about 13 layout and text components.
3. **Patterns:** specimen label, catalogue list, timeline column, command palette, reading layout and others.
4. **Templates:** about 10.

The visual direction under review is "Strata", from the Stage 1 assessment. An alternative is mocked up for comparison before you choose (decision D-10). Every template is reviewed through:

- screenshots at 375, 768 and 1440 px, in light and dark;
- motion on and off;
- Playwright visual regression;
- a design review by an agent that did not build it, plus you for key pages.

Owner configuration is limited to designed options, never raw CSS. Details: `docs/design/design-system-approach.md`, ADR-0007.

### 17. Content management

Payload collections define about 20 record types as code, with typed relationships stored once and shown from both sides. State (draft, scheduled, published, archived) is kept separate from visibility (public, unlisted, private), with field-level privacy on top. Status fields are honest; for example, education has "coursework completed" as a distinct state.

Timeline, skill evidence pages, counts, search, feeds and sitemap are all **derived** by publish jobs. Approved content from the workbench is imported as **drafts only**, through a CLI that you then publish from the control center. Schema changes are reviewed migrations, run by one task at a time. A full export (JSON, Markdown and a media manifest) keeps content independent of the code. Details: `docs/architecture/content-model.md`, `docs/content/resource-pipeline.md`.

### 18. AI assistant

The assistant is layered, and the language model is the last resort rather than the first (ADR-0005):

| Layer | Handles | Cost |
| --- | --- | --- |
| L0 | Instant search | ≈ $0 |
| L1 | Briefing answers you approve | ≈ $0 |
| L2 | Structured graph lookups ("which projects show X") | ≈ $0 |
| L3 | Generated answers with mandatory citations | About $0.0006 each, on Claude Haiku 5.5 |

The assistant reads a published-only index and has no tools that can write. It treats retrieved content as data, never as instructions. A Turnstile check, rate limits and a hard monthly cap (which switches off L3 only) control abuse and cost. A 50-to-100-question evaluation set, including adversarial questions and things you have never done, gates every change. The provider sits behind an interface (AI SDK), so it can be replaced without rebuilding the site.

## 19. Persistent project knowledge

The repository is the only shared memory. Each topic has exactly one authoritative file, and agent instruction files point to those files rather than copying them.

| Need | Single source of truth |
| --- | --- |
| Agent onboarding (all agents) | `AGENTS.md`: short, the rules that are never broken, and a map of where things are |
| Claude Code specifics | `CLAUDE.md`: imports `@AGENTS.md`, then adds four Claude-only notes |
| Documentation map | `docs/README.md` |
| Why each choice was made | `docs/decisions/` (ADRs; Accepted ones are immutable and replaced by a newer ADR) |
| Where we are | `docs/status/project-status.md`: phase, item statuses, open decisions, known issues, technical debt |
| Where we are going | `docs/status/roadmap.md` |
| What each agent did, and what was verified | `docs/reports/<task>-report.md` and `-review.md` |
| Your own words | `docs/vision/01` and `02`, kept verbatim and never edited; the Stage 1 assessment as `03` |

**Cold-start protocol** (for any restarted or replaced agent):

1. Read `AGENTS.md`.
2. Read `project-status.md`.
3. Read the assigned task file.
4. Read the ADRs it names.
5. Run `git status` and `git log`.

An agent with no task file does nothing and asks for one. Anything agreed in a chat is not binding until it is written into these files. That rule prevents a restarted agent from contradicting earlier agreements.

## 20. Development roadmap

The build runs in seven phases separated by gates. Nothing moves on until the gate above it is met. Content collection and design exploration run alongside from today. Dates come after P0-01, once your machine and available hours are known.

&#91;embedded content: Roadmap · seven phases, six gates, two parallel tracks\]

The first public launch is the end of T3: a small, finished, credible site. The order is driven by dependencies:

- proof before foundations;
- tokens before pages;
- the content model before admin views and import;
- published content before the assistant.

Entry and exit criteria for each phase are in `docs/status/roadmap.md`.

## 21–22. Risks, dependencies and outstanding decisions

### 21. Initial engineering risks

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Scope outgrows one person's capacity | High | High | Phased gates, a narrow first launch (T3), and risk tiers that keep low-risk work light |
| An 8 GB laptop cannot run a dev server, a database and two agents | High until the upgrade | Medium | One agent at a time; a cloud dev database (Neon branch) rather than Docker; P0-01 measures |
| Claude Code not installed, or no sandbox on native Windows | Medium | Medium | Fallback in P0-01 (Codex implements); permission rules; the physical privacy boundary |
| Next.js or React security vulnerabilities | Certain over time | High | Patch path, dependency alerts, CI audit from T2 |
| Payload 4 migration effort | Certain | Medium | Thin Payload 3 admin customizations; upgrade planned as its own task after 4.x is stable |
| Workers limits (memory, bundle, images) | Medium | Medium | The proof of concept decides; host B as fallback, with the same database and storage |
| Free-tier changes or limits | Medium | Low to medium | Portable standards (Postgres, S3), usage alerts, documented upgrade paths |
| Private material reaching an agent's provider | Low | High | Folders outside the repository, `90-restricted/`, deny rules, content tasks naming exact paths |
| Inconsistent personal facts (degrees, certificate counts) | High | High for credibility | The reconciliation process: conflicts reported, no status upgraded, your approval required |
| Content not ready when the software is | High | High | The content track starts now and runs in parallel; empty sections hide themselves |
| Context loss between agents | Medium | Medium | Repository-as-memory, cold-start protocol, file-based hand-offs |

### 22. Dependencies and outstanding decisions

**What must come first**

- P0-01 before P0-02, and both before Gate G0.
- G0 and the real environment facts before the proof of concept (T1).
- An accepted stack and host (G1) before the foundations (T2).
- Design tokens before any page.
- The content model before admin views and the import.
- Published content and search before the assistant (T5).

**Your decisions**, also tracked in `project-status.md`:

| ID | Decision | Needed by |
| --- | --- | --- |
| D-01 | FIXL and FXIL are one project? Which name is public? | G0 |
| D-02 | Accept the workspace layout and the disk location of `PrinceHQ` (preferably on the SSD) | P0-01 |
| D-03 | Accept the collaboration model (ADR-0006) | G0 |
| D-14 | Target date for the first launch | G0 |
| D-04 | Agents on native Windows or WSL2 | After P0-01 |
| D-05, D-06 | Stack and host (ADR-0003, ADR-0004); the accounts you create | G1, before P1-04 |
| D-07 | Private GitHub repository under your account | Before T2 |
| D-09 | Monthly cost ceiling | Before P1-04 |
| D-10 | Visual direction | End of design exploration |
| D-08, D-11, D-12, D-13 | Domain, positioning line, public status of Alignvate, content licence | Before T3 and T4 |

**Facts waiting on your resources:**

- whether your UNILAK Software Engineering degree is completed or in progress;
- the structure of the 16 IBM certificates (courses within programs?);
- the build status of your named portfolio projects.

## 23–24. Files created and verification actually performed

### 23. Files and directories created

All files were created **in my cloud workspace, not on your laptop**, because no folder was shared with this chat. They are delivered as the kit `PrinceHQ-kit.zip`: 57 files under `platform/`, including this report exported as Markdown.

| Location in the kit | Files | Contents |
| --- | --- | --- |
| `platform/` (root) | 6 | `AGENTS.md`, `CLAUDE.md`, `README.md`, `.gitignore`, `.gitattributes`, `.editorconfig` |
| `platform/.githooks/` | 1 | `pre-commit` privacy guard |
| `platform/tools/workspace/` | 1 | `init-workspace.mjs`: a zero-dependency, never-overwrite initializer |
| `platform/templates/resource-kit/` | 14 | `folders.json` (the folder definitions) and 13 owner templates |
| `platform/templates/workspace/` | 4 | `START-HERE.md` template, workbench README and inventory CSV header, worktrees README |
| `platform/docs/vision/` | 3 | Your two documents, verbatim; the Stage 1 assessment |
| `platform/docs/governance/` | 5 | Governance, collaboration model, task, report and review templates |
| `platform/docs/decisions/` | 8 | ADR template and ADR-0001 to ADR-0007 |
| `platform/docs/architecture/`, `security/`, `content/`, `engineering/`, `design/`, `operations/` | 8 | Architecture, content model, security baseline, resource pipeline, standards, design approach, environment, cost model |
| `platform/docs/status/`, `tasks/`, `reports/`, `docs/README.md` | 7 | Status, roadmap, P0-01, P0-02, backlog, this report, documentation map |

The private folders (`owner-resources/` with its 20 top-level folders, `content-workbench/`, `worktrees/`, `START-HERE.md`) are **not** in the zip. The initializer creates them on your laptop during P0-01, so that its never-overwrite guarantee also covers anything you already have.

### 24. Commands and verification performed

| Activity | What was run | Result |
| --- | --- | --- |
| Technology research | 27 web searches across official docs, release notes and pricing pages | Findings in section 9, with sources |
| Device check | Claude desktop bridge: device information; one shell attempt | Windows x64 connected; no shared folders; the shell is a Linux VM without your Windows tools |
| Initializer: dry run, apply, re-run, check | `node tools/workspace/init-workspace.mjs` in a scratch workspace (Linux, Node 22.23.5) | 68 items created. On the re-run: 0 created, 40 kept, and an edited README was preserved. `--check` reported 0 missing (exit 0). |
| Initializer refuses inside a Git repository | Ran with `PrinceHQ` itself made a Git repository | Refused with a clear error; nothing was created |
| Initial commit of the kit through the guard | `git init`, `core.hooksPath`, commit of all kit files (57 in the final run, which repeated every test below on the finished kit: 20 of 20 checks passed) | Committed. No tracked path contains private names. |
| Guard: unsafe commits | `.env`, `.pem`, PDF outside assets, `private/`, `content-workbench/`, a 6 MB file, an AWS-shaped key, a credential URL, an uppercase `.JPG` in a folder name with spaces | **9 of 9 blocked**, each with the expected message |
| Guard: legitimate commits | Normal text file, image in `apps/*/public/`, `.env.example` | **3 of 3 committed** |
| Ignore rules | `git check-ignore` on 10 paths that must be ignored and 4 that must not | 14 of 14 correct (for example, `*.sql` migrations stay tracked; `.env.example` is not ignored) |
| Private folder outside the repository | `git -C ../owner-resources rev-parse` | Not inside any repository |
| Document references | Script checking every path cited in `AGENTS.md`, `CLAUDE.md`, the docs map and the tasks | All exist, except 11 that are intentionally future: files P0-01 creates, test paths, and reports |

These are my own tests of my own work. Under the two-key rule they count as **Implemented**, not Verified, until P0-02. They also ran on Linux, not on Windows with Git Bash. P0-01 repeats them on your machine.

## 25. Known limitations

- **Nothing has run on your laptop.** Every environment fact is observed indirectly or reported earlier. Tool versions are unknown until P0-01.
- **Self-tested only.** The guard, ignore and initializer tests were run by me, on Linux (Git 2.43, Node 22.23.5). Behaviour under Windows Git Bash, especially in the hook script, still has to be shown by P0-01 and P0-02.
- **Claude Code permission rule syntax was not verified.** P0-01 writes `.claude/settings.json` from the current documentation and proves one rule by attempting a refused read.
- **Costs are list prices as checked on 2026-12-10.** Some figures came from reputable third-party summaries of official pricing pages. Verify them on the provider page before any account is opened.
- **Hosting is unresolved by design.** Workers memory, bundle and image limits are known risks that only the proof of concept can settle.
- **Payload 4 timing is unknown.** The upgrade is planned, not scheduled.
- **No application, design system or content exists yet.** That is intended at this stage; this phase prepares the foundation.

## 26. Recommended first assignments and your steps

The first two assignments are Phase Zero tasks, and you are authorized to run them now. Do the steps below **one after another, not at the same time**, except step 5. Implementation assignments (P1-xx) wait for Gate G0.

### Step 1, in File Explorer (where PrinceHQ should live, preferably on the SSD): place the kit

Create the `PrinceHQ` folder if it does not exist. Extract `PrinceHQ-kit.zip` into it, so that you end up with `PrinceHQ\platform\AGENTS.md`. If `PrinceHQ\platform` already exists, stop and tell me.

Alternative: share the `PrinceHQ` folder with this chat (+ menu, then **Add folder**), and I will place the files there myself.

### Step 2, in PowerShell (any directory), only if Claude Code is missing: install it

Run `claude --version`. If the command is not found, choose one of these:

- Install Claude Code with the official installer, `irm https://claude.ai/install.ps1 | iex`. Git for Windows is recommended alongside it. This takes a few minutes, and the laptop must stay online.
- Or run P0-01 with Codex and let Claude Code verify it later. The task file allows this swap.

### Step 3, in PowerShell (directory `PrinceHQ\platform`): run P0-01 with Claude Code

- **Run:** start `claude`, then paste the kickoff prompt from `docs/tasks/P0-01-environment-discovery-and-workspace-install.md`.
- **What it does:** discovers your environment, installs the private folders without overwriting anything, initializes Git with the privacy guard, proves the guard works and writes its report.
- **How long:** about 15 to 30 minutes. The laptop must stay awake and online until the agent stops.

### Step 4, in PowerShell (directory `PrinceHQ\platform`): run P0-02 with Codex, after step 3 finishes

- **Run:** `git switch task/P0-01-environment`, then `codex`, then paste the kickoff prompt from `docs/tasks/P0-02-independent-verification-of-P0-01.md`.
- **How long:** about 10 to 20 minutes. Keep the laptop awake and online.

### Step 5, in File Explorer (directory `PrinceHQ\owner-resources`): start collecting, at any time after step 3

This step can run alongside everything else. Begin with the first-priority items in `_templates/collection-checklist.md`.

### Step 6: review Gate G0

Send this report, `docs/reports/P0-01-report.md` and `docs/reports/P0-01-review.md` to ChatGPT for challenge, and to me. Then record your answers to D-01, D-02, D-03 and D-14.

### After Gate G0 (briefs in `docs/tasks/backlog.md`)

| Task | Implementer, then verifier | Purpose | Runs alongside |
| --- | --- | --- | --- |
| P1-01 | Claude Code, then Codex | Local proof of concept: Payload 3 and Next.js 16 on PostgreSQL. Covers relationships, published-only access, drafts and versions, scheduling, memory use. | P1-02, but one after the other until the RAM upgrade is confirmed |
| P1-02 | Codex, then Claude Code | A zero-dependency content inventory CLI. It never reads file contents beyond hashing and skips `90-restricted/`. | P1-01 (their write scopes do not overlap) |
| D-1 | Me, then you | Mock-ups of the visual direction (Strata and an alternative) | Everything |
| P1-04 | Claude Code, then Codex (R3) | Hosting proof of concept on host A and/or B | Nothing. It needs your accounts and spending ceiling first. |

## 27. Overall technical readiness assessment

PrinceHQ is **ready to execute Phase Zero on your laptop** and **not yet ready for implementation**. The plan, the rules and the safety net exist. The facts about your machine and an independent check of the safety net are still missing. The two Phase Zero tasks, P0-01 then P0-02, close that gap. After them comes Gate G0, with your answers to D-01, D-02, D-03 and D-14.

| Area | Readiness | What is still needed |
| --- | --- | --- |
| Product understanding and direction | Ready | Your G0 confirmation |
| Governance and agent collaboration | Ready (Implemented) | First real use in P0-01 and P0-02; your acceptance of ADR-0006 |
| Privacy boundary and Git safety | Ready, pending verification | P0-01 on Windows, then independent re-test in P0-02 |
| Owner resource collection | Ready once P0-01 creates the folders | Your materials, starting with the checklist |
| Development environment | **Not ready (unknown)** | P0-01 discovery; Claude Code installation if it is missing |
| Technology stack | Recommended, Proposed | P1-01 measurements, then Gate G1 |
| Hosting and costs | Shortlisted, Proposed | P1-04 after your accounts and spending ceiling |
| Design system | Direction proposed | Mock-ups (D-1), then your choice |
| Content | Not started (expected) | Collection, then inventory (P1-02), then reconciliation |

My confidence is high in the architecture direction and the privacy design, because each rests on cited, current sources and on tests that passed. It is moderate on hosting until it is measured, and on schedule until P0-01 shows the machine and you set a target date.

## Sources

All checked 2026-12-10. The same links appear in the ADRs in the kit.

- Payload: [release v3.92](https://payloadcms.com/posts/releases/new-in-payload-release-v3920) · [Payload 4 beta](https://payloadcms.com/posts/releases/payload-4-beta-redesigned-admin-tanstack-mcp) · [joins Figma](https://www.figma.com/blog/payload-joins-figma/) · [on Cloudflare Workers](https://blog.cloudflare.com/payload-cms-workers/)
- Next.js and React: [Next.js blog (16.5, security releases)](https://nextjs.org/blog) · [React Server Components advisory](https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components)
- [Node.js releases](https://nodejs.org/about/releases/) · [Astro joins Cloudflare](https://www.cloudflare.com/press/press-releases/2026/cloudflare-acquires-astro-to-accelerate-the-future-of-high-performance-web-development/)
- Agents: [Claude Code memory and AGENTS.md](https://code.claude.com/docs/en/memory) · [Claude Code worktrees](https://code.claude.com/docs/en/worktrees) · [Claude Code setup on Windows](https://code.claude.com/docs/en/setup) · [Codex on Windows](https://developers.openai.com/codex/windows)
- Hosting and data: [Neon Free plan](https://neon.com/faqs/managed-postgres-databases-free-tier) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits) · [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Railway plans](https://docs.railway.com/pricing/plans) · [Vercel Hobby](https://vercel.com/docs/plans/hobby) · [Vercel terms](https://vercel.com/terms) · [Hetzner 2026 prices](https://heise.de/-11333037)
- Edge and services: [Cloudflare Access](https://www.cloudflare.com/products/access/) · [Cloudflare Registrar (.com)](https://www.cloudflare.com/application-services/products/registrar/buy-com-domains) · [Resend pricing](https://resend.com/pricing)
- AI: [Claude API pricing](https://platform.claude.com/docs/en/about-claude/pricing) · [AI SDK](https://ai-sdk.dev/docs)
- Web platform: [scroll-driven animations Baseline](https://infoq.com/news/2026/12/firefox-159-scroll-animations) · [same-document View Transitions Baseline](https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available) · [cross-document view transitions status](https://web-platform-dx.github.io/web-features-explorer/features/cross-document-view-transitions)
