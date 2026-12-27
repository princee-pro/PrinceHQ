# ADR-0044: One change to many records, and the way back

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-27 |
| Decider | Lead architect, on the owner's words of 27 December: "give me clear previews of what will change", "a reliable way to reverse an operation", "Don't make bulk editing automatically publish private or unfinished information" |
| Builds on | ADR-0025 (Control Room), ADR-0030 (versions), ADR-0040 (undo in a form) |

## Context
A hundred records are edited one by one. Payload's own table can edit several at once, but it shows no before and after, it can publish, and it has no way back.

## Decisions
1. **Choose in the lists he knows.** Every list of Work, Record and Site can be put into choosing: one by one, a stretch with Shift, or all that a search found.
2. **Look before anything is written.** For each record: what it says now, what it would say, whether visitors see it now, whether a draft waits already, and which pages show it. Records the change does not fit say why.
3. **Always a draft.** There is no change in this list that publishes a record or makes one public (`src/admin/many-fields.ts`), and the server refuses anything that is not in the list. A record can be taken from visitors, and that too waits for publishing.
4. **What he agreed to is what is written.** Each line carries the version it was worked out from. A record that was saved since is left alone and named.
5. **One press takes it back,** at once or later under "Changes to many". A field that was changed again since stays as it is. A record that had no draft before has none afterwards: when nothing differs from what visitors see, that same version simply becomes the latest again.
6. **Large selections go in parts of 25,** so that he sees how far it is, and are still one change.
7. **Lists he keeps.** A filter is read again every time; a selection keeps the records. Both are his preferences.
8. **Two records can be compared** field by field, and Website health names records that may be there twice.

## Consequences
- One migration (`s21c_operations`): a private table with the last 30 changes. The public views leave it out by name.
- What can be changed: skills, tools, groups, programme, issuer, the place of a project, search words, order, a word in all texts, and visibility towards private. A new kind of change is one entry in one file.
- Changing dates of many records is not offered: a date belongs to one record and its evidence.
