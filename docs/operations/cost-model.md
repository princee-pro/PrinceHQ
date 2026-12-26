# Cost model

> **Since 2026-12-26 (ADR-0033) the plan costs $0 a month:** Vercel's free plan and Neon's free plan, neither with a payment card. The address is the only cost, about $11 to $14 a year. The table below is the plan of 10 December and stays as the way up, if the site outgrows the free plans.

**Status:** Estimate, checked against public pricing pages on 2026-12-10. No account exists and nothing is paid for yet. Every paid item needs the owner's approval (governance §6).

| Category | Item | Expected cost | Notes |
| --- | --- | --- | --- |
| Local development | Tools (Node, Git, pnpm, Playwright, editors) | $0 | Open source |
| | Claude Code and Codex | The owner's existing subscriptions | Not part of PrinceHQ's running cost |
| Initial | Domain (.com, Cloudflare Registrar, at cost) | A range: about $11 to $14 per year (ADR-0008 R6) | $10.46 per year was checked on 2026-12-10. Renewals follow the registry's wholesale price and can rise. Verisign announced a .com wholesale increase from $10.26 to $10.97 effective 2026-11-01, so the at-cost price is likely about $11.17 now (assuming the $0.20 ICANN fee on top of wholesale, as in $10.26 + $0.20 = $10.46; Unverified on Cloudflare's price page). Reports say the registry agreement allows up to 7% more in each of 2027, 2028 and 2029 (about $13.42 wholesale by 2029 if every increase is used). Re-check before buying (P0-04 report). Other TLDs cost more (.dev about $12 per year, .io about $30 per year). |
| | Portrait photography | Optional, one-off | The highest-impact asset; can be done informally |
| Recurring (baseline) | Compute: Cloudflare Workers Paid **or** Railway Hobby | $5 per month minimum | ADR-0004; plain Node is the reference runtime, and Workers must earn its place in P1-04 (ADR-0008 R6) |
| | Database: Neon Free | $0 | 1 GB storage and 100 compute-unit-hours (CU-hours) per project per month. Paid usage $0.106 per CU-hour. **Budget (ADR-0008 R6):** a 0.25 CU compute kept awake for 30 days uses 180 CU-hours, so no process queries the database on a schedule more often than every 30 minutes; the development branch is capped at 0.5 CU; use is checked weekly in the Neon console; above 70 CU-hours in a month, development moves to a local PostgreSQL. |
| | Media: Cloudflare R2 | $0 within 10 GB-month | Then $0.015 per GB-month. No egress fees. |
| | DNS, CDN, TLS, Access (50 users), Turnstile, Web Analytics | $0 | Cloudflare Free plans |
| | Notification email: Resend Free | $0 | 3,000 per month, at most 100 per day |
| | Code hosting and CI: private GitHub repository | $0 | GitHub Actions minutes are limited on private repositories; to be checked in T2 |
| Usage-based | Assistant model (Claude Haiku 5.5) | About $0.0006 per generated answer | Hard monthly cap (for example $5). Search, briefing and structured lookups cost nothing. |
| | Embeddings | Cents per full re-index at this scale | Decided in T5 |
| Future scaling | Neon Launch (pay as you go) | Usage-based | Only if the free limits are reached |
| | Workers or Railway usage above the included amount | Usage-based | Visible in the dashboards; alerts are set before launch |
| Optional premium | Vercel Pro, paid analytics, paid email tiers | Not planned | |

**Realistic baseline at launch:** about $5 to $10 per month, plus about $11 to $14 per year for the domain, plus assistant usage under its cap.

Sources for the domain range (found by a web search on 2026-12-11 in P0-04; only the search summaries were seen, not the full pages): Verisign's announcement of the .com fee change, as reported at https://domainnamewire.com/2026/04/23/breaking-verisign-raising-wholesale-com-prices/ and https://domainnamewire.com/2025/11/19/verisign-can-increase-com-prices-in-2026/; the 7% allowance for 2027 to 2029, as reported at https://www.namesilo.com/blog/en/discount-program/why-com-prices-went-up-in-2026-and-how-to-pay-less. The registry agreement itself was not read.

**Free does not mean unlimited:** every free tier above has hard limits. The T3 launch checklist includes usage alerts and a documented upgrade path for each service.
