# Implementation Plan

## Overview

Deliver Core Support Ticket Management as a TypeScript monorepo: Express + Prisma/SQLite API, React/Vite UI, mandatory state-machine integration tests, and the full AI-lifecycle documentation tree.

## Task Breakdown

1. Scaffold workspaces, gitignore, env example, folder tree.
2. Write planning/design docs and Cursor workflow specs.
3. Define Prisma schema, migration, seed data.
4. Implement status state machine module + Zod validation + Express routes.
5. Add Vitest/Supertest integration tests for transitions.
6. Build React list/create/detail flows with search, filter, errors.
7. Complete README, test results, review/reflection/prompt artifacts.

## Milestones

| Milestone | Outcome |
|-----------|---------|
| M1 Scaffold | Runnable package layout |
| M2 Data | Migrated DB + seed |
| M3 API | All Core endpoints + validation |
| M4 Tests | State-machine suite green |
| M5 UI | Core acceptance criteria via browser |
| M6 Docs | Submission artifacts complete |

## AI Usage Plan

- Plan mode for architecture and task order.
- Spec-driven generation of API and UI from markdown contracts.
- Tests generated from the transition table, then run locally.
- Review pass against acceptance criteria; document fixes.

## Risks

| Risk | Impact |
|------|--------|
| State machine drift between UI and API | Invalid UX or false confidence |
| SQLite path issues on Windows | Migrate/seed failures |
| Thin prompt history | Weak assessment evidence |

## Mitigation

- Single shared transition map imported by API (UI mirrors labels for UX).
- Document `DATABASE_URL` relative to Prisma schema; keep DB under `database/`.
- Capture real prompts in `ai-prompts/` during the build.
