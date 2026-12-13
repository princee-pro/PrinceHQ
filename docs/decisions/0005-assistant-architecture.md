# ADR-0005: Public assistant architecture

| Field | Value |
| --- | --- |
| Status | **Proposed**, amended by ADR-0008 R8. Built in phase T5, after the published content index exists. |
| Date | 2026-12-10 |
| Decided by | Owner (involves an external AI provider and recurring cost) |
| Reversibility | Easy for the model provider (behind an interface). Moderate for the retrieval design. |
| Related | ADR-0003, ADR-0008, `security/security-baseline.md` §Assistant |

## Requirement
Vision §9 and brief §16. The assistant must:

- be useful, accurate and cheap to run;
- cite the actual pages behind its answers;
- admit when it does not know;
- never expose private or unpublished data;
- resist prompt injection;
- make the AI provider swappable.

## Decision (proposed): a layered assistant, with a language model as the last layer, not the first

| Layer | What answers | Cost per query |
| --- | --- | --- |
| L0: Search | Instant results from the published search index, shown as the visitor types | ≈ $0 (database query) |
| L1: Briefing | Owner-approved answers to common questions (who he is, how to get in touch, what AXIIS is), matched deterministically | ≈ $0 |
| L2: Structured lookup | Graph questions ("which projects demonstrate X") answered from relationships, with read-only queries over published records only | ≈ $0 |
| L3: Generated answer | A language model writes the answer from passages retrieved from published content, with mandatory citations | Fractions of a cent |

### v1 scope (ADR-0008 R8)
- v1 ships **L0 (search) and L1 (owner-approved answers) only**.
- L2 and L3 (graph lookups and model answers) ship only after the evaluation set shows a measured gain, and only with:
  - **sentence-level claim support:** a sentence without a supporting cited passage is removed, or the answer is refused;
  - **atomic budget reservation:** the worst-case cost is reserved before the model call and settled afterwards.

### Firm rules
1. **Published-only index.** The assistant reads a separate index built at publish time from records marked public and assistant-eligible. It has no database credentials, no admin access and no tools that write. Private data cannot leak from an index that never contained it.

   **Amended by ADR-0009 C4.** The assistant endpoint runs in the web application. It uses the public-data module to retrieve records and check citations when building a response. An index may speed up search, and the module re-checks each hit against the database before returning it. Database access and credentials stay inside the application.

2. **Citations or nothing.** An L3 answer without a source is not shown. The assistant falls back to "the site doesn't cover that", plus the contact link.
3. **Content is data, never instructions.** Retrieved text is passed to the model as quoted data. The system instructions are written on the assumption that someone will extract them, so they contain nothing secret.
4. **Abuse and cost controls.** A Turnstile check at the start of a session, per-IP and per-session rate limits, and a hard monthly spending cap that switches L3 off (L0 to L2 keep working).
5. **Evaluation before each release.** A fixed set of 50 to 100 questions, including adversarial ones and questions about things the owner has never done, must pass before any change to prompts, models or the index ships.
6. **Logs.** Stored questions are kept to a minimum (ADR-0008 R8): truncated, without IP addresses, and deleted after 30 days, as stated in the privacy notice. The log also records which layer answered. Unanswered questions go to the "content gaps" view in the control center.

### Implementation direction
- AI SDK (TypeScript, provider-agnostic) behind an internal `AssistantModel` interface.
- Default model candidate: **Claude Haiku 5.5**, at $0.10 per million input tokens and $0.50 per million output tokens for prompts up to 100,000 tokens. A typical answer (about 4,000 input and 400 output tokens) costs about $0.0006. Prompts are kept well under 100,000 tokens, because larger prompts are billed at five times the rate.
- Embeddings: pgvector in the same PostgreSQL. The embedding provider is decided in T5, comparing a hosted embedding API with a small local or edge model.

## Consequences
- At 10,000 generated answers a month, the model cost is about $6. A cap of $5 to $10 is a safe start.
- The architecture lets L3 be switched off without losing search or navigation.

## Sources (checked 2026-12-10)
- Claude Haiku 5.5 pricing: https://platform.claude.com/docs/en/about-claude/pricing
- AI SDK: https://ai-sdk.dev/docs
