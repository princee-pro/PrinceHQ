# ADR-0018: The owner's CV is the authority for his profile

| Field | Value |
| --- | --- |
| Status | Accepted; decisions 1 and 5 amended by ADR-0019 |
| Date | 2026-12-23 |
| Decider | The owner (content direction of 23 December 2026); details by the lead architect |
| Supersedes | ADR-0013 decision 1 (no dates); the project list in P2-01 |

## Decisions
1. **Authority.** The CV of 22 December 2026 decides every fact about the owner. The owner's completed form and direction document explain it; where they differ, the CV wins. What the CV does not support is removed, not hidden.
2. **Experience.** Exactly four records: Mozilla, Axiis, Canonical, Ida Technology.
3. **Education.** Exactly four records: UNILAK (in progress), IBM Full Stack, Mount Kigali APACE, Gabiro High School. IBM Full Stack is one stored record, reached from both Education and Credentials.
4. **Credentials.** The IBM Full Stack programme and its 15 courses, IBM Data Science, ALX Data Science, and Claude Academy with its eight courses. A programme and its courses are never counted together.
5. **Selected projects.** Exactly four, in this order: FXIL, Rwanda Teenage Pregnancy Research (DHS), AXIIS, RealMall. PrinceHQ explains itself on the colophon and is not a project record.
6. **Dates are shown** for experience, education and programmes, as the CV states them. Overlaps are drawn as overlaps. Age and date of birth stay out.
7. **Status is separate from dates.** A role's end date says nothing about a project's status, and a project shows a status only when evidence supports it.
8. **Contact.** Email, phone (including a WhatsApp link) and street address are off until the owner turns each one on in the Control Room.
9. **Evidence before detail.** A project page states what the CV or an approved repository shows. Without evidence, the section is absent.

## Consequences
- Removal covers live records, drafts, saved versions, relations, the search index, seeds and the import packages on the owner's laptop. A private backup is written first, outside the repository and the content system.
- Public Git history is not rewritten. Earlier commits of `docs/design/reference/home.html` (from 88b84f5) and of three documents (from b5bfbcf) contain withdrawn entries. Changing that needs a separate, reviewed plan.
- The no-dates tests of ADR-0013 are replaced by tests that the public dates match the stored ones.
