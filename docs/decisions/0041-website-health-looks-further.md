# ADR-0041: Website health looks further

| Field | Value |
| --- | --- |
| Status | **Accepted** (built and tested) |
| Date | 2026-12-26 |
| Decider | Lead architect. The owner approved the reminders on 26 December, and asked for outdated information, incomplete pages, missing evidence, broken relationships, inconsistent dates and unused resources |
| Builds on | ADR-0025 (the site checks itself), ADR-0039 (four dates per skill) |

## Context
The checks found what was broken. They did not find what was true when it was written and is not any more. A page that says "last changed in December" is honest in January and careless in June.

## Decisions
1. **A page that shows its own date is asked about after five weeks.** Other records are asked about as often as he chooses, on the record itself; a project without a choice twice a year.
2. **"Still true" is an answer for this time.** The question has the number of the interval in its name, so it comes back when the next one has passed. No date on the site changes because he pressed it.
3. **Dates and states are compared:** a school or a certificate in progress after its last day, a certificate completed without one, a course outside the months of its programme, and his own year for a skill against the records.
4. **A page with little on it is named,** unless it has something to look at or to try. So is an organisation that no record names.
5. **Links to other sites are asked only when he presses the button.** His computer asks each public https address once, without a cookie. Only "not found", "gone" and an unknown host count as gone. A site that turns programs away has said nothing, and the page says so. When none can be reached, nothing is recorded: that is his connection, not the links.
6. **Nothing is corrected by itself.** Every finding leads to the place where he can put it right.

## Consequences
- One column (`remind`) on projects, project pages, own pages and articles, in the migration of ADR-0040.
- A public Coursera or LinkedIn page may answer "would not say" for ever. That is what is known.
- The checks still use no model and no outside service.
