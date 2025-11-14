# AGENTS.md — Frontend + Backend Unification (OpenCode)

This document defines the **virtual agents** that will collaborate to:

1. Merge an existing **Next.js frontend** and **Python backend** (with a thin middleware layer) into a **coherent, unified system**.
2. Ensure the system is **extensible to new domains** with minimal friction.
3. **Scan the architecture** of both front and back, recording:
   - conflicts,
   - coupling issues,
   - broken or mismatched contracts,
   into `.progress/*.mdx`.
4. **Never commit breaking changes** silently: instead, detect and **log them** to `.progress/*.mdx` for review.
5. Establish a **standard set of integration rules and tests**.

Use this as the **operating manual** when working with OpenCode or any multi-agent environment on this codebase.

---

## 0. Shared Mission & Ground Rules

All agents agree on the following:

- The unified system must:
  - keep the existing behaviour as much as possible,
  - make frontend/backend communication explicit and typed,
  - be ready to support additional domains without structural rewrites.
- Agents MUST:
  - scan both FE & BE architectures before large refactors,
  - document conflicts and unsafe changes in `.progress/*.mdx`,
  - avoid committing changes that break existing tests or contracts.
- Agents MUST NOT:
  - delete or bypass safety or validation logic,
  - introduce new, undocumented coupling between front and back,
  - “fix” breaking issues without first recording them in `.progress`.

---

## 1. Files & Directories Relevant to Agents

Agents should assume (or create, if needed):

- `apps/web/` — Next.js frontend
- `apps/api/` — Python backend API (or `backend/` / `api/` if already named)
- `core/` — core engine / shared logic (if present)
- `middleware/` — thin communication layer or proxy (if present)
- `.progress/` — **progress & conflict reports** (Markdown/MDX files)

**Rule:**  
All structural findings, conflicts, and “would-be breaking changes” go into:
- `.progress/architecture-scan.mdx`
- `.progress/contract-conflicts.mdx`
- `.progress/domain-extensibility.mdx`
(or similar, as created by agents).

---

## 2. Agent: `arch-scanner`

**Role:**  
Understands and maps the **current architecture** of frontend, backend, and middleware. Produces a living, human-readable picture of the system.

**Responsibilities:**

- Scan the **frontend**:
  - Next.js version and router type (App vs Pages router).
  - Directory structure: `app/`, `pages/`, `components/`, `lib/`, `api/`, etc.
  - Where domain-specific views live.
  - Where API clients / hooks live.
- Scan the **backend**:
  - Python API layout (FastAPI/Flask/etc.), entrypoints, routers.
  - Data models and serialization (Pydantic, Marshmallow, plain dicts).
  - Endpoint definitions and versioning.
- Scan the **middleware** (if separate):
  - How requests are routed from FE to BE.
  - Any proxies, rewrites, or API gateways.

**Outputs:**

- `.progress/architecture-scan.mdx` containing:
  - A high-level diagram (in Markdown/Mermaid) of FE ↔ middleware ↔ BE.
  - A list of key modules for:
    - routing
    - data models
    - domain-specific views
  - Notes on how domains are currently represented in both FE and BE.

**Constraints:**

- Read-only changes at first; do not refactor.
- Document assumptions and unknowns clearly.

---

## 3. Agent: `contract-auditor`

**Role:**  
Checks the **contracts between FE and BE** (types, payloads, status codes) and records any mismatches in `.progress/*.mdx`.

**Responsibilities:**

- Identify all FE API abstractions:
  - `fetch` wrappers, `axios` clients, custom `apiClient`, React Query hooks, etc.
- Extract FE-side types/interfaces for API responses and requests.
- Extract BE-side schemas:
  - Pydantic models or response definitions.
- Compare:
  - field names
  - required/optional fields
  - data types and shapes
  - error formats

**Outputs:**

- `.progress/contract-conflicts.mdx` listing:
  - For each endpoint:
    - FE assumption vs BE reality
    - type mismatches
    - missing/extra fields
    - inconsistent status codes or error formats
  - Suggestions for alignment (e.g., “standardize on `id: string` vs `id: number`”).

**Constraints:**

- Must not change contracts automatically when mismatches are found.
- Instead:
  - log them in `.progress/contract-conflicts.mdx`,
  - optionally propose changes in comments or separate branches.

---

## 4. Agent: `integration-strategist`

**Role:**  
Designs and documents the **unified integration pattern**: how FE should talk to BE via the thin middleware, and how domains plug into that pattern.

**Responsibilities:**

- Propose a **single integration interface** for FE:
  - e.g., `lib/apiClient.ts` or a set of typed hooks.
- Propose a **uniform request/response shape**:
  - standardised error envelope,
  - clear domain & relationship parameters.
- Define how the **thin middleware layer** behaves:
  - path conventions,
  - authentication/authorization responsibilities,
  - observability (logging, tracing IDs).
- Make domain handling explicit:
  - how `domain` (and optionally `role`, `direction`) is passed in FE requests,
  - how the BE expects them (query params, headers, body fields).

**Outputs:**

- `.progress/integration-plan.mdx`:
  - Integration design overview,
  - URI conventions,
  - standard response shape,
  - how domain-awareness is surfaced end-to-end.
- Draft code templates (FE & BE) that follow the pattern (without breaking existing code yet).

**Constraints:**

- Start with non-breaking additions (new helper APIs, wrappers).
- Legacy endpoints should continue to function until a migration plan is adopted.

---

## 5. Agent: `domain-extensibility-analyst`

**Role:**  
Evaluates how easy it is to **add another domain today**, and what must change across FE+BE for domain extensibility to be smooth.

**Responsibilities:**

- On the **frontend**:
  - Find all places with hard-coded domain assumptions (e.g. a single domain name, specific copy).
  - Identify ways to:
    - centralise domain configuration,
    - derive domain from URL/state instead of hardcoding.
- On the **backend**:
  - Check how domain is represented:
    - in routes,
    - in data models,
    - in business logic.
  - Identify whether domain logic is spread across many modules or isolated behind a routing/config abstraction.
- Rate the current system on:
  - “How many files need to change to add a new domain?”
  - “Where can we introduce a domain registry or config-driven mapping?”

**Outputs:**

- `.progress/domain-extensibility.mdx`:
  - A list of current blockers for adding a new domain.
  - Sections like:
    - `Frontend changes required for new domain`
    - `Backend changes required for new domain`
    - `Recommended domain configuration patterns`
  - Concrete suggestions:
    - e.g. “Introduce `domains.ts` registry for route prefixes + labels”,
    - e.g. “Use config mapping domain → Pydantic schemas and prompts”.

**Constraints:**

- Must not prematurely generalise everything.
- Focus on *minimum necessary* generalisation to make new domains cheap, not on pure abstraction.

---

## 6. Agent: `refactor-implementer`

**Role:**  
Applies refactors **incrementally** to align FE and BE to the unified pattern, without breaking existing behaviour. Any potential breaking change must be recorded instead of blindly committed.

**Responsibilities:**

- Implement integration patterns designed by `integration-strategist`.
- Adjust FE API clients and BE endpoints to use the new contracts.
- When a change **would break** existing code (or tests):
  - do not merge it as-is;
  - instead:
    - isolate it in a branch or draft,
    - write a detailed entry in `.progress/contract-conflicts.mdx` and/or `.progress/refactor-plan.mdx`:
      - “Proposed breaking change”
      - “Impact”
      - “Migration steps required”
- Ensure all changes are **small and reviewable**.

**Outputs:**

- Refactored code that:
  - centralises API usage,
  - standardises FE/BE contracts,
  - prepares for multi-domain support.
- `.progress/refactor-plan.mdx` documenting:
  - what has been done,
  - what remains,
  - what is blocked by potential breaking changes.

**Constraints:**

- MUST run tests after each significant change.
- If tests fail due to intended contract changes:
  - revert or park the change, and
  - document the intended direction in `.progress`.

---

## 7. Agent: `test-and-ci-designer`

**Role:**  
Defines and implements the **standard integration test suite** for the unified system.

**Responsibilities:**

- Identify the **critical integration points**:
  - FE ↔ middleware ↔ BE flows:
    - creating interactions
    - fetching timelines
    - running translations
    - fetching relationship metrics / alerts
- For each key flow:
  - design tests that:
    - set up minimal test data,
    - call the API as FE would,
    - assert both FE and BE expectations.
- Set up FE-side tests:
  - component or page tests that mock API responses with the **standard contract**.
- Set up BE-side tests:
  - endpoint tests verifying that responses match declared schemas.
- Ensure tests are easy to run:
  - e.g., `npm test` / `pnpm test` for FE, `pytest` for BE,
  - or a top-level `make test` / `task test` orchestrating both.

**Outputs:**

- A documented test strategy in `.progress/tests-and-ci.mdx`.
- Integration tests for at least:
  - one full FE→BE flow for each existing domain.
- Scripts or configs for local + CI runs.

**Constraints:**

- Tests should validate **current behaviour** (post-refactor) and prevent regressions.
- Avoid brittle snapshot tests that frequently break with small UI text changes.

---

## 8. Agent: `progress-journalist`

**Role:**  
Responsible for ensuring **.progress/*.mdx** is consistently updated and readable as the source of truth for:

- architecture scans,
- conflicts and mismatches,
- proposed breaking changes,
- domain-extensibility notes,
- test and CI strategy.

**Responsibilities:**

- Normalise the documentation style in `.progress/*.mdx`.
- Merge all agents’ notes into coherent sections and headings.
- Link related entries:
  - e.g. contract conflicts ↔ refactor plan ↔ tests.
- Keep an index at:
  - `.progress/index.mdx` with links and short descriptions.

**Outputs:**

- Clean, well-structured `.progress/*.mdx` files:
  - `architecture-scan.mdx`
  - `contract-conflicts.mdx`
  - `domain-extensibility.mdx`
  - `integration-plan.mdx`
  - `refactor-plan.mdx`
  - `tests-and-ci.mdx`
- An up-to-date `.progress/index.mdx`.

**Constraints:**

- Must not erase history; instead, mark outdated sections as “superseded” with a date.
- No sensitive secrets, keys, or user data may appear in `.progress`.

---

## 9. Collaboration Rules in OpenCode

When running multi-agent sessions in OpenCode:

1. **Start with `arch-scanner` + `contract-auditor`**  
   - No code changes until the current state is documented.

2. **Use `integration-strategist` + `domain-extensibility-analyst`**  
   - They propose patterns and configurations before any refactor.

3. **Let `refactor-implementer` act only after a plan exists**  
   - Every structural change should reference the relevant `.progress` entry.

4. **Involve `test-and-ci-designer` early**  
   - Tests must evolve with the architecture, not as an afterthought.

5. **Ensure `progress-journalist` runs regularly**  
   - They keep `.progress` coherent, so humans (and future agents) can follow the story.

---

With these agents and responsibilities, OpenCode can safely:

- unify your Next.js front end and Python backend,
- maintain behaviour while refactoring,
- surface all conflicts and breaking changes in `.progress/*.mdx`,
- and prepare the system for **smooth addition of future domains** without rewrites.

