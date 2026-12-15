# P2-01-V: Verify the privacy boundary of the merged museum (read-only)

| Field | Value |
| --- | --- |
| Verifier | Codex. It never verifies its own work; P2-01 was built by Claude Code. P2-02's exhibits are out of scope here. |
| Why | ADR-0012: changes to the public-data boundary get a separate verification. P2-01 changed it widely. |
| Worktree | `C:\Users\princ\source\repos\PrinceHQ\worktrees\P2-01-V`, branch `task/P2-01-V`, created by the owner from `main` after the merge |
| Write scope | Only `docs/reports/reviews/P2-01-V-review.md` |
| Not allowed | Installs, builds, dev servers or test runs: Claude Code is building P2-03 at the same time. Reading code and running `git` commands is enough. |
| Duration | About 1 to 2 hours |

## What to verify
Read the code. Cite a file and line for every finding.

1. **Public data** (`apps/web/src/server/public-data/`).
   - Every query is anonymous (`overrideAccess: false`), with an explicit `select`, and checks published-and-public.
   - These fields can never be selected for public output:
     - `sources` and `internalNotes`;
     - `credentialId`, unless `publishCredentialId` is set;
     - Contact `publicEmail` and `whatsappNumber`;
     - anything from Inquiries.
   - Relations to private or draft records are dropped.
2. **Contact channels** (`apps/web/src/server/correspondence/channels.ts` and the two POST routes under `apps/web/src/app/(frontend)/correspondence/`).
   - No GET response can carry the values.
   - Only the published version is read.
   - The rate limit applies.
   - Responses send `no-store` and `noindex`, and HTML is escaped.
   - The redirect can only go to `https://wa.me/<digits>`.
3. **Field and collection access.**
   - Contact and `credentialId`.
   - The internal fields.
   - Inquiries: no anonymous read, and creation only through the server action. Anonymous REST create is refused.
4. **Import** (`apps/web/src/import/content-package.ts`).
   - It never publishes.
   - New records are private, and updates keep their visibility.
   - The forbidden keys are refused.
   - It never prints values.
   - Media file names cannot escape `media/`.
5. **Headers** (`apps/web/next.config.ts`, `apps/web/src/proxy.ts`).
   - The only CSP change is `form-action 'self' https://wa.me`.
   - The admin and `/api` still answer 404 on non-admin hosts.
6. **Migration** `apps/web/src/migrations/20261213_171205_p2_01_museum.ts`: additive only, with no drop, rename or data loss.

## Report
- The verdict: **Verified**, **Verified with findings** or **Not verified**.
- Each finding with:
  - its severity (High, Medium or Low);
  - its file and line;
  - a concrete fix.
- No code changes.
- Commit the report on `task/P2-01-V`. Ask the owner to approve only `git add` and `git commit`.
- Stop with a five-line summary.
