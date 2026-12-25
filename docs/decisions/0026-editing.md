# ADR-0026: Editing, and what "off" means

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-25 |
| Decider | The owner (25 December 2026: the editing experience, with the Contact page as the example); design by the lead architect |
| Builds on | ADR-0022 (preview), ADR-0024 (downloads), ADR-0025 (the Control Room) |

## Context
The forms were the database, in the order of its columns, with labels made from column names and help texts from a design the site no longer has. A long list of fields hid what mattered, and nothing on the page said what a visitor would get. The Contact page called two fields "private (never in page HTML)", which is true and not the point: a button that hands them out is on the page.

## Decisions
1. **A form is arranged by the owner's question,** in named tabs: what it is, its page, its connections, its look, for yourself. Labels are his words. The tabs are not known to the database, so nothing is migrated.
2. **A panel beside every record** says where it stands for a visitor, in a sentence; that changes are not saved; what belongs to it; what uses it; what it misses. It is read after the form and after every save, and never holds the form up. From a project, a new page opens with the project filled in.
3. **Every list row says what it holds and starts folded,** so a page made of ten parts reads as its own contents and is reordered by dragging lines. One function gives this to every list in the configuration.
4. **An address left empty is made from the name,** once.
5. **Yes or no is a switch.** The checkbox stays underneath, for the keyboard and for screen readers.
6. **The Contact page shows what a visitor gets while it is edited,** and what each switch gives away. A channel that is on is called public: anyone who presses the button gets the address, and a program can press buttons. A switch with nothing behind it cannot be published.
7. **Off means off, in every way of asking.** A page that leaves something out does not make it private. So a value behind a switch has a read rule of its own: closed contact channels, the booking link, what he is open to, a confidential employer, the number of a certificate, a file that is not offered, the dates of a project, and whether he has checked a record. Asked for without its switch, the value is kept too. `tests/integration/switched-off.int.test.ts` asks through the most generous way there is.
8. **A ceiling for everybody together** (60 in ten minutes) stands behind the limit per visitor on the message form and the two contact buttons: without a trusted proxy, a program can claim a new address each time. Choosing the header a trusted proxy sets is a step of the launch.

## Not done, and why
- **A live preview beside the form.** The preview (ADR-0022) shows the real page with every saved draft on it, for one click. A second renderer would have to be kept equal to the first.
- **Saving while typing.** Each saved draft is a version; a version per pause would bury the ones worth going back to.
- **Labels in drawers.** Payload does not tie the label of the first field to its input inside a drawer. Reported here, to look at again when Payload is updated.
