# ADR-0019: Projects may go beyond the CV, and say what they are

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-23 |
| Decider | The owner (correction of 23 December 2026); details by the lead architect |
| Amends | ADR-0018, decisions 1 and 5 |

## Context
ADR-0018 read the owner's direction too strictly. It removed everything the CV does not mention, genuine projects included. The owner corrected this: the removal was about employment, education, qualifications and other inaccurate claims.

## Decisions
1. **What the CV governs.** Employment, education, qualifications, training and professional facts. Where a source differs, the CV wins.
2. **What may go beyond it.** Projects, research, experiments, designs and initiatives of the owner's own. Each needs evidence, or a plain statement that there is none yet.
3. **Every project says what it is.** `nature` holds the kind of work: independent engineering, independent research, design study, experiment, educational project or initiative. A design study is a design. Its page never presents it as running software, and its tools are listed as planned.
4. **Status is optional.** A project without a certain status has none. The owner's own sentence (`stateNote`) comes before a status from the list.
5. **Flagships.** AXIIS and FXIL, both in active development. Each gets rooms of its own in S4-C. PrinceHQ is a project record in the library.
6. **One library.** Every project lives under `/projects`, filed by `category`. `/work`, `/collections` and `/laboratory` redirect there.
7. **Drawings.** Each project has one line drawing of its central idea, drawn for this site. A drawing is an illustration. A diagram carries its basis: drawn from the code, or conceptual.
8. **A project shows no dates.** The dates of a role say nothing about a project. Dates of education, experience and programmes are public (ADR-0018, decision 6).
9. **Skills.** The five groups of the CV. One skill is stored once and may be in several groups. A skill has a page once a course, a role or a project shows it. Before that it is listed by name.
10. **Private material.** The owner's project library has a public narrative and a private technical part for each project. Only the public narrative informs the site. KAIROS and the career system stay private.

## Consequences
- The content itself is written by a script on the owner's machine and is not in this repository.
- New enum values are added at the end of their lists, so a schema change only adds.
