# Going online: first a locked trial, much later the launch

**Updated:** 2026-12-26, after the owner's brief of that day. The design is ADR-0033; the stages are in `docs/status/roadmap.md`. Nothing here is being done now, and nothing is asked of the owner yet. Nothing is opened, bought or published without him.

## Stage 3: the hosted evaluation
A temporary address of a free host. It is our place to look at the real thing, and not a launch.

An address nobody was told, and a page that asks search engines to stay away, are not protection. The first version of this plan leaned on both, and was wrong. The order is now:

| # | What | Who | State |
| --- | --- | --- | --- |
| 1 | Read the host's terms, limits and privacy settings again, that same week. **Open question:** Vercel's free plan is for personal, non-commercial use. This site presents a professional; whether that counts has to be clear in the host's own words, or another host is taken (Netlify, Cloudflare) | Architect | Not started |
| 2 | A lock in our own code, so that it works on any host: every address asks for a password before anything is read, except the signed word that says something changed. Without the setting the trial does not start at all | Architect | Not built |
| 3 | An account at the chosen host, free, without a payment card | Owner, when asked | Later |
| 4 | The live login and settings, made on the owner's computer | Owner, one command | Prepared |
| 5 | The lock and the boundaries tried from outside, by an agent that did not build them | Codex | Later |
| 6 | The checks below, on the real host, behind the lock | Architect and owner | Later |
| 7 | The lock opened for the trial, if the owner agrees | Owner | Later |

## Stage 6: the launch
After the full evaluation and the corrections (stages 4 and 5): the address `princegisubizomazimpaka.com` (about $11 to $14 a year), the contact channels the owner wants to offer, the first article read by him, the site opened to search engines, and a mail when somebody writes.

## Ready in the code

| What | State |
| --- | --- |
| Boundaries, closed API, a database login that sees only public records | Tested; not yet reviewed by somebody else |
| Pictures and downloads without a disk; publishing tells the live site | Tested with two servers side by side (ADR-0033) |
| One address, sitemap, cards for shared links, structured data, feed | Done (ADR-0032) |
| A backup restored from nothing | 58 seconds, on a copy: `docs/operations/recovery.md` |

## What is looked at on the real host
1. Every address of the sitemap answers, and every picture and download.
2. A change published at home is there within a minute; a withdrawn page is gone.
3. A message from the contact form arrives, and a second and third from the same visitor are limited. The visitor's address that the limit counts comes from the host, not from the visitor (finding F5 of P2-01-V).
4. `/admin` and `/api` do not exist, on every address of the site.
5. The first page after an hour of silence: how long it takes, with the database asleep.
6. Lighthouse on a phone, for the homepage, a project, a room with an exhibit and an article. The budget is ADR-0008's.
7. A real phone, a real screen reader (NVDA on Windows is free), Firefox and Safari's engine.
8. A shared link in WhatsApp, LinkedIn and X shows its card.

## After the launch
- **Weekly, two minutes:** the usage pages of Vercel and Neon. Neon's free plan has 100 compute hours and 5 GB of traffic a month, for the live site, the Control Room and the test database together, and stops until the next month above them. At 70 hours or 3 GB the pages have to renew less often (one number).
- **A free check from outside** that the site answers, with a mail when it does not.
- **When a message arrives** it is in the Control Room. A mail about it needs the address first; planned for the week after.

## If something is wrong
- **A page shows something it should not:** make the record private in the Control Room. The live site drops it within seconds; the Publishing page says so. If it does not, "Tell it again".
- **The whole site has to go:** in Vercel, project settings, "Pause project". The content and the Control Room are not touched.
- **A password got out:** `pnpm live prepare <file> --new-password` makes the old one useless at once; paste the new line into Vercel.
- **A bad release:** "Instant Rollback" in Vercel goes back to the release before this one (the free plan allows one step). For more, move the branch `live` to the last good commit: it is built again in a few minutes.
