# ADR-0042: A tour for any skill

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-27 |
| Decider | The owner approved the idea on 27 December: "Make those tours dynamically generated from the appropriate published records, without depending on me to manually recreate the same information across different pages." Lead architect for the rest |
| Builds on | ADR-0008 (public data), ADR-0038 (guided tours), ADR-0039 (dates of a skill) |

## Context
A page about a skill lists its courses, roles and projects. A visitor who wants to see Python in this record still has to open each and look for it. The five tours of ADR-0038 are written by hand, and there are 55 skills.

## Decisions
1. **Nobody writes it.** The stops are the published records that list the skill, in the order learned, used at work, built, planned (`src/content/skill-tour.ts`). They come from the same functions as the pages, so a record that is withdrawn takes its stop with it.
2. **It leads to the sentence.** Where a page of a project names the skill in a whole sentence, the stop goes to that part and quotes it. Otherwise it goes to the project and claims no more than the record: "This project is made with it."
3. **A design is never called built.** Its stop is hollow, comes last, and says "It is not built yet."
4. **No date is made sharper than its record.** A course with a day of completion says the day; a programme says its months.
5. **What can be checked comes first.** Of several courses the ones with a certificate or a link lead. The tour takes at most two courses, two roles, three projects and one design, and says how many records it leaves out.
6. **No tour where it would add nothing.** A skill needs three stops of two kinds. Below that its page is the whole answer.
7. **It uses the companion that exists** (`tour.js`): the same line at the foot, the same short way, nothing remembered beyond the tab.

## Consequences
- No table, no migration, no setting. With the owner's content of today, 23 of 55 skills have a tour; each relationship he confirms can add one.
- The page of all tours offers the twelve skills with the most records.
- Quotes are taken from his published text and cannot be edited apart from it.
