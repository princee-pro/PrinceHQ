# ADR-0031: A programme is a path, and a design uses nothing yet

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-26 |
| Decider | Lead architect |
| Builds on | ADR-0013 (dates), ADR-0019 (facts and states), ADR-0020 (connection maps, openings) |

## Context
The page of a programme had the shape of a course: a paragraph, topics, and a list. The fifteen courses of the IBM Full Stack certificate were fifteen equal lines with a date. The map beside them named the programme's own courses as places where the skill was "also taught". And "Where those skills are used" listed ten projects, seven of them designs of which nothing is built.

## Decisions
1. **Each course says what it added.** A skill no earlier course had is new; a skill met before is "again". This is worked out from what each course records and the day it was finished, never typed in. When a date is missing no order is claimed: each course lists its skills, and nothing is called new.
2. **The opening is drawn from the same facts.** With dates: each course on its day, a step up for a new skill. Without: the skills, and what calls on them. With too little for either there is no drawing.
3. **"Also learned in" means somewhere else.** A programme's own courses are left out of its map; they are its steps.
4. **A design study uses nothing yet.** On the pages of programmes, subjects and skills, what exists comes first, with its words and the skills it takes from here. Designs follow as a short list under their own heading, "not built yet".
5. **Two courses finished on one day: the narrower first,** because a capstone builds on the others. No field for the order; if a programme ever needs one, that is a new decision.
