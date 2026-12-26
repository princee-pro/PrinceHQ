# ADR-0033: A live site with nothing behind it

| Field | Value |
| --- | --- |
| Status | **Accepted for the design** (built and tested). **Proposed for the host:** the account is the owner's to open |
| Date | 2026-12-26 |
| Decider | Lead architect; the owner for the account and the address |
| Amends | ADR-0004 (hosting, storage), ADR-0023 decision 5 (a host must run `next start`) |
| Builds on | ADR-0008 (boundaries, withdrawal), ADR-0010, ADR-0024, ADR-0030, ADR-0032 |

> **Amended 2026-12-26 by the owner's brief.** Hosting is a stage of its own (`docs/status/roadmap.md`). A trial address is locked before it is used; being unlisted is not protection. Decision 6 (the host) is open again until its terms were read against the professional purpose of the site.

## Context
The owner set the limits: free resources that last, no automatic billing, and a public site that can never be a way into anything private. The plan of 10 December was one server at five dollars a month with the Control Room on it, behind a second gate, and a store for pictures at a third company.

Looked at again with what exists now, the site has one author with one computer, who works in the Control Room there. Nothing requires the Control Room to be on the internet.

## Decisions
1. **The Control Room stays on the owner's computer.** The live site has the public pages only. On every address it has, `/admin` and `/api` do not exist. There is no login page to attack, no password to guess, and no second gate to configure.
2. **Publishing goes one way:** the owner's computer writes to the database, the live site reads from it.
3. **The live site has its own login to the database, and that login has no right on any table** (`src/live/views.ts`). It gets views in a schema of their own: published, public records and the rows that belong to them, without the owner's notes, sources, project dates, or a contact channel whose switch is off. Drafts, earlier versions, logins and messages are not there. It can add a message from the contact form, and nothing else: no change, no deletion. The rules of the pages are so applied twice, by the code and by the database, and a mistake in one is not a leak. A new kind of table stops the script until somebody decides whether a page may read it.
4. **Files come from the database too** (`src/live/copies.ts`). The live site has no disk. Only files of public pictures and offered downloads are copied, checked by fingerprint when they are read, and taken away when they are no longer public. Originals and private files never leave the owner's computer. All of them together are a few megabytes; if that ever becomes hundreds, one function changes and they move to an object store.
5. **The owner's computer says when something changed** (`src/live/tell.ts`). After a publication it copies the files, then sends a signed, dated word to `/refresh`, and the live site reads every page again at its next visit. The Publishing page shows what the live site answered. If the word is lost, pages still renew themselves as visitors open them; "Tell it again" repeats it.
6. **The host: Vercel's free plan** (sources below). No payment card, so nothing can be billed; at a limit the site pauses instead of costing. It runs Next.js without changes. Its conditions: personal, non-commercial use, which this site is, with no sales, advertising or payments; and its default permission to train AI models on the content, which the owner switches off in the first minute.
7. **The code runs where the database is,** so a page is made with one short trip and not ten long ones.
8. **It goes live from a branch named `live`,** moved by the owner's own step after the database is ready, never by a merge. Code that expects a new column can therefore not arrive before the column.
9. **Next.js's runtime is refused by the browser** where the host keeps the pages itself. ADR-0023 removes it from the stored page, which only works with our own page store. There, the content security policy now allows scripts from our folder alone, so nothing else is downloaded.

## Checked
On a copy of the owner's content, with two servers: one as his computer, one as the live site, with its own login and without the folders of files.

| Question | Answer |
| --- | --- |
| Do both show the same? | 151 pages compared: identical, but for the name of the build |
| Pictures and downloads, without a disk | 50 pictures and the notebook, byte for byte |
| A change published on the computer is on the live site after | 2.7 s |
| A withdrawn project is gone, with its card and from the search, after | 2.0 s |
| A visitor's message | Arrives in the Control Room |
| `/admin`, `/api/projects`, `/api/users/me` on the live site | 404 |
| The live login asked directly for logins, drafts, versions, notes, older messages; and to change, delete or create | Refused, each one (`pnpm live check`, `tests/integration/live.int.test.ts`) |
| Scripts a phone downloads, with the host's own page store | 31 KB, as before; the page itself is about twice as heavy (24 KB instead of 9 to 14) |

Not checked, because it needs the account: the real host itself. That is the rehearsal in `docs/operations/launch.md`.

## What was compared
| Host | Free? | Why not |
| --- | --- | --- |
| Render | Yes, no card | Sleeps after 15 minutes, and the next visitor waits about a minute. A tenth of a processor |
| Northflank | Yes, card required | Always awake, the best machine of the free ones. Its own documentation says the free plan is not for production, and above the credit it bills |
| Google Cloud Run | Card and billing account | Can bill without an upper limit |
| Cloudflare Workers | Yes | The free plan's processor time per request is too short to render these pages; ADR-0004 lists the rest |
| Railway, Fly.io | From $5, or bills after a credit | Against the owner's limit of $0 |

If Vercel's conditions ever stop fitting, the same build runs with `next start` anywhere: decision 3 to 5 do not depend on the host.

## Consequences
- The owner edits where his computer is. Editing from a phone needs the Control Room on the internet, which would be a decision of its own, with a gate in front.
- After every change of the schema, `pnpm live prepare` has to run again: a new column is not in a view until then. The owner's step does it.
- The live site can be thrown away and set up again in minutes; it holds nothing.

## Sources (read 2026-12-26)
- Vercel Hobby: https://vercel.com/docs/plans/hobby and https://vercel.com/docs/limits/fair-use-guidelines; training on content and how to refuse it: https://vercel.com/changelog/updates-to-terms-of-service-march-2026
- Northflank: https://northflank.com/docs/v1/application/billing/pricing-on-northflank
- Cloud Run: https://cloud.google.com/run/pricing
- Render's limits as reported by several independent pages of December 2026; Render's own page was not opened
