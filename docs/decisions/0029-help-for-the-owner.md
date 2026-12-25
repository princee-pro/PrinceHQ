# ADR-0029: Help for the owner, and who may change what

| Field | Value |
| --- | --- |
| Status | Accepted: steps 1 and 2. Step 3 waits for hosting and the owner's word |
| Date | 2026-12-25 |
| Decider | The owner ("Analyze the possibilities, costs and architecture before committing"; nothing public and nothing important changed without his awareness; free resources only); analysis by the lead architect |
| Builds on | ADR-0002 (visibility), ADR-0005 (assistant), ADR-0022 (preview), ADR-0025 (Control Room) |

## Context
The owner wants help that grows: a certificate that finds its skills, a project that finds its relatives, a text that is drafted, a weakness that is noticed. The content will have hundreds of records, some of them private. The laptop has 8 GB of memory. The budget is zero.

## What help needs what

| Help | Needs a model? | Why |
| --- | --- | --- |
| Broken links, missing texts, numbers without a source, private things on public pages, forgotten connections | No | Rules over the content. Exact, free, explains itself. Exists: fifteen checks (ADR-0025) |
| Which skills a new certificate or project belongs to; whether it exists already | No, up to a few hundred records | The same words, compared. A wrong guess is seen at once because the word is shown. Exists since S7-E |
| Where else a change is felt | No | The references are in the database. Exists beside every record (ADR-0026) |
| Drafting, shortening, translating a text | Yes | |
| Answering a visitor's question from the published pages | Yes, or a good search | ADR-0005 |

## Where a model could run (checked on 25 December 2026)

| Place | Cost | Verdict |
| --- | --- | --- |
| **The assistants the owner already uses,** outside the site | Nothing new | **For drafts.** They can read the public repository and what he shows them. The site needs no key and no account |
| **Google Gemini, free tier** | Free | **Not for the Control Room.** The price list says content on the free tier is used to improve Google's products ([source](https://ai.google.dev/gemini-api/docs/pricing)). Drafts and private records may not go there |
| **Cloudflare Workers AI** | 10,000 units a day free, then the free plan answers with an error, not a bill ([source](https://developers.cloudflare.com/workers-ai/platform/pricing/)) | **Candidate for the public assistant.** Customer content is not used for training ([source](https://developers.cloudflare.com/workers-ai/platform/data-usage/)). A question with 2,500 tokens of found text and an answer of 250 costs about 19 units on an 8-billion model, so about 500 answers a day, worked out from the price list and to be measured. The same company is planned for the domain |
| **Chrome's built-in model** | Free | **Not a basis.** It asks for 16 GB of memory or more than 4 GB on the graphics card, 22 GB of free disk, and a desktop ([source](https://developer.chrome.com/docs/ai/prompt-api)). The owner's laptop and every phone are left out. Possible later as an extra for those who have it |
| **A model downloaded into the visitor's browser** | Free | Approved as an idea. A few hundred megabytes for one question is a lot to ask of a visitor on mobile data. Kept as an experiment behind a button that says the size |
| **A model on the laptop** | Free | Not next to the site and a browser in 8 GB |

## Decisions
1. **Rules first.** Help that rules can give is given by rules, in the Control Room, for free, with the reason next to it. Beside every project, certificate and role, the panel now names the skills its own words mention and that it is not linked to, each with the word it rests on (`src/admin/suggest.ts`). "Add" puts the skill into the form as an unsaved change. It also asks "Is this the same one?" when another record has the same link or nearly the same name. Next: relatives of a new project, and a short weekly list.
2. **Drafts come in through one door.** Whatever writes a draft, a person or a model, hands over a content package, and `pnpm import:content` turns it into private drafts. The door already exists, checks every field, cannot publish, and says where each record came from. They wait under Publishing, beside what visitors see now. No model gets an account in the Control Room.
3. **Only the owner publishes.** This is a property of the system and not a promise: an import has no way to set a record public, and there is no key that could.
4. **A model of its own is added for one purpose at a time,** when there is a purpose: first the public assistant, on published text only, after hosting. It needs an account, a key and his explicit yes.
5. **What is never sent to any model:** private records, drafts, inquiries, files that are not offered for download, and anything under `owner-resources`.

## Consequences
The site works the same with every model switched off. Help arrives more slowly than an assistant inside every field would, and it can be trusted. The table of providers is true for this date and is checked again before step 4.
