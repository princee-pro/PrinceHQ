# ADR-0039: Four dates per skill, and one place to confirm them

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-26 |
| Decider | Lead architect, on the owner's request of 26 December: first met, studied, used at work and documented "are not necessarily the same thing" |
| Builds on | ADR-0018 (dates), ADR-0029 (help without a model), ADR-0036 (the staircase of skills) |

## Context

The staircase of ADR-0036 places a skill at the first dated record that lists it. Most school subjects list no skill, so it would say that he met Python in a course of 2025. It is switched off for that reason. Filling the gap meant opening more than fifty records one after the other.

There was a second problem under the first. "Since when do you know this?" has four answers, and the site had one word for them:

| Question | Who knows it | Where it comes from |
| --- | --- | --- |
| When did he first meet it? | Only he does | `metYear`, `metAbout`, `metHow` on the skill, typed by him |
| When did he study it? | The record | The first dated subject, course or programme that lists it |
| When did he use it at work? | The record | The first dated role that lists it |
| Since when can anyone check it? | The document | The day on the first certificate that has a link or a picture |

## Decisions

1. **The first answer is never derived.** It is a year, with "about" as the default, because an exact date he cannot recall would be an invented one. The skill's page prints it as his memory, with a dashed line, apart from the records.
2. **The other three are never typed.** They are read from the records each time (`src/content/skill-dates.ts`). What is not known is not shown.
3. **A period is a period.** A school of three years says "January 2022 to July 2025", not a day inside it. A course stands on the day it was completed; before this decision it stood at the beginning of its programme.
4. **A contradiction is said, not solved.** When his year is later than a record that was already over, the page names the record. It does not choose.
5. **"When" is off until it is true.** A skill's page shows it when he gave his own year for that skill, or when he switches on the staircase, which means that his records are complete.
6. **One page asks for everything only he can say:** `/admin/confirm`, "To confirm". It shows one record at a time: its own words, the skills it names, the skills its words name (each with the word it rests on), and the rest to look through. Nothing is ticked in advance. The other two parts hold his year for each skill beside what the records say, and the texts, certificates and dates that wait for him.
7. **Confirming is not publishing.** A change is saved as a draft and waits under Publishing with everything else. A confirmation without a change writes nothing to the record; it is kept in his own preferences, like a finding he set aside.

## Consequences

- The columns `met_year`, `met_about` and `met_how` are new, and empty for every skill.
- Records he keeps private are not asked about and place nothing.
- A school without subjects can get one on the same page, because a skill belongs to a subject.
- The page does not know whether a tick is right. It only makes it cheap to answer, and visible that he did.
