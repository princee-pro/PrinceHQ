# ADR-0004: Data, storage and hosting

| Field | Value |
| --- | --- |
| Status | **Superseded for the host, the storage and the admin's front door by ADR-0033** (2026-12-26): free hosting for the public pages only, files in the database, the Control Room on the owner's computer. Neon and the domain stand. Before: Proposed, amended by ADR-0008. Plain Node is the reference runtime; the compute host is decided by measurements in P1-04 (ADR-0008 R5, R6; Gate G1). Nothing is provisioned or paid for without owner approval. |
| Date | 2026-12-10 |
| Decided by | Owner (involves cost and accounts) |
| Reversibility | Moderate. The app stays a standard Node, PostgreSQL and S3 application, so moving host is a migration, not a rewrite. |
| Related | ADR-0003, ADR-0008, `operations/cost-model.md` |

## Requirement
Brief §18 asks for financially responsible, reliable, portable infrastructure. It must not be unreliable just because it is free, and it must not lock content in.

## Firm recommendations (low risk, portable)
| Need | Choice | Why |
| --- | --- | --- |
| Database | **PostgreSQL on Neon (Free plan to start)** | Standard Postgres, so it is portable to any provider. Free plan: 1 GB storage and 100 compute-unit-hours per project per month, scales to zero after 5 minutes idle, no card required. Supports pgvector. Paid usage starts at $0.106 per compute-unit-hour if ever needed. |
| Media and documents | **Cloudflare R2** | S3-compatible (portable), free tier of 10 GB-month storage, no egress fees. |
| DNS, CDN, TLS | **Cloudflare (Free plan)** | Free global CDN and HTTPS. Same vendor for the tools below. |
| Admin front door | **Cloudflare Access (Free plan, up to 50 users)** in front of the admin hostname | Infrastructure-level identity check before the app's own login (defense in depth, brief §19) |
| Spam protection | **Cloudflare Turnstile** | Free, privacy-respecting CAPTCHA alternative |
| Notification email | **Resend Free** (3,000 per month, 100 per day) | Enough for inquiry notifications. No card required. |
| Analytics | **Cloudflare Web Analytics** | Free and cookieless, so no consent banner is needed |
| Domain | **Cloudflare Registrar** (.com at cost; a range of about $11 to $14 per year, see `operations/cost-model.md`) | No markup. Renewals follow the registry's wholesale price and can rise (ADR-0008 R6). Registered in the owner's name. |

## Compute host: decided by P1-04 measurements (ADR-0008 R5)
| Option | Cost | Advantages | Disadvantages / to verify |
| --- | --- | --- | --- |
| **A. Cloudflare Workers (Paid) via OpenNext, Postgres through Hyperdrive** | $5/month minimum | One vendor for the edge. Global. Officially demonstrated with Payload, and Postgres through `node-postgres` works. | 128 MB memory per isolate. Worker size limit of 64 MiB uncompressed on every plan, with no compressed limit (Cloudflare changelog, 2026-09-04), and a startup limit of 1 second (changelog, 2025-10-10), per ADR-0008 Context. No `sharp`, so image resizing needs another approach. Scheduled publishing is deferred (ADR-0008 R6). Must be earned with P1-04 measurements. |
| **B. Node container on a PaaS (Railway Hobby)** | $5/month minimum, which includes $5 of usage; more if usage exceeds it | Plain Node: everything in Payload works (`sharp`, job runners). Most portable. | Single region. Memory-based billing must be measured. |
| C. Self-managed VPS (Docker plus Postgres) | Rising: Hetzner raised prices in April and June 2026, and its cheapest line was listed as unavailable | Full control | The owner carries patching, backups and uptime alone. Not recommended for a solo builder now. |
| D. Vercel | Hobby is free but restricted to non-commercial personal use, and its terms let Vercel use Hobby content to train AI models. Pro is $20/month. | Best Next.js support | Conflicts with ownership and privacy on Hobby, and with budget on Pro |
| E. All-Cloudflare with D1 (SQLite) and Vectorize | $5/month | Cheapest single-vendor setup | SQLite instead of Postgres, and vendor-specific vector search. Weaker portability. |

**Reference runtime (ADR-0008 R6):** plain Node (`next start`), as in option B. Option A remains an option that P1-04 has to earn with measurements (memory, bundle size, startup time and image handling). Either way, the database (Neon) and storage (R2) are the same, so the switch costs little.

## Consequences
- Expected baseline: about $5 to $10 per month, plus about $11 to $14 per year for a .com domain (a range, ADR-0008 R6), plus assistant usage (capped; see ADR-0005 and `operations/cost-model.md`).
- **Database budget (ADR-0008 R6).** The Neon Free plan includes 100 CU-hours per project per month and scales to zero after 5 minutes idle, so anything that queries the database every 5 minutes or more often keeps the compute awake (a 0.25 CU compute kept awake for 30 days uses 180 CU-hours). Therefore:
  - no process queries the database on a schedule more often than every 30 minutes, and scheduled publishing is deferred until a design that does not poll is chosen;
  - the Neon development branch is capped at 0.5 CU;
  - compute use is checked weekly in the Neon console, and if the project passes 70 CU-hours in a month, development moves to a local PostgreSQL.
- Backups: nightly `pg_dump` to R2, run from CI, with a restore drill every quarter. Neon's own restore window is not our only backup.
- All accounts are created by the owner, in the owner's name, after approval.

## Sources (checked 2026-12-10)
- Neon Free plan: https://neon.com/faqs/managed-postgres-databases-free-tier
- Cloudflare Workers limits and pricing: https://developers.cloudflare.com/workers/platform/limits and https://developers.cloudflare.com/workers/platform/pricing/
- Payload on Workers (incl. Postgres via node-postgres): https://blog.cloudflare.com/payload-cms-workers/
- Cloudflare Access Free plan: https://www.cloudflare.com/products/access/
- Railway plans: https://docs.railway.com/pricing/plans
- Hetzner 2026 price changes: https://heise.de/-11333037
- Vercel Hobby (non-commercial) and terms: https://vercel.com/docs/plans/hobby, https://vercel.com/terms
- Resend pricing: https://resend.com/pricing
- Cloudflare Registrar: https://www.cloudflare.com/application-services/products/registrar/buy-com-domains
- Re-checked 2026-12-10 for ADR-0008 (Workers size and startup limits, Neon Free plan compute): see the sources in ADR-0008.
