# ADR-0043: Prepared for him, with its evidence

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-27 |
| Decider | Lead architect, on the owner's words of 27 December: "prepare evidence-backed suggestions for me", in four categories, and "Don't treat an inference as a confirmed personal fact" |
| Builds on | ADR-0029 (help without a model), ADR-0039 (one place to confirm) |

## Context
"To confirm" asked him 57 questions one after another, and 55 years. Much of that is answered already: in the files of his repositories, on his certificates, in the words of his own records. Other answers do not exist anywhere, and a few contradict each other.

## Decisions
1. **Four kinds, and he sees which is which.** Two sources disagree. A document says so. Likely, and only he knows. Nothing to go on. Contradictions come first, because a visitor could find them.
2. **Every line names what it rests on.** "Its tests run by themselves on every push", and the file that shows it.
3. **Ticked is only what a document says.** A word in his own text or the name of a school subject is a sign: it is offered, not ticked. Nothing is written before he presses, and then it is a draft.
4. **Two sources feed it.** What his records say about each other is worked out at every visit (`src/admin/prepared.ts`). What was read outside this site arrives as notes, kept in his own preferences and never in the public repository.
5. **A note goes away by itself** when the record says it, and stays away when he settles it. "Ask me again" brings back what he settled.
6. **A contradiction has two sides and a way out.** The record stays as it is until he chooses. A prepared way may change the state and the dates of a certificate or the skills of a project, nothing else, and it makes a draft.
7. **Not knowing is an answer.** For the first meeting with a skill he can give a year, "about", a stretch of two years, or "I do not remember", for one or for all that are left. Then the question is closed, and visitors see nothing of it.

## Consequences
- One migration (`s21b_first_met_range`): two columns for skills and their versions.
- The notes are written by a content script on his computer, so reading a new repository is a deliberate step and never happens by itself.
- The page "Skills by record" stays, for going through a record from the beginning.
