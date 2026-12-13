# Security baseline and preliminary threat model

**Status:** Proposed, amended by ADR-0008 (R1, R4, R7, R13) and ADR-0009 (C2, C3, C11). It is reviewed at Gate G1 and again before first deployment (Gate G3).

## 1. Assets to protect
The owner account and sessions; unpublished and private records; private documents and photos; owner resources on the laptop; confidential project information (AXIIS, FXIL and other private work); inquiry messages (third-party personal data); secrets and API keys; content integrity; backups; the assistant's knowledge boundary; the domain and DNS.

## 2. Trust boundaries
1. Internet ↔ edge (Cloudflare)
2. Edge ↔ app: public routes and admin routes
3. App ↔ database and storage
4. App ↔ external services (email, AI, Turnstile)
5. Owner's laptop (private folders) ↔ agents and model providers
6. Repository ↔ GitHub (if hosted there)

**Known limitation (ADR-0009 C2).** Alternate Git command spellings can fall outside Claude Code's command-pattern approval rules. The repository has no Git remote before G3, and only the owner merges. At G3, the GitHub repository is private and protected `main` accepts changes only through pull requests and blocks force-pushes.

## 3. Threats and controls

| Threat (brief §19) | Control | Phase |
| --- | --- | --- |
| Unauthorized admin access | Separate admin hostname; Cloudflare Access in front; Payload auth with a strong password and a second factor (TOTP; passkeys evaluated); no public registration; login rate limiting and lockout; short sessions. **Host boundary (ADR-0008 R4):** the admin interface and Payload's REST and GraphQL endpoints answer only on the admin host; on the public host `/admin` and `/api/*` return 404, except for an explicit allow-list of public endpoints; GraphQL stays disabled until needed; in production the origin validates the Cloudflare Access token (signature, audience and expiry) on privileged routes, in addition to Payload's login | T1 (P1-01 locally), T2 |
| Authorization failures | Access control in Payload's data layer on every collection and sensitive field; deny by default; integration tests that try to read drafts and private records anonymously | T2, permanent tests |
| Cross-site scripting | React escaping by default; no raw HTML from content without a sanitizer allowlist; strict Content-Security-Policy: hash-based on statically generated or regenerated public pages, per-request nonces on admin and preview responses (ADR-0008 R7); rendering of Markdown and rich text sanitized | T2 |
| Injection | ORM and parameterized queries only; input validation at API edges (schema validation) | T2 |
| Malicious uploads | Allowlist of MIME types plus magic-byte checks; size limits; strip image metadata; never execute or serve uploads from the app origin with an executable type; PDFs served with download headers; private uploads in a private bucket | T2 |
| Publication mistakes | Private by default; separate state and visibility; a pre-publish check (sensitive-pattern scan for phone numbers, email addresses, ID numbers and keys; missing alt text); preview before publish; one-click unpublish; version restore | T2 and T3 |
| Credential leakage | Secrets only in environment variables or the provider's secret store; `.env*` git-ignored; pre-commit guard, which measures the staged blob and is proven by `tools/guard/test-guard.sh` (ADR-0008 R1: any change under `.githooks/` must pass it, and the verifier runs it again); secret scanning in CI (gitleaks); least-privilege keys per environment; key rotation documented. The guard always runs its built-in patterns. It runs the optional gitleaks scan when gitleaks is on the shell's PATH (ADR-0009 C11). **Secrets location (ADR-0008 R13):** development secrets live in `PrinceHQ/secrets/`, outside Git, created by the owner; agents never open or print that folder's contents and never copy them into a conversation; a worktree receives `apps/web/.env.local` through a file copy whose output is not displayed; Claude Code deny rules cover `secrets/` folders and `.env.local` files, and Codex follows the same rule from `AGENTS.md` | T0 onwards |
| Dependency and supply-chain risk | Lockfile committed; dependency review in each task report; automated update PRs; audit in CI; every new dependency justified; prompt patching of Next.js and Payload security releases | T2 |
| Prompt injection and assistant disclosure | Published-only index; no write tools; content treated as data; citations required; evaluation set including adversarial questions (ADR-0005) | T5 |
| Automated abuse and spam | Turnstile; rate limits per IP and session; assistant spending cap | T3, T5 |
| Data loss | Nightly database dump plus media manifest to separate storage; version history; quarterly restore drill with recorded evidence. v1 targets (ADR-0008 R4): data loss of at most 24 hours, recovery within 48 hours; see §6 | T2 |
| Unauthorized content change | Single owner role; audit log of admin actions; versions with author and time | T2 |
| Session compromise | HttpOnly, Secure, SameSite cookies; CSRF protection on mutations; re-authentication for security-sensitive actions; session list with revoke | T2 |
| External service integrations | Each integration has its own scoped key and timeout; no project systems (AXIIS and others) are connected | Always |
| Agents leaking private files | Private folders outside the repository (ADR-0002); `90-restricted/` never read; agents run inside sandbox and permission limits; content tasks name exact paths | T0 onwards |

## 4. Security headers (baseline)
Content-Security-Policy (ADR-0008 R7: hashes, not nonces, on public pages, which stay statically generated or incrementally regenerated; per-request nonces on admin and preview responses, which are rendered dynamically and sent with `Cache-Control: no-store`), Strict-Transport-Security, X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin, Permissions-Policy (deny by default), frame-ancestors 'none' (allow `self` on the admin only if preview needs it).

## 5. Security checklist for R3 tasks
- [ ] Threat(s) addressed and controls listed in the report
- [ ] Negative tests: an unauthenticated or unauthorized attempt fails
- [ ] No secrets, private paths or personal data in the diff or the logs
- [ ] Errors do not leak stack traces or internals to the public
- [ ] New dependencies justified and audited
- [ ] The verifier ran the negative tests itself

## 6. Incident basics
If a leak or compromise is suspected: rotate the affected keys, revoke sessions, unpublish affected records, preserve the logs, record the event in `project-status.md`, then fix and verify. A written runbook is completed in T3.

**Recovery (ADR-0008 R4, amended by ADR-0009 C3).** Prince owns recovery. Before G3 (first deployment), write the runbook and rehearse one restore of the database and media. The runbook covers the following.
- Cloudflare Access login by one-time code sent to his email, so that email account must have two-step verification;
- resetting the Payload owner account with a local command that has database credentials;
- the database: Neon point-in-time restore within the plan's history window, plus a weekly encrypted export held by the owner once real content exists;
- media: rebuilt from `owner-resources`, which remains the source of truth.

Targets for v1: data loss of at most 24 hours; recovery within 48 hours.
