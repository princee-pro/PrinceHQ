# ADR-0025: The Control Room as a workplace

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-25 |
| Decider | The owner (25 December 2026: what the dashboard and the navigation must do); design by the lead architect |
| Builds on | ADR-0003 (Payload), ADR-0008 R2 and R4 (admin code and hosts), ADR-0022 (preview) |

## Context
The admin worked, and felt like a database: 23 equal links in a list, and a dashboard whose first screen was a table of zeros. One of its numbers was wrong in meaning: "Experience: 50" added roles, schools, certificates and projects, because one page used to show them together. The content will grow to hundreds of records. A longer list is not an answer.

## Decisions
1. **Seven workspaces** (Overview, Work, Record, Site, Library, People, System) on a rail that never leaves. Every collection, global and view is in exactly one of them, in `src/admin/workspaces.ts`; a test fails when something new is not. The rail is constant however much is added. The open workspace shows its places, the owner's pins and what he opened lately.
2. **One name for one thing.** The navigation, the lists, the edit view and the search use the same words, and a test compares them. The words are the ones he uses: project pages, downloads, certificates, messages.
3. **The overview answers four questions** and holds nothing else: what needs me, where was I, what can a visitor open, what is worth doing. Its heading is a sentence about the state of the site, made from data. No charts. Each number counts one kind of thing and says which.
4. **Publishing shows consequences.** Every waiting change lists its fields, before and after, and what a visitor sees now. The first button does what the draft asks for, by name ("Publish and show it", "Take it off the site"). Anything that adds or removes a page against the draft's own setting asks a second time. A draft he keeps private is listed apart and never counted as waiting.
5. **The site checks itself.** Fifteen checks run over the content when he looks: broken addresses, private references, lost files, contradicting dates, missing texts, sources, proofs and connections. They are rules over his own texts, not a model, and none of them changes anything. A finding can be set aside, and stays aside while its cause is the same.
6. **References come from the schema.** One walker reads the field configuration, so "used by" and the checks cover a new field or block on the day it is added.
7. **A search over the whole Control Room** (Ctrl K): places, actions, settings by their labels, and every record, drafts included. Its index is a separate route that answers only a logged-in owner on an admin host, holds names and states and no texts, and is never cached. It shares no code and no address with the public search.
8. **Two lists, two jobs.** A workspace's page finds and compares across kinds. Payload's own table for one kind stays, for columns, filters and actions on many records. Neither copies the other.
9. **A way back at three sizes:** one record (Payload's versions), everything he wrote (a file he takes, without his account, and without visitors' messages unless he asks), and the copies the update scripts keep on his machine (listed, never restored by one click).
10. **Payload stays unforked.** All of this is Payload's own extension points (navigation, header actions, views) and one stylesheet outside its cascade layer.

## Costs
The index and the overview read names and states of all records: one or two queries per kind. The checks read the texts too, so the overview shows first and adds them when they are ready. Measured with a synthetic site of the size expected in three years: see `docs/engineering/review-process.md`.

## Not done, and why
- **Charts and visit numbers.** The site keeps no record of visits. A dashboard would have nothing true to draw.
- **Scheduled publishing.** It needs a process that runs while nobody looks, which exists only once the site is hosted.
- **A calendar, comments, several users.** One person works here.
