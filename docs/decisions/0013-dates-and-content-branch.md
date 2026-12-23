# ADR-0013: No dates for education, work and projects; a separate database branch for the owner's content

| Field | Value |
| --- | --- |
| Status | Accepted; decision 1 (no dates) is superseded by ADR-0018 |
| Date | 2026-12-13 |
| Decider | Lead architect, on the owner's instructions of 13 December 2026 (owner form 2 and chat) |

## Decisions

1. **Dates.**
   - The public site shows no dates or periods for education, work or projects.
   - The only dates shown publicly are credential completion dates and note publication dates. The issuers' own verification pages print the credential dates anyway.
   - The public-data module never selects the period fields of Education, Experience or Projects, so a date entered in the admin cannot reach the public site.
   - The Record is organised by kind (formation, practice, credentials, works), not by year.
   - There is no age or date of birth anywhere.
2. **Only confirmed records.**
   - Content packages contain only facts the owner has confirmed.
   - Not imported until the owner confirms them:
     - the early CV roles;
     - the unconfirmed portfolio names;
     - credentials without a certificate document;
     - work entries whose nature is unresolved.
3. **Two database branches.**
   - **`dev`** stays the agents' branch, for the seed, integration tests and smoke tests. Worktrees use `secrets\web.env.local`.
   - **`content`** is a new Neon branch that holds the owner's real content and his admin account. `platform\apps\web\.env.local` points at it, copied from `secrets\content.env.local`.
   - **The seed** refuses to run on a database that holds non-synthetic content.

## Consequences

- No synthetic data reaches the owner's view, and no agent can overwrite the owner's content or contact details.
- The owner keeps two env files in `secrets\`. Agents never read either.
- The Record loses its year axis and gains an explicit `order` per record.
