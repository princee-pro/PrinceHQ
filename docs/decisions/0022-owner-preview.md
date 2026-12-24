# ADR-0022: The owner sees a change on the real page before it goes live

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-24 |
| Decider | The owner (24 December 2026); design by the lead architect |
| Builds on | ADR-0008 R2, R4 (public data, admin hosts), ADR-0010 D2 (staleness) |

## Context
Every saved draft could be read back as a form, never as the page it becomes. The public pages may only ever read published, public records. A preview must not weaken that rule for anyone, including by accident.

## Decisions
1. **A "Preview" button** on every record and every settings page opens the real page, in the real design, with every saved change on it as if it were published. A bar says so, lists what waits, and leads to the record, the review queue and the way out.
2. **One door.** Every public read already goes through `payloadClient()`. Only there is the reader exchanged, and only when a preview exists. The checks after it are the same ones, in the same place.
3. **A preview exists only when all four are true, on every request:** Next.js's signed draft cookie, a valid Control Room session, an admin host, and a page.
   - The proxy removes the draft cookie from every other request before Next.js sees it: another host, another method, and every public address that is not a page. A unit test walks through the route handlers, so a new one cannot be forgotten.
   - If anything is missing or fails, the visitors' page is shown.
4. **The reads run as the owner, with access control on.** Nothing is read by overriding access.
5. **A private record stays private in a preview,** except the one record whose button was pressed. Contact details stay behind their own switches.
6. **The page to open is worked out on the server** from the record. The address carries a collection and a number, never a path.
7. **Nothing is cached.** Next.js answers a preview with `private, no-store` and neither reads nor writes the page cache. The search index is never a preview.
8. **It shows the last saved draft,** not keystrokes. Showing them would need the public pages to be framed and hydrated; both are refused by ADR-0008 R7.

## Checked
The browser test `preview.spec.ts` runs the whole way on a synthetic database: the owner sees the change; the same cookies without the session do not; another host does not; leaving brings the published page back.
