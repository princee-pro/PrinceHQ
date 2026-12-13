# Engineering standards

**Status:** Accepted (provisional). Tooling is set up in T2. Until then, these standards apply to scripts and docs.

## 1. Code
- TypeScript in `strict` mode, with no `any` unless justified in a comment. Validate external input at its boundary with a schema library.
- Formatting: one formatter, enforced in CI. Linting: ESLint, including accessibility rules for JSX. Neither may be disabled to make CI pass.
- Small modules with explicit ownership. Server-only code is marked server-only. No secrets reach client bundles.
- **Dependencies:** each new dependency is justified in the task report (purpose, alternatives, maintenance status, licence, size). Prefer the platform and the standard library.

## 2. Test levels and tools (planned)
| Level | Tool | Required for |
| --- | --- | --- |
| Unit | Vitest | Logic, utilities, access rules |
| Integration | Vitest against a test database | Collections, access control (including negative tests), publish jobs, migrations |
| End-to-end | Playwright (Chromium, Firefox, WebKit) | Key journeys: navigation, search, publish → visible, contact form |
| Accessibility | axe via Playwright, plus a manual keyboard and screen-reader pass per template | Every UI change |
| Visual regression | Playwright screenshots at 375, 768 and 1440 px, light and dark, reduced motion | Every template and component change |
| Performance | Lighthouse CI with budgets | Every UI change |
| Security | Secret scan (gitleaks), dependency audit, negative auth tests | Every pull request, plus R3 checklists |
| Backup and restore | Scripted restore into a scratch database | Quarterly, and before launch |
| Assistant | Evaluation set (ADR-0005) | Every assistant change |

Not every task needs every level. The task file states which apply.

## 3. Quality budgets (launch targets)
- Core Web Vitals at the 75th percentile on mobile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
- Content pages readable with JavaScript disabled. Homepage hero image of about 200 KB or less on mobile.
- WCAG 2.2 AA. Full keyboard operation. `prefers-reduced-motion` respected.
- Zero broken internal links (checked in CI).

## 4. Visual quality review (brief §17)
Automated checks cannot judge design. Each template and significant component also gets:
1. Screenshots at 375, 768 and 1440 px, in light and dark, with motion on and off, committed to the report.
2. A design review against `design/design-system-approach.md` by an agent other than the implementer, plus the owner for key pages.
3. A short recording of the motion for signature moments (homepage arrival, flagship entrance, timeline).

## 5. Evidence rules (brief §20 and §22)
Reports separate tests that were executed, passed, failed and not executed (with the reason), and functionality that was manually inspected or remains unverified. Outputs are pasted, never summarized into "all good". Never claim production readiness from a successful build.

## 6. Documentation
Any change to behaviour, configuration or setup updates the relevant document in the same task. Commands state the directory they run from.
