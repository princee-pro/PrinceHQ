# ADR-0027: A search that is ready when it opens

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-25 |
| Decider | The owner (25 December 2026: the empty space while it loads, the panel that repeats, wording, failure, phones); design by the lead architect |
| Builds on | ADR-0020 (search). Refines ADR-0008 R3 for the search index only |

## Context
The search opened as a large empty box, filled it half a second later, and then said each chosen result a second time beside itself. Measured with three years of invented content (`docs/engineering/review-process.md`), the index took 0.65 s and 456 KB on every open, and a question to the search page took 1.5 s.

## Decisions
1. **The first frame is useful.** The pages of the site are already in the document, in the menu. The search lists them at once, with what was read last on this device, and searches them until everything else is here. The box is as tall as its content.
2. **Waiting is shown where results will be,** as three quiet bars and a line that runs under the field, never as an empty area.
3. **The panel only adds.** It holds what the line cannot: where a project stands and the pages inside it, the courses of a programme and the way to check it at the issuer, where a skill is used and where it was learned. Its entries are links. The title and the sentence are never repeated.
4. **A result says why it is here** when its line does not show it: "mentions Kubernetes".
5. **A failure takes away what was lost, not the search.** The pages stay and can be searched, the reason is said in a sentence, and "Try again" is next to it. The form still reaches the full page without any script.
6. **The words on the field say what it does:** "Find a project, skill or page". It does not follow instructions, so it no longer sounds as if it did.
7. **Kept, and never old.** On the server, the index, the words of the pages and the menu are kept for all visitors and dropped the moment something is published, or after 60 seconds, the rule of the pages themselves. If the new one cannot be read, that is an error, never the old one. The owner's preview neither reads nor writes what is kept. In the browser, the index is asked for on every open and comes back without a body when it did not change. ADR-0008 R3 asked for "stored by no browser" to make sure that a withdrawn record leaves at once; it still does, because nothing is used before the server confirms it. (Until 26 December this sentence was not true for a search opened a second time in the same tab, which showed the earlier list while it asked. The review S7-V found it; since then only the pages of the menu are shown until the answer is here.)
8. **It starts when a hand moves towards it,** on pointer or focus.

The Control Room has a search of its own (ADR-0025). The two share no index, no address and no code that reads content.

## Measured, same machine and content as before

| | Before | Now |
| --- | --- | --- |
| Something to use after opening | when the index arrived | first frame |
| Search index, server | 0.65 s | 0.02 s (0.6 s for the first after a change) |
| Search index, sent again when unchanged | 456 KB | 0 |
| A question to the search page | 1.5 s | 0.13 s |

## Not done
Ranking by what other visitors choose: the site keeps no record of visits. A model that understands questions belongs to the assistant (ADR-0005).
