# ADR-0036: Every skill in the order he met it, when the record can say so

| Field | Value |
| --- | --- |
| Status | **Accepted.** Built and tested; **switched off** until the owner's records carry it |
| Date | 2026-12-26 |
| Decider | Lead architect. The idea was approved by the owner on 26 December |
| Builds on | ADR-0018 (dates of projects stay private), ADR-0019, ADR-0031 |

## Context
The idea: the skills page as a staircase, each skill at the first dated school, role or course that names it. Nothing typed in, all from the record.

It was built, and then looked at with the owner's real content (a copy, 26 December):

| What the page said | Why | What is true |
| --- | --- | --- |
| 21 of 55 skills placed, first of all "Software testing" in April 2022 | His first role names one skill | He worked there as a full-stack developer |
| Python first met in February 2024 | The diploma of 2022 to 2025 lists five subjects, and none names a skill | Not known from the record |
| HTML, Docker, Django not placed at all | The courses of the IBM programmes have no date of their own | They were taken while the programme ran |

Every sentence followed from the records, and together they told a visitor something untrue about him.

## Decisions
1. **Built, and off.** A switch under Page texts, Skills. He turns it on when the page tells his story as it was.
2. **A course without a date stands in the period of its programme.** That much is certain. With it the page places 37 of 55 skills. The years 2022 to 2024 stay almost empty, and that is still the wrong picture.
3. **Website health names what is missing:** schools whose subjects name no skill, and roles that name fewer than two. What a school taught is his to say. It is not guessed from the name of a subject.
4. **What cannot be placed is said under the drawing,** and projects place nothing, because they show no dates.
5. **The years are shown once.** About repeated the timeline of the Experience page; it links to it now.

## Consequences
- One migration (`s9c_first_met`): one column for the switch.
- The rule for anything drawn from records: look at it with the real content before it is public. True parts can add up to a wrong picture.
