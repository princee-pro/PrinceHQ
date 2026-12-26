# Launch: what is ready, what is left, and who does it

**Updated:** 2026-12-26. The design is ADR-0033. Nothing here costs money except the address, and nothing is opened, bought or published without the owner.

## Before the first public day

| # | What | Who | State |
| --- | --- | --- | --- |
| 1 | Security: boundaries, closed API, a database login that sees only public records | Architect | Done, tested |
| 2 | Independent review answered | Architect | Done (S7-V) |
| 3 | One address, sitemap, cards for shared links, structured data, feed | Architect | Done (ADR-0032) |
| 4 | Pictures and downloads without a disk; publishing tells the live site | Architect | Done (ADR-0033) |
| 5 | An account at Vercel (free, no card), and "Data Preferences" switched to opt out | Owner | Waits |
| 6 | The live settings file, made on the owner's computer, pasted into Vercel | Owner, one command | Prepared |
| 7 | Quiet rehearsal on the address Vercel gives: every check below on the real host | Architect and owner | After 5 and 6 |
| 8 | The address: `princegisubizomazimpaka.com` (about $11 to $14 a year at Cloudflare) | Owner | Waits |
| 9 | Contact channels: which of e-mail, WhatsApp and the booking link visitors may use. All three are off; the form works | Owner, in the Control Room | Waits |
| 10 | The first article read, corrected and published, or kept back | Owner | Waits |
| 11 | A backup restored once, from nothing, with the time it took | Architect, on a copy | Done: 58 seconds, `docs/operations/recovery.md` |
| 12 | The address connected, the site opened to search engines | Architect and owner | Last |

## The rehearsal: what is looked at on the real host
1. Every address of the sitemap answers, and every picture and download.
2. A change published at home is there within a minute; a withdrawn page is gone.
3. A message from the contact form arrives, and a second and third from the same visitor are limited. The visitor's address that the limit counts comes from the host, not from the visitor (finding F5 of P2-01-V).
4. `/admin` and `/api` do not exist, on every address of the site.
5. The first page after an hour of silence: how long it takes, with the database asleep.
6. Lighthouse on a phone, for the homepage, a project, a room with an exhibit and an article. The budget is ADR-0008's.
7. A real phone, a real screen reader (NVDA on Windows is free), Firefox and Safari's engine.
8. A shared link in WhatsApp, LinkedIn and X shows its card.

## After the first day
- **Weekly, two minutes:** the usage pages of Vercel and Neon. Neon's free plan has 100 compute hours and 5 GB of traffic a month, for the live site, the Control Room and the test database together, and stops until the next month above them. At 70 hours or 3 GB the pages have to renew less often (one number).
- **A free check from outside** that the site answers, with a mail when it does not.
- **When a message arrives** it is in the Control Room. A mail about it needs the address first; planned for the week after.

## If something is wrong
- **A page shows something it should not:** make the record private in the Control Room. The live site drops it within seconds; the Publishing page says so. If it does not, "Tell it again".
- **The whole site has to go:** in Vercel, project settings, "Pause project". The content and the Control Room are not touched.
- **A password got out:** `pnpm live prepare <file> --new-password` makes the old one useless at once; paste the new line into Vercel.
- **A bad release:** "Instant Rollback" in Vercel goes back to the release before this one (the free plan allows one step). For more, move the branch `live` to the last good commit: it is built again in a few minutes.
