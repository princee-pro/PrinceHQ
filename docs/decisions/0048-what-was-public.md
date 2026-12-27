# ADR-0048: What was public, and the site on an earlier day

| Field | Value |
| --- | --- |
| Status | **Accepted.** Decisions 1 to 7 are built and tested; the preview of an earlier day (decision 8) is planned for the next wave |
| Date | 2026-12-27 |
| Decider | The owner approved "the site on any earlier day" on 27 December, with the condition that "historical content must remain private inside the Control Room". Lead architect for the rest |
| Builds on | ADR-0008 (public data), ADR-0022 (preview), ADR-0030 (an earlier version comes back as a draft), ADR-0033 (what the live site's login sees), ADR-0034 (versions are thinned) |

## Context
Payload keeps the last twenty versions of a record, drafts included. That is right for going back an hour, and wrong for the question "what did my site say in November": after a busy week, the version that was public then is gone. A preview of an earlier day needs something the site did not keep. Every day without it is a day that can never be shown again, so the keeping comes first.

## Decisions
1. **One entry for each change of what a visitor can read** (`chronicle`): it went on the site, it changed, it was taken off. It is written in the same transaction as the change, so the two cannot disagree. A draft writes nothing. A change visitors cannot see writes nothing.
2. **What was never public is never written down.** Private notes, the owner's sources and what the system adds are left out of every entry.
3. **It is his alone.** Only a signed-in owner reads it; nobody can write or alter an entry through any interface. The live site's own login has no such table (ADR-0033), and no public page or address reads it.
4. **He can forget an entry for good.** If something should never have been public, keeping its past would be the wrong favour. The record itself stays as it is.
5. **Bringing a version back makes a draft.** It keeps the record's address and its visibility of today, so the past can never make a private record public, and a visitor sees nothing until he publishes.
6. **It begins with what is still known.** `pnpm remember` reads the published versions that exist, once. On a copy of the real content it saved 368 versions of 187 records, from 23 December on. It can be run again, and does nothing then.
7. **One page for it:** what was public, day by day, with what changed in words; records of one sitting are told as one; the overview says how much is new since he last looked. The comparison is the one Publishing uses, and both now show where two long texts part and which records came and went.
8. **The site on an earlier day,** next: the owner's preview, reading the entries of that day instead of the records. It uses the preview's cookie and its frame, never an address of its own; it says the day on every page; downloads, the contact form and search are off in it; pictures that were deleted since are shown as missing. Two days side by side come after one day works.

## Not chosen
- **Raising the number of versions kept.** Most versions are drafts, so the table would grow without answering the question.
- **A copy of the whole site every day.** It repeats everything that did not change, and it holds withdrawn pages as files, which is where a mistake would make them public.
- **The Internet Archive.** Free, and public by nature: the opposite of the owner's condition.

## Consequences
- One table and one entry for each publication. About 2 KB each; a year of daily work is a few megabytes.
- Deleting a record leaves its past, marked as deleted. It can be read and forgotten there, and not brought back.
- An entry points to other records by number. If one was deleted since, the version may not come back whole; the page says so and changes nothing.
