# P2-02: Flagship exhibits. AXIIS interface study, FXIL research pipeline, PrinceHQ build ledger

| Field | Value |
| --- | --- |
| Phase | T2, Experience |
| Implementer | Codex (`codex --sandbox workspace-write --ask-for-approval on-request`) |
| Review | The lead architect reviews the diff directly (ADR-0012). |
| Branch / worktree | `task/P2-02-exhibits` from `main` (after the baseline) in `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-02`. The owner creates the worktree. |
| Write scope | **Only** `apps/web/src/exhibits/**` and `docs/reports/P2-02-report.md`. No `package.json` changes, no new dependencies. |
| Heavy | No. Do not run `next build` or the dev server: Claude Code is building in parallel. You may run `pnpm --filter web exec vitest run src/exhibits` and `pnpm --filter web exec tsc --noEmit`. |
| Expected duration | 2 to 3 hours |
| Approvals | Ask the owner to approve only `git add` and `git commit`, plus the `pnpm install --frozen-lockfile` step if `node_modules` is missing in the worktree. |

## Purpose
Each flagship needs an exhibit a visitor can explore, and that proves the depth of the work without exposing anything private. You build these as **self-contained React server components** that render static HTML and SVG.

**They must work without client JavaScript**, because public pages do not hydrate before P1-04. Interaction uses only CSS: `:target` tabs, `<details>`, hover and focus states, and CSS animation with a `prefers-reduced-motion` fallback.

Every visual that resembles a real interface is labelled **"Interface study: a reconstruction for illustration, not a screenshot."**

## Contract
- `apps/web/src/exhibits/index.ts` exports `getExhibit(key: string): React.ComponentType | null` and `EXHIBIT_KEYS`.
- One folder per exhibit, each with a component, a CSS Module and a `data.ts` holding the text and structure.
- All text lives in `data.ts`, written in elevated, exact, professional English: measured and authoritative, never boastful, no superlatives, no invented numbers.
- Typography and colour come from CSS variables already defined in `apps/web/src/styles/tokens.css`. AXIIS uses its own palette, defined inside its module.

## Exhibit 1: `axiis-console` (AXIIS Signal Console, interface study)
**Facts you may use** (public cut, approved by the architect):
- **Identity.** AXIIS is a sovereign personal AI system: one person's autonomous intelligence layer that plans, remembers and acts across devices, under governed autonomy.
- **Name history.** It began as "Jarvis AI" (goal: a Jarvis-like personal autonomous intelligence OS), then became "Axis", then AXIIS.
- **Core modules.** Brain, LLM Advisory, Governance Engine, Adaptive Intelligence, Stabilization Engine, Security Engine, Persistence Layer, Mobile and Dashboard Server, Integration Layer.
- **Stack.** Python and FastAPI back end; PostgreSQL persistence; a multi-provider model priority chain with fallbacks (do **not** name providers or models).
- **Original requirements:**
  - conversational intelligence;
  - persistent memory;
  - autonomous decisions within boundaries;
  - cross-device operation (computer, phone, tablet) with file transfer;
  - a monitoring dashboard of goals, logs and actions;
  - productivity management (email triage, drafting, reminders, calendar);
  - deadline alerts;
  - approval flows for sensitive operations.
- **Non-negotiable constraints:**
  - no payment execution;
  - no credential entry;
  - no destructive actions;
  - no CAPTCHA or applicant-tracking bypass;
  - never bypass device authentication or escalate privileges;
  - OS-supported interfaces only;
  - every action logged;
  - every risky action behind an explicit approval gate.
- **Signal Console design language:**
  - fonts: Space Grotesk, Inter and JetBrains Mono (use the closest available families or the system stack; do not add font packages);
  - colours: violet `#6C63FF`, teal `#00D4AA` and amber `#FFB454` on `#0A0A0F`.
- **Never show:** file paths, ports, hostnames, provider names, keys, real logs.

**What to build:** a framed console reconstruction about 1100 px wide, inside a "museum vitrine" frame with its label.
- **Sidebar:** sections Overview, Goals, Approvals, Memory, Actions log, Integrations and Governance, switchable with CSS `:target` anchors.
- **Overview:** status tiles for the modules, as illustrative states, not live data.
- **Approvals:** a queue of example requests ("Send drafted reply to a recruiter: awaiting approval"), with the gate explained.
- **Governance:** the constraint list as a rule register.
- **Actions log:** illustrative entries with risk tiers.
- **Captions:** a caption strip that explains what each panel demonstrates about the design.

## Exhibit 2: `axiis-architecture` (diagram)
A server-rendered SVG of the module architecture, organised in four layers:
1. Interfaces: chat, dashboard, mobile.
2. Cognition: Brain, LLM Advisory, Adaptive Intelligence.
3. Control: Governance Engine, Security Engine, Stabilization Engine.
4. Substrate: Persistence Layer, Integration Layer.

Directed edges show the request path, with the approval gate as a distinct node between Brain and any external action.

Include a text alternative listing every node and edge.

## Exhibit 3: `fxil-pipeline` (FX Intelligence Lab research method)
**Facts you may use.** FXIL is a staged research programme into currency markets in which a result is published only with the evaluation behind it.

The stages, each with a status badge and a short description:

| Stage | Name | Status | Description |
| --- | --- | --- | --- |
| A | Everyday research workspace | partial | Experiment history, reproducibility summaries; scheduling and recovery not yet demonstrated |
| B | Genuine historical FX research | open | Usage-rights-clean data sources, bid/ask quality and provenance, point-in-time observations, economic and central-bank information |
| C | Scientifically defensible trading research | open | Execution architecture choice, execution modelling, independent reconciliation of orders, fills and costs, protected train/validation/test evaluation. Described as "the stage that separates attractive numbers from defensible conclusions". |
| D | AI research intelligence | foundations exist | Feature research, ML forecasting experiments, news and regime research, critical-review agents, drift monitoring, decision reports with explicit refusal. Principle: more agents do not mean better predictions. |
| E | Controlled ongoing research | planned | Scheduled experiments on permitted data, protected evaluation of new observations, shadow decisions without broker orders (not authorised) |
| F | Operational release readiness | planned | Reliable install, data rights and traceability, reproducible findings with limitations, safe operation, independent engineering and scientific acceptance |
| G | Paper, demo and possible live trading | gated | Separate approval gates for read-only shadow evaluation, demo integration and funded execution |

**Project status.** Paused until the owner's hardware upgrade.

**Never show:** performance figures, broker or data-account details, or unpublished results.

**What to build:**
- the pipeline as a vertical stratigraphic column, matching the site's "Strata" idea, with each stage expandable through `<details>`;
- a side panel "Evaluation discipline", listing the rules: data provenance, point-in-time correctness, protected test sets, no figure without its evaluation.

## Exhibit 4: `princehq-ledger` (how this site is being built)
A visual ledger of the engineering process, built from these facts:
- **The team.** The owner directs. Claude (chat) is the lead architect. Claude Code implements. Codex reviews independently.
- **The rule.** No change merges without a review by an agent other than its author.
- **The record.** The phases so far are Phase Zero (P0-01 to P0-07) and the Foundation (P1-01, P1-02). Eleven decision records exist.
- **What the privacy guard does.** It blocks secrets, private folders and documents outside approved paths, and is tested by an isolated 22-case harness.
- **The stack.** Next.js 16 and Payload 3 on PostgreSQL. Public pages render without JavaScript under a strict Content Security Policy.

**What to build:** a horizontal "ledger" of phases as strata, with a small diagram of the agent workflow (owner → architect → task file → implementer → reviewer → owner merges).

## Tests
- `src/exhibits/__tests__/`:
  - every key renders without throwing (`renderToStaticMarkup`);
  - every SVG has `<title>` and a text alternative;
  - no forbidden strings: `127.0.0.1`, `localhost`, `D:\`, `:800`, private provider and project names, `api_key`;
  - the reconstruction label is present on `axiis-console`.
- `tsc --noEmit` passes.

## Report and stop
- Write `docs/reports/P2-02-report.md`: what each exhibit shows, how it works without JavaScript, test output.
- Commit, then print a five-line summary. Do not merge or push.
