# Reflection

## What I Built

A Core support-ticket app with React + Express + Prisma/SQLite: CRUD-ish ticket flows, comments, search/filter, and a strict status state machine backed by integration tests and a full set of assessment documents.

## How I Used AI (across the lifecycle)

- **Requirements / planning:** Restated Core vs Stretch; produced implementation plan and acceptance checklist.
- **Design:** API contract, data model, UI flow, Cursor workflow specs.
- **Implementation:** Scaffolded monorepo, state machine, routes, React pages.
- **Testing:** Generated transition matrix tests; ran and recorded results.
- **Debugging:** Diagnosed Prisma env path and npm workspace targeting.
- **Review:** Compared implementation to acceptance criteria; rejected Stretch creep.

## What AI Helped With Most

- Turning the assignment structure into a concrete file tree and task order.
- Keeping the state machine consistent between docs, API, and tests.
- Producing submission artifacts in the required shapes without losing Core focus.

## What AI Got Wrong

- Assuming a root-level `.env` alone would satisfy Prisma in a workspace package.
- Occasional Stretch suggestions (auth, Docker) that had to be declined for Core scope.

## How I Validated AI Output

- Ran migrate, seed, Vitest, and frontend build.
- Checked invalid transitions return 400 with clear messages.
- Verified no secrets in tracked files (`.env` / `*.db` gitignored).

## What I Would Improve Next

- Shared package for status/priority types to avoid FE/BE drift.
- Add a few failure-path UI tests once Stretch begins.
- Capture prompts continuously in-session rather than summarizing at the end.

## Reusable Workflow (prompts, rules, specs, templates)

- Keep `tool-specific/cursor-workflow/` as persistent project context.
- Lock domain rules in a pure module + integration tests first.
- Generate code from `api-contract.md` / `ui-flow.md`, then review against `acceptance-criteria.md`.
