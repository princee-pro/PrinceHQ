# Security policy

## Reporting a vulnerability

Please report security issues privately, through GitHub's **Report a vulnerability** button on this repository's Security tab. Do not open a public issue. You will get an acknowledgement as soon as possible. Fixes are recorded in the commit history and, where relevant, in an ADR.

## Scope

In scope:
- the application in `apps/web`, especially the public-data boundary, authentication of the control center, the contact channels and the content import;
- the repository's own automation.

Out of scope: the third-party services the project uses (Neon, GitHub and others), which have their own programmes.

## What this repository never contains

Credentials, connection strings, API keys, environment files (except `apps/web/.env.example`, which holds variable names only), private documents and personal photographs. A pre-commit guard (`.githooks/pre-commit`) blocks them locally, and CI scans the history for secrets on every push.
