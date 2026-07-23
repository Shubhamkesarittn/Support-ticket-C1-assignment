# AI Tool Workflow

## Primary AI tool used

**Cursor** (Agent mode + Plan mode), with project rules and Markdown specs as persistent context.

## How you provide project context to the tool

- Assignment brief and Core acceptance criteria captured in repo docs (`requirements-analysis.md`, `acceptance-criteria.md`, `tool-specific/cursor-workflow/spec.md`).
- Stack and constraints fixed in `tool-specific/cursor-workflow/project-context.md` and `.cursor`-style instructions under `tool-specific/cursor-workflow/cursor-rules-or-instructions.md`.
- Point the agent at concrete files (`src/backend/src/statusMachine.ts`, API routes, Prisma schema) instead of re-pasting the whole codebase.
- Prefer `@`-style / path references over dumping secrets or entire `.env` contents.

## How you use AI for requirement analysis

- Ask the agent to restate Core vs Stretch and list ambiguities.
- Capture understanding in `requirements-analysis.md` in my own words.
- Separate product assumptions (seeded users, no auth) from technical assumptions (SQLite, REST).

## How you use AI for planning and design

- Use Plan mode to produce an implementation sequence before coding.
- Derive API contract, data model, and UI flow docs first; treat them as the source of truth for generation.
- Isolate the status state machine as a design decision (shared pure module used by API and tests).

## How you use AI for code generation

- Generate backend modules (validation, routes, state machine) from the API contract.
- Generate frontend pages from `ui-flow.md`, keeping error banners and only-valid transitions visible.
- Scaffold docs and tests alongside code, not as an afterthought.

## How you validate AI-generated code

- Run TypeScript build / Vitest integration suite.
- Manually exercise create → transition → invalid transition → search/filter in the UI.
- Diff AI output against the written state-machine rules; reject any “helpful” extra transitions.

## How you use AI for testing

- Ask for integration tests that encode every valid transition and representative invalid ones.
- Require assertions on HTTP status and error message shape.
- Record results in `test-results.md`.

## How you use AI for debugging

- Paste the failing test output or API response (not secrets).
- Ask for root-cause hypotheses constrained to this repo’s modules.
- Verify the fix with the same failing test before accepting.

## How you use AI for code review

- Request a review against Core acceptance criteria and security defaults (no secrets, validation on writes).
- Keep rejected suggestions documented in `code-review-notes.md` when they conflict with Core scope.

## What information you avoid sharing unnecessarily with AI tools

- Real credentials, API keys, production connection strings, personal customer data.
- Full `.env` with anything beyond non-secret local `DATABASE_URL` / `PORT`.
- Proprietary unrelated company code outside this assessment repo.

## How you would reuse this workflow in a real project

1. Write a short project-context + spec before coding.
2. Lock domain rules (like state machines) in shared modules + tests first.
3. Generate API/UI from contracts; validate with automated tests and a short manual checklist.
4. Keep prompt history and review notes so decisions are auditable.
5. Grow Stretch features only after Core green.
