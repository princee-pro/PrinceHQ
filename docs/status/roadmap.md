# Roadmap: seven stages

**Updated:** 2026-12-27, first written after the owner's brief of that day. It replaces the phases T0 to T6 of December 10 (in the history of this file). The step-by-step list is the owner's progress tracker; this page says what each stage is for, and when it is over.

The site is technically ready to be hosted. That is not the end of it: the product is still being made, for visitors and for the owner who works in the Control Room. So hosting, the evaluation and the public launch are stages of their own, and none of them starts because the code happens to allow it.

| Stage | What it is for | It is over when |
| --- | --- | --- |
| **1. Product and functionality** (now) | What the site and the Control Room can do: pages of his own, guided tours, evidence that can be explored, the history of a project | Every idea marked "Before the first release" on the Ideas sheet is built or moved, with the reason written down. No new idea joins this list without another one leaving it |
| **2. Public site and Control Room, improved** (now, beside stage 1) | Design, writing, connections, speed and ease of what exists | Every section was looked at once with the real content on a phone and a computer; every repeated list is gone; the owner does his ten common jobs in the Control Room without asking how |
| **3. Hosted evaluation** | The site on a temporary free address, locked. Not a launch | It runs there behind a lock that was tested from outside, the terms and limits of the host were read again that week, the owner used it on his own phone, and then, if he agrees, the lock is opened for the trial |
| **4. DevOps, security and quality** | A full check of the hosted system: architecture, security, data and recovery, delivery, performance, accessibility, browsers and devices, search engines, links and content, errors, monitoring. By the architect, by Claude Code and by Codex, each without the others' conclusions | Each area has a report with evidence, and no finding marked high or critical is open |
| **5. Corrections and approval** | What stage 4 found, and the owner's own last reading | The findings are fixed or accepted in writing by the owner, and he has said yes to every public page |
| **6. Official address and public launch** | The domain, search engines, the first public day | `princegisubizomazimpaka.com` answers, a restore was rehearsed from a backup of that week, and release v1.0.0 is tagged |
| **7. Long-term evolution** | The assistant, Kinyarwanda, what visitors teach us | It does not end. Each addition is decided by itself |

## Rules that hold in every stage
- Tests, the privacy checks, pull requests and independent review go on. Stage 4 is an addition, not a substitute.
- Nothing is bought, and no account is opened, before the owner says so. Stages 1 and 2 need neither.
- A stage can be left early or returned to. The tracker says which one we are in, and why.
- An idea needs a reason: who uses it, and what they can do then that they cannot do now.

## Wave 20, 26 December
| Built | Where |
| --- | --- |
| The credential library: by programme, issuer, subject, skill, year and proof | `/credentials`, ADR-0037 |
| Guided tours, arranged by the owner | `/tours`, ADR-0038 |
| One place to confirm skills, and four dates per skill that are not the same thing | `/admin/confirm`, ADR-0039 |
| Parts to move, copy and keep; templates; undo; four looks for a part; the picture library as shelves; checks before publishing | ADR-0040 |
| Website health for what grows old, and for links that are gone | ADR-0041 |
| Skills, Experience and Things to try without their long lists | S20-E |

## Wave 21, 27 December
| Built | Where |
| --- | --- |
| A way through the site for any skill, made from the published records | `/skills/…`, `/tours`, ADR-0042 |
| What only the owner can confirm, prepared with its evidence: supported, likely, unknown, in conflict | `/admin/confirm`, ADR-0043 |
| One change to many records: looked at first, always a draft, taken back with one press; saved filters and selections; the same thing twice | the lists, `/admin/many`, ADR-0044 |
| What a shared link shows, with other words for it | `/admin/shares`, ADR-0045 |
| How a project changed, step by step | the pages of RENZ, RealMall, FXIL and PrinceHQ, ADR-0046 |
| Every number with its proof, and the numbers that are missing | `/numbers`, ADR-0047 |
| What was public, day by day, and the way back | `/admin/history`, ADR-0048 |
| No heading behind something that sticks, on 159 pages and two sizes; a certificate opens where it can be seen on a phone | `tests/browser/frame.spec.ts` |

## Wave 22, 27 December
| Part | What | State |
| --- | --- | --- |
| S22-A | The design inventory, the direction (ADR-0049), the milestones below, the visual review | Merged (#52) |
| S22-B | Mona Sans, a type scale with a middle, five grounds, the drawing hand, the seam, the new homepage | Merged (#53) |
| S22-D | The library as a wall of objects, choices by field and state, side by side | Merged (#54) |
| S22-E | An opening of its own for every project; "Made with, in your words" | Merged (#55) |

Prototypes of the homepage, AXIIS, the library, the skills page and the Control Room are on a private canvas of the owner. S22-C was planned as a part of its own and became part of S22-B.

## The design correction, from 29 December
The owner looked at wave 22 on his laptop and rejected it. The diagnosis is in `docs/design/diagnosis-2026-12-29.md`, the new direction in ADR-0050, research in ADR-0051. The milestones F1 to F8 of ADR-0049 are closed and replaced by the phases below. **Stages 1 and 2 do not close before phase G is over.**

| Phase | What | It is over when | State |
| --- | --- | --- | --- |
| **A. Audit, correction, preview** | Diagnosis with measurements; the design system; six kinds of page built with real content: homepage, library, AXIIS, FX Intelligence Lab, research with a publication, CV; a private preview on the owner's laptop beside his present site | The owner has approved the design, once, for all pages | Built. Waits for his approval |
| **B. Homepage, navigation, library, flagships** | What his approval changes; the pages inside AXIIS and FXIL; approved genuine screenshots | A visitor can say after a minute what each flagship is and how far it is | Planned |
| **C. Research** | The three investigations read and approved by him; code and results published if he agrees; the article and the note; the Rwanda study as a serious design; the first proposal carried out | Every public text is one he has read | Investigations run and written; his reading is open |
| **D. The other pages** | Projects, roles, schools, skills, certificates, writing, tours, contact, search: rebuilt from the same parts, thin pages merged, plain words everywhere | No page uses the older names of block 7 in `tokens.css` | Planned. They already carry the colours and sizes |
| **E. Every size and every reader** | Phones from 320 px, 200 % zoom, large text, a screen reader, print, slow connections | Automatic checks and a person's checks are reported separately, and both are done | Automatic part runs since phase A |
| **F. The Control Room, only what is needed** | Figures, references and materials of publications; what phases B to D need | He can change every new part himself | Publications are there |
| **G. Independent review and release preparation** | Codex reviews without the architect's conclusions (`docs/tasks/S20-V`, `F-V`); the owner on his own phone; the open confirmations about certificates; then stage 3 | No finding marked high is open. Nothing becomes public without his word | Planned |

## Next, in order
1. **The phases A to G**, above.
2. Beside them, where a milestone touches them: **the site on an earlier day** (the owner's preview reading what was public then, ADR-0048 decision 8), and **a selection for one reader**: projects, skills, roles and research chosen in the Control Room, and one well-made PDF from them. It reuses the sheet of the CV and the saved selections of ADR-0044. It holds only what is published, or what he explicitly adds; it is kept private, with the day and the reader it was made for; and it says so when a record it used has changed since.
3. Three ideas he approved on 27 December: **Ten minutes now** (the three most useful small things he can do, with phase F); **Ask to see the document** (a visitor asks for a private certificate; nothing is ever sent by itself, he answers each request; before stage 3); **Practise the interview** (after the first release).
4. Phases E and G, and the review of the functions, `tasks/S20-V`. The owner does his ten common jobs, settles what is prepared for him, and looks at every section on a real phone. That closes stages 1 and 2: no new idea joins them without another one leaving.
5. Then stage 3 is prepared: the lock, the host's terms read again, and access for single named people, each let in by the owner and nobody else.
