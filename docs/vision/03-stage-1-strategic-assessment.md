# Personal Digital Headquarters — Stage 1 Strategic Assessment

> **Historical record.** Exported on 2026-12-10 from the Stage 1 assessment doc (https://claude.ai/artifact/X9ueL7dyWDsa4pTqrYSpbM). Four diagrams in the original are replaced by text placeholders here. Later decisions live in docs/decisions/.


Dec 10, 2026 · @prince

## Summary

Build the platform as a structured, evidence-linked record of your professional life. The public site and the control center are two views of that one record.

- **The record is the product.** Pages, timeline, search, skill evidence, counters and the assistant are all views over one set of linked records. Get that model right and every later feature becomes cheap.
- **Evidence is the brand.** Every claim links to something a visitor can check: a repository, a credential verification, a paper, a release.
- **Scope is the main risk.** Ambition is not the problem. The vision is roughly a team-year of work for one person who also has a job, coursework and two flagship builds. The answer is a narrow, finished first launch on an architecture that already has room for the rest.
- **Private by default.** Nothing from the source folder, AXIIS or the FX work becomes public without an explicit decision. The assistant only ever sees published content.
- **A design language of its own.** It takes Apple's discipline without copying Apple's look. AXIIS's Signal Console style stays AXIIS's sub-brand rather than becoming the headquarters' identity.

Status of everything in this document: **idea or planned**. Nothing is implemented or verified. Facts about you and your projects come from what you have shared with me so far, and the source folder is where they get verified. From implementation onward, each item will carry one of six labels: Idea, Planned, Implemented, Verified, Known limitation, Blocked.

## 1. The fundamental vision

You are asking for a permanent system of record for your professional life that you control, published as a site people can explore in depth. It does three jobs at once:

1. **A public record.** People deciding whether to hire, fund, collaborate with or cite you can find it, check it and navigate it.
2. **A publishing platform** for research, writing, experiments and flagship initiatives.
3. **A private operating environment** where you maintain all of it without touching code.

Four requirements sit underneath the feature list, and every design decision should be tested against them:

- Maintain once, reuse everywhere.
- Never publish anything by accident.
- Never need code for ordinary content.
- Outlive any single design, framework or vendor.

Proposed success tests:

| Test | Target |
| --- | --- |
| A stranger understands who you are and what you do | Within 30 seconds of landing |
| A technical reviewer verifies a claim | Within 3 clicks of the claim |
| Adding a certificate, end to end | Under 5 minutes in the control center, with no code |
| Private material reaching the public site | Zero, enforced by the system rather than by care |
| A full redesign | Every record, relationship and URL carries over unchanged |

## 2. Identity and purpose

The platform presents an engineer-researcher who builds. It should feel closer to a small lab with a publishing arm than to a personal brand.

| Audience | What they need first | What convinces them |
| --- | --- | --- |
| Hiring managers and recruiters for remote AI, data and software roles | Role fit, current focus, resume, contact | Shipped work and credentials they can verify |
| Engineers and technical reviewers | Architecture, code, decisions | Repositories, decision records, honest limitations |
| Research collaborators | Questions, methods, papers | Methodology, data provenance, citations |
| Partners and clients | What you build and how you work | Flagship initiatives and case studies |
| You, ten years from now | A faithful archive | Complete, dated history with versions |

**Order of purposes.** Credibility comes first, then depth, then opportunity, then archive. When two of these pull against each other on a page, that order decides.

**Voice.** Declarative, specific and understated. "Built a retrieval layer that answers from cited sources" convinces where "passionate AI innovator" does not. No superlatives and no self-assigned titles. Claims are dated and linked.

**Your path is an asset.** Your route runs from software engineering at UNILAK, to AI systems now. [An earlier education entry stood here. The owner withdrew it on 2026-12-23; see ADR-0018.] The About story should lead with that arc, showing how each step built the next, not hide it behind a skills list.

**A centre of gravity.** Fifteen disciplines listed side by side read as a keyword list. The site needs one primary line, such as "AI systems engineer", with data and full-stack work as supporting evidence. The breadth stays, but it sits underneath. Choosing the line is your decision (section 15).

## 3. What makes it more than a portfolio

A portfolio is a set of pages someone curated once. This platform is a record that keeps growing and can be searched, filtered and questioned.

| Dimension | Conventional portfolio | This platform |
| --- | --- | --- |
| Unit of content | A page | A structured record with its own permanent page |
| Coverage | A few highlights | The complete archive, with curated surfaces on top |
| Credibility | Claims and skill bars | Claims linked to evidence |
| Time | A snapshot | Dated history: versions, releases, timeline |
| Depth | One level | Overview, collection, detail page, and full environments for flagships |
| Discovery | Scrolling | Search, filters, relationships, timeline, assistant |
| Maintenance | Editing code | Control center with drafts, review and revisions |
| Lifespan | Rebuilt every few years | Content outlives each redesign |

The decisive difference is that content is kept separate from presentation. When the design is replaced years from now, every record, relationship and URL should carry over untouched.

## 4. High-level product structure

I recommend three layers over one content core, joined by a small set of shared services.

- **The record (content core).** Typed records, the relationships between them, media, visibility and revisions. It is the only source of truth.
- **The public headquarters.** Every page is generated from published records. No page is built by hand for an individual piece of content.
- **The control center.** Authoring, review, publishing, site composition, inquiries, insights and security. It is the only thing that writes to the record.
- **Shared services.** The search index, assistant index, feeds, sitemap and analytics. Each is rebuilt from published records, so any one can be replaced without touching the record.

The isolation rule is strict. The public side reads only published records, and nothing on either side connects to the running systems of AXIIS, the FX work or any other project.

&#91;embedded content: Product structure · one writer, one core, four published outputs\]

Drafts and private records never leave the core. Each published output can be rebuilt from scratch, which is what makes any one of them replaceable.

## 5. Information architecture and navigation

The site has five top-level destinations and deep record pages, and you navigate by relationship. Every record has one home and many doorways into it.

**Top navigation:** Work · Research · Writing · Record · About, plus Search/Ask (⌘K) and Contact.

- **Work.** Projects at every tier: flagships first, then other projects, then the Lab for experiments at its own address (/lab).
- **Research.** Research programs and investigations: the questions, the methods and their status.
- **Writing.** Publications: articles, papers, reports, essays, tutorials. A paper lives here and links to its research program, so nothing is duplicated.
- **Record.** Experience, education, credentials, achievements and the timeline.
- **About.** Your story, philosophy, the Now page, resume and contact.

There are four levels of depth. **Surface** (home and section landings) is for scanning in seconds. **Collection** is a filterable archive. **Detail** is the full page for one record. **Environment** is a flagship's own sub-site.

&#91;embedded content: Site map · five destinations by depth\]

Work is the only destination that reaches four levels, because only flagships get an environment of their own. About skips the collection level: its pages are single records.

Navigation principles:

- **One canonical URL per record.** A record appears elsewhere by reference, never as a copy.
- **A "Connected" block** ends every record page, grouped by type: skills shown, projects, credentials, writing. Your certificate → skill → project example is this rule applied everywhere.
- **Search is a primary control.** A ⌘K command palette serves keyboard users and a visible search button serves everyone else. Results are grouped by type.
- **Breadcrumbs** appear from the second level down.
- **Archives look like catalogues.** They use dense, sortable lists with filters, not card grids. A visual grid is used only where images carry the information, such as screenshots.
- **URLs are permanent commitments.** They are readable and stable. When a slug changes, the control center manages the redirect.
- **Empty sections hide themselves.** No section appears until it has published content.
- **A small, fixed taxonomy.** Your 15 disciplines fold into six umbrellas, and free-form topics handle the rest:
  1. AI systems and agentic AI, including intelligent automation
  2. Machine learning and data science
  3. Data engineering and analytics
  4. Software engineering and full-stack development
  5. Systems architecture: distributed and cloud-native
  6. Research and emerging technology

## 6. Visual identity and motion

My proposed direction is **Strata**: an editorial, precise design language built on depth. A career is read the way a geologist reads a core sample, layer by dated layer.

It gives the site an idea no template has. Strata is a structural idea, not decoration. There are no rock textures and no brown palette.

- **Depth as navigation.** Surface, collection, detail and environment map onto layers. Transitions move down into depth rather than sideways.
- **The timeline as a stratigraphic column.** Periods are dated bands (software engineering, business analytics, data, AI systems), and records sit inside them like samples. This is the site's one signature visual, used once.
- **Specimen labels.** Every record carries a compact metadata block in monospace: ID, date, status, discipline. Repeated consistently across all types, it becomes the recognisable detail.
- **Hairline rules as strata lines.** Sections are separated by thin horizontal rules, not boxes.

Design system principles:

- **Typography carries the identity.** Three families at most: a display sans with character, a text face built for long reading (possibly a serif for publications), and a monospace for labels and code. Fonts are self-hosted, licensed for the web and chosen during design exploration.
- **Colour is nearly monochrome.** A deep neutral dark and a warm paper light, plus one signal colour used only for state and focus. Light and dark themes are equally finished.
- **One spacing scale and one type scale**, applied everywhere. Reading width is 65 to 75 characters.
- **Layout** uses lists, tables and long-form columns as the main patterns. A card appears only where an object deserves a frame.
- **Shape:** one small corner radius, used sparingly.
- **Imagery:** one art direction for screenshots, with no fake device mock-ups. Diagrams are drawn in the site's own style.

**Relationship to Signal Console.** AXIIS already has a strong language: Space Grotesk, Inter and JetBrains Mono, with violet, teal and amber on near-black. I recommend it stays AXIIS's identity inside its flagship environment rather than becoming the headquarters' look. The parent brand has to host several flagships, each with its own identity. And neon accents on near-black are among the most common looks in AI-generated sites, which is exactly what you want to avoid at the top level.

| Common pattern | Rule here |
| --- | --- |
| Decorative gradients and glow | Light comes from photography only |
| Repetitive card grids | Catalogue lists by default; a card needs a reason |
| Glassmorphism | Not used |
| Animation for its own sake | Every motion explains a change of state or place |
| Promotional copy | Specific, dated, linked statements |
| Inconsistent type | One type scale; components cannot set arbitrary sizes |

**Motion principles.** Motion explains something: moving into depth, revealing a relationship, confirming an action.

- **No scroll-jacking.** Scrolling may drive an animation, but it never takes over scroll speed or position.
- **Short and interruptible.** Most transitions run 150 to 400 ms, and nothing blocks navigation or input.
- **Three tiers:** full motion on capable devices, reduced motion on low-power devices, and none when the visitor's system asks for reduced motion. The content is identical in all three.
- **Few signature moments:** the homepage arrival, flagship entrances and the timeline. Everywhere else, motion stays quiet.

Strata is a proposal to react to. In design exploration I would test it against one alternative before committing. That alternative is "Instrument": dense precision readouts, which suit the control center but risk a terminal-style cliché on the public site.

## 7. The homepage and the portrait

The welcome is a full-screen, low-key photograph in which you are present but not on display. You are lit from one side and mostly in shadow, with your name and line set in the dark space beside you.

- **Desktop.** You sit in the right third, lit by a single side light, fading into the background through a gradient mask. The text sits in the dark space on the left.
- **Mobile.** A vertical crop puts you in the upper half, fading downward, with the text in the lower half.
- **One composition.** The name can slightly overlap the dark edge of the portrait, so type and photograph read as a single image rather than a picture with a caption.
- **Restrained motion.** A very slow push-in runs over about 20 seconds. On scroll, the portrait recedes and dims as the first content rises: leaving the surface for the work. Visitors who prefer reduced motion see a still frame.

**The photograph is the critical dependency.** No treatment can rescue a photo that was not taken for this purpose. I recommend a purpose-shot portrait with a dark backdrop, one key light from the side and real negative space on one side. It needs horizontal and vertical frames at high resolution. One hour with a competent photographer is enough, and it is the highest-leverage single asset on the site.

The welcome holds three things: your name, one positioning line, and one sentence on what you are building now. That last sentence comes from the Now record, so it stays current. As an illustration of tone only, not final copy: "I build intelligent systems, and the research behind them."

Below the welcome, in order:

1. Positioning and the current focus.
2. The flagship initiatives, AXIIS and FIXL, as two distinct entrances, each in its own identity.
3. Selected work, research and writing, curated from the control center.
4. The record at a glance: computed counts and recent milestones. Every number links to the list behind it.
5. Entry points to each destination, and the invitation to get in touch.

Fixed rules:

- There is no loading screen. The intro plays once per session and can be skipped.
- Text contrast is guaranteed by a scrim, whatever the photograph does.
- The portrait is the page's largest element, so it gets a strict weight budget: a target of about 200 KB on mobile, in modern formats, with a blurred placeholder while it loads.
- The portrait appears on the homepage only.

## 8. AXIIS and FIXL

Flagships should be a tier of project, not special pages. Setting a project to "flagship" unlocks its own environment, so adding a third flagship later is a content decision, not a rebuild.

**Naming check before anything else.** I have no record of a project called FIXL. I do know FX Intelligence Lab, abbreviated FXIL, which you have called your dream project. Is FIXL the same project, a new name for it, or a different one? Nothing in this document assumes an answer. A related question: Alignvate, your technology-services initiative, is the closest thing to the "personal technology company" in your vision. Should it be a flagship, a section here, or its own site linked from here?

What a flagship gets:

- **Its own landing page, sub-navigation and identity.** These sit inside the headquarters' design system as an endorsed sub-brand: "AXIIS, an initiative by Prince Gisubizo Mazimpaka."
- **Standard sub-sections generated from linked records:** Overview, Architecture, Research, Roadmap, Releases, Journal, Documentation, Media. A sub-section with no records does not appear.
- **A canonical-domain field.** A flagship can later graduate to its own domain, with redirects and no broken links.

The landing page follows one narrative: problem → thesis → what it is → how it works (public cut) → where it stands → where it is going → evidence → follow or get in touch.

| Disclosure tier | Meaning | Examples |
| --- | --- | --- |
| Public | Published in full | Mission, problem, status, roadmap headlines, public releases |
| Public summary | Described, not detailed | Module-level architecture, research direction |
| Private | Never leaves the control center | Code, credentials, internal specifications, infrastructure, unreleased findings |

Rules for flagship content:

- **The public architecture is written as a separate "public cut".** It is never derived automatically from internal documents such as the AXIIS master specification. Your AXIIS publication readiness questionnaire is a good starting point for drawing the line.
- **Screenshots are reviewed for leaked detail** before publishing: local addresses, keys, file paths, personal data in logs.
- **Demos are recordings or isolated sandboxes.** The site never calls a running AXIIS instance or FX lab.
- **Status labels are honest:** Concept, Prototype, Alpha, In use, Paused, Archived.

From what you have shared, these are the likely sources of credibility. The final content is yours to decide.

- **AXIIS:** the governance model is a rarer and more credible story than a feature list. That means approval gates for risky actions and hard limits the system never crosses.
- **The FX work (if FIXL is FXIL):** its staged research discipline is the story. Its own Stage C principle, separating attractive numbers from defensible conclusions, should be the publishing rule. Methodology, data provenance and limitations go public. Performance figures do not appear without the evaluation behind them. Data licences may also limit what derived data you can publish.
- **Both:** a dated engineering journal is the strongest credibility device for work in progress.

## 9. The AI assistant

The assistant is a guide that answers only from published records, cites the page behind every claim, and says plainly when the site does not have the answer.

**Presentation.** Search and questions share one entry point. ⌘K, or an "Ask" control, opens a single panel. Typing shows instant search results, and a full question gets a cited answer. A quiet corner control opens the same panel. There is no pop-up greeting and no chat bubble that appears on its own.

How it answers (concept only, no technology chosen):

- **Retrieval over the published index only**, plus structured lookups over the relationships. "Which projects demonstrate X?" is answered from the record's links, not from text similarity.
- **Read-only tools over public data.** It has no write access, no access to the control center and no access to private records.
- **Every answer carries links to its sources.** If there is no source, there is no answer.
- **A briefing layer you write.** Short approved answers for common questions, such as who you are and how to reach you, take priority over generated ones.

**Security model.** The guarantee is architectural: private data cannot leak from an index that never contained it. Its instructions are written on the assumption that someone will extract them, so they contain nothing secret.

- Rate limits and bot protection stop abuse.
- A hard monthly spending cap switches it off when reached.
- Conversation logs have a stated retention period, disclosed in the privacy notice.

**The failure that matters most is an invented qualification.** One false claim undoes the site's credibility. The defence is an evaluation set of 50 to 100 questions, run before every change to the assistant or its knowledge. It includes adversarial questions and questions about things you have not done.

**In the control center** you can turn it on or off and set its name, welcome and suggested questions. You can exclude individual records and see usage. You also get a list of unanswered questions, which shows what visitors want that the site lacks.

Later, each optional:

- **Guided tours.** "Show me his AI engineering work in three minutes" produces an ordered path through real pages.
- **Role matching.** A visitor pastes a job description, and the assistant maps each requirement to evidence and shows the gaps honestly.
- **Machine-readable access** so other AI agents can read your record accurately.
- **Voice.**

The model provider sits behind an interface so it can be swapped. Choosing it is a recurring-cost and dependency decision (section 15).

## 10. The control center

The control center gives you full control of content and constrained control of design. You choose among designed options; you never push pixels.

| Area | What it does |
| --- | --- |
| Today | An attention queue: drafts, scheduled items, a stale Now page, missing fields, broken links, new inquiries |
| Content | A workspace per type, with table views, filters and bulk actions |
| Editor | Writing and technical documentation (below) |
| Media | Assets and documents with versions, reuse tracking and redaction for sensitive images |
| Site | Homepage composition, featured items, navigation, announcements, metadata, theme options |
| Assistant | Availability, knowledge, exclusions, usage, unanswered questions |
| Inbox | Inquiries sorted by intent: employment, collaboration, research, consulting, other |
| Insights | Traffic, searches, assistant usage, content health |
| Security | Audit log, sessions, backups, full export |

**State and visibility are separate controls.**

- **State:** Draft → Scheduled → Published → Archived. Every save is a revision, and any revision can be compared and restored.
- **Visibility:** Public, Unlisted (link only) or Private. It is set per record and per field. A credential can show its title and verification link while its certificate number stays private.

**Publication safety.**

- Everything created or imported starts as Private and Draft.
- A pre-publish check covers required fields, alt text and broken links. It also scans text and document metadata for sensitive patterns: phone numbers, email addresses, ID numbers, keys.
- Preview shows the exact public page at desktop and mobile widths.

**The editor** is built on Markdown, so your writing stays portable. It supports code with highlighting, LaTeX maths, tables, figures with captions, footnotes, citations from BibTeX, callouts, Mermaid diagrams and embeds. It imports Markdown and Jupyter notebooks, and everything exports to Markdown.

**Quick capture** is a phone-friendly form for journal entries, Lab notes and Now updates. Personal sites usually die from friction, not from a lack of features.

**Access.** One owner account signs in with a passkey, with a second-factor fallback. There is no public sign-up. The admin runs on a separate origin, with short sessions, rate-limited sign-in and a full audit log. Editor or reviewer roles can be added later without giving up owner authority.

**Design quality.** It uses the same design system as the public site in a denser working mode. It is keyboard-first, with its own command palette.

## 11. Dynamic content and relationships

Content is a graph: typed records joined by typed relationships. Every list, page, count and index is derived from it when you publish.

| Group | Record types |
| --- | --- |
| Identity | Profile, Organization, Person (collaborators) |
| Work | Project (tiers: flagship, standard, lab), Milestone, Release, Decision record |
| Knowledge | Research program, Publication, Document |
| Learning | Education, Credential (with a parent program), Course |
| Career | Experience (a role at an organization), Achievement |
| Taxonomy | Discipline, Skill, Topic |
| Assets and operations | Media, Link, Inquiry, Redirect |

&#91;embedded content: Content graph · how records point at skills\]

Because credentials, education, projects and experience all link to skills, a skill page can list its evidence without anyone typing it. Organizations, milestones and releases attach to records the same way.

**Hierarchy matters, and your IBM certificates show why.** If, as is typical, the 16 IBM certificates are the courses inside the IBM Full Stack Software Developer and IBM Data Science professional certificates, they should appear as two programs with their courses inside. Sixteen equal tiles would not work. An informed reviewer reads 16 course certificates presented as 16 certifications as inflation, while two programs with full coursework read as depth.

Derived views, never entered by hand:

- **Timeline:** every dated record marked for it, weighted by significance.
- **Skill pages:** evidence instead of percentage bars, such as "used in 7 projects, covered by 3 credentials, most recently November 2026" (an illustrative example, not real counts).
- **Counts** on the homepage and section landings.
- **Indexes and metadata:** search, assistant knowledge, feeds, sitemap, structured data and social preview images.

**One publish action fans out.** It validates the record and writes a revision, then rebuilds the affected pages. It updates the search and assistant indexes, refreshes feeds, sitemap and previews, clears caches, and logs the result. Each step can be safely repeated. A failed step is retried and reported, never silently skipped.

**Scale is a list-design problem, not a database problem.** Five hundred credentials need grouping by program and issuer, filters, search and pagination. Every record type has a schema with required fields, so no template breaks on missing data.

## 12. Additional capabilities

Twelve additions earn their place. Each has a stated purpose and a phase (phases are in section 16).

| Capability | Why it earns its place | Phase |
| --- | --- | --- |
| Colophon and site changelog | The site is itself an engineering project; showing how it was built and decided is evidence for a technical audience | 1 |
| Structured data for people, credentials and articles | Accurate search results, and AI agents read the record correctly | 1 |
| Link checker and uptime monitor | Broken links erode credibility | 1 |
| One-time imports: LinkedIn data export, GitHub repositories, credential verification links | Faster initial population; LinkedIn's own export avoids scraping, which its terms prohibit | 1 |
| Social preview images generated in the design system | Every shared link looks deliberate | 2 |
| RSS/Atom feeds per section | Readers can follow without a platform in between | 2 |
| "Cite this" (BibTeX, APA) and DOIs through Zenodo for papers you want citable | Research becomes citable and permanent | 2 |
| Print and PDF styles for publications | Papers get printed and passed around as files | 2 |
| Resume generated from the record, in role variants | The resume can never contradict the site | 3 |
| The record as the verified-facts source for your other tools | Tailored CVs and forms draw on one verified store through an authenticated export | 3 |
| Public API and agent-readable profile | Other tools and agents read your record accurately | 3 |
| Email subscription | You own your audience, but it adds personal data you must protect | 4, optional |

## 13. Risks, challenges and weaknesses

The largest risk is scope: the vision as written would stall a solo builder before launch. The rest are manageable if they are designed for from the start.

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| Scope exceeds capacity | About 15 content areas, a content management system, an assistant and cinematic design, built by one person alongside a job, coursework, AXIIS and the FX work | Phased launches; a narrow, finished first release; nothing ships half-built |
| Building a content management system from scratch | Revisions, scheduling, media, preview, relationships and authentication are each a project in themselves | Adopt proven building blocks; spend custom effort on the experience (decision 1, section 15) |
| Content, not code, is the bottleneck | Beautiful empty sections destroy credibility faster than plain full ones | Content inventory and writing start now, alongside engineering; empty sections hide themselves |
| Diffuse positioning | 15 equal disciplines read as a keyword list | One primary line and six umbrella disciplines |
| Cinematic design on slow networks | Many visitors use mid-range phones on mobile data, including in Rwanda | Performance budgets enforced automatically; three motion tiers |
| The assistant invents facts | One false qualification undoes the site | Answers grounded in published records, citations, evaluation set, explicit "not on the site" path |
| Assistant cost abuse | A script can run up a model bill overnight | Rate limits and a hard monthly cap |
| Sensitive material in the source folder | ID documents, transcripts, certificate numbers, phone numbers | Private-by-default import, sensitive-pattern scan, review before publishing |
| Leaks through screenshots and media | Local addresses, keys, file paths, photo location metadata | Screenshot review; automatic metadata stripping on upload |
| Inconsistent facts | Education status must be stated exactly; LinkedIn and CV may disagree | A conflict report during ingestion; explicit status fields on education records |
| Vendor lock-in | Ownership is a stated requirement | Open formats, full export, domain in your name, replaceable services |
| Decay over decades | Frameworks and dependencies change constantly | A small dependency surface; content independent of code |
| A derivative "Apple look" | Big type on black with scroll-hijacked reveals reads as imitation | An original concept (Strata); no scroll-jacking |
| Personal security | Location, photos and employer details enable social engineering | City-level location at most; a contact form instead of an exposed email; no phone number |

One inconsistency already needs resolving. I have you holding a Bachelor's in Software Engineering from UNILAK, and also taking UNILAK courses such as Statistics and Probability this year. Is the UNILAK degree completed or in progress?

## 14. Recommended improvements

Ten changes to the vision as written. Each keeps your intent and strengthens how it is carried out.

| The vision describes | I recommend | Why |
| --- | --- | --- |
| About 15 dedicated sections | Five top-level destinations, with the categories inside them | Simple navigation that still holds everything |
| Research and Publications as parallel sections | Research holds programs (the activity); Writing holds documents (the outputs); the two link | No duplicated papers, and a clear model |
| Timeline, skills and statistics as features | Derived views, never entered by hand | "Maintain once" becomes literally true |
| A certificate archive | A credential hierarchy: programs contain courses | Honest counting and a readable archive at 500 items |
| Publication controls | Disclosure tiers, per-field visibility, and private-by-default import | Accidental publication becomes structurally hard |
| A corner chatbot | Search and assistant merged into one entry point | One familiar control, and search works even when the assistant is off |
| A "Currently building" section | A dated Now page that warns you in the control center when it goes stale | An outdated "now" damages credibility |
| Flagship pages | A flagship tier with engineering journals and a path to its own domain | Evidence of progress over time; room for flagships to grow up |
| A portrait in the background | A purpose-shot, low-key portrait | The hero only works if the photograph was made for it |
| Everything at once | Phased launches, the first narrow and finished | A credible site live sooner, which matters while you are job-hunting |

## 15. Decisions for the technical phase

Fifteen decisions need settling once the technical briefing arrives. The leanings below are provisional, and none of them commits to a specific product.

| Decision | Options | Current leaning | What it affects |
| --- | --- | --- | --- |
| 1. Content management foundation | Build custom; adopt a self-hostable open-source headless system; custom admin over a plain database | Adopt proven building blocks, and custom-build the admin surfaces you use daily | Effort, ownership, admin quality |
| 2. Rendering and hosting | Pre-rendered static pages; fully server-rendered; hybrid | Pre-rendered public pages plus small, isolated services | Speed, cost, attack surface |
| 3. Source-of-truth format | Database; files in Git (Markdown plus metadata) | A database for relationships and the admin, with continuous export to Markdown and JSON | Portability, editing |
| 4. Search | Static index; database full-text; hosted search service | Static or database search; a hosted service is unnecessary at this scale | Cost, dependency |
| 5. Assistant model provider | Hosted API; self-hosted model | Hosted API behind a swappable interface, with a hard spending cap | Recurring cost, privacy |
| 6. Authentication | Passkeys; password plus one-time codes; external identity provider | Passkeys with a one-time-code fallback, owner only | Security, recovery |
| 7. Media and video | Object storage; self-hosted video or a video platform | Object storage; video hosting decided by bandwidth cost and privacy | Cost, privacy |
| 8. Domain and email | A name-based domain; admin on a subdomain; flagship domains later | Registered in your name, at a registrar you control | Ownership |
| 9. Analytics | Cookieless and privacy-first; none; conventional | Cookieless and self-hostable | Privacy, consent banners |
| 10. Languages | English only; a model ready for more languages | English first; the model ready for French or Kinyarwanda later | Content model |
| 11. Licence for your content | All rights reserved; CC BY 4.0 for writing and MIT for code | Your call, stated on every page | Reuse, citation |
| 12. Backups | Frequency, location, restore drills | Daily, stored off the platform, with a restore tested every quarter | Recovery |
| 13. Recurring cost ceiling | Your figure | Design for a near-zero baseline, with paid services opt-in | Almost every choice above |
| 14. First launch date | Your date | A credible first version sooner beats a perfect third version later | Scope of Phase 1 |
| 15. Development workflow | Repository layout, preview and production environments, automated quality gates, roles of Claude Code and Codex | Settle in the technical briefing | Quality evidence |

## 16. What it takes to reach the quality bar

One person can reach this quality level only with ruthless scope, a design system built first, and quality gates that run automatically on every change.

| Area | Standard | How it is verified |
| --- | --- | --- |
| Performance | Core Web Vitals rated "good" at the 75th percentile on mobile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | Lab tests on throttled mobile in every build; real-user data after launch |
| Page weight | Content pages readable without JavaScript; a weight budget per template | Automated checks in every build |
| Accessibility | WCAG 2.2 AA; full keyboard use; reduced motion honoured | Automated checks plus a manual screen-reader pass per template |
| Security | Admin hardened against the OWASP Top 10; security headers; upload validation; dependency scanning | Automated scans plus a security review before each launch |
| Reliability | No broken internal links; backups that restore | Link check in every build; quarterly restore drill |
| Content | Every published record meets its schema, and every claim has a link | Pre-publish check |
| Design | Every component documented in light, dark and reduced-motion states | Design review per template |

**Templates, not pages.** About a dozen public templates cover everything: home, section landing, collection, record (one variant per type), flagship environment, long-form reading, search results, about, contact and error states. The control center has its own small set.

**Definition of done.** Work counts as done when it is implemented and then verified with evidence: tests, performance and accessibility reports, and screenshots at three screen widths. Progress reports use the six status labels from the summary.

**Phases.** Build work runs one phase at a time, and each phase ends at a gate. Content work runs beside all of them.

&#91;embedded content: Roadmap · five phases, four gates, one content lane\]

Phase 1 matters most. It is the smallest version that is complete, credible and maintainable without code, and it is the one to build first.

**What can run at the same time, and what must run in order.**

- **Can run at the same time:** content work (inventory, writing, photography), design exploration and technical decisions, all within Phase 0. Writing for Phase 2 can start during Phase 1.
- **Must run in order:** the content model before the control center and templates; the design system before page templates; published content before the assistant. Phase 1 ships before Phase 2's build begins.

I will not put dates on phases until the technical briefing establishes your available hours, tools and collaborators. A date given now would be a guess.

## What I need from you before the technical phase

These inputs unblock Phase 0. The first three matter most.

- [ ] Confirm what FIXL is: FX Intelligence Lab (FXIL), a new name for it, or a different project.
- [ ] Choose your primary positioning line.
- [ ] Decide the public status of Alignvate: flagship, project, separate site or private.
- [ ] The source folder, with anything you already know is private kept apart or marked.
- [ ] Your LinkedIn data export (LinkedIn's "get a copy of your data" option).
- [ ] For AXIIS: the publication readiness questionnaire and your first view of what is public.
- [ ] Education status: whether the UNILAK Software Engineering degree is completed or in progress.
- [ ] Project status: which of Aegistrace, RealMall and the ten projects in your portfolio plan (CodeLab, FoodLink and the others) are built, in progress or planned.
- [ ] Your monthly ceiling for recurring costs.
- [ ] Domain name: one you already own, or one to choose.
- [ ] Portrait: existing photos to test, or a planned shoot.
- [ ] A target date for the first launch, if you want one.
- [ ] Content you can start writing now: a first draft of the About story and an overview of each flagship.
