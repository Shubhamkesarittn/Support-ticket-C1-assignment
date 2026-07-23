# Code Review Notes

## AI-Assisted Review Summary

Asked Cursor to review Core implementation against acceptance criteria, focusing on:

- State machine enforcement (API + UI)
- Validation / error shape consistency
- Secrets handling
- Test coverage of transitions
- Scope creep into Stretch

## My Review Observations

- State transitions are centralized in `statusMachine.ts` and used by the status route — good single source of truth.
- PATCH intentionally cannot change `status` — reduces accidental bypasses.
- UI mirrors allowed transitions for UX; backend remains authoritative.
- SQLite + Prisma meet persistence and migration/seed requirements without Docker.
- Seed uses stable ids for easier manual demos/tests.
- Frontend error banners surface API `error` strings for invalid transitions.

## Changes Made After Review

- Documented backend `.env` requirement clearly in README after migrate failure.
- Root scripts switched to workspace package names.
- Added mirrored SQL under `database/schema-or-migrations/` for submission visibility.

## Suggestions Rejected (and why)

| Suggestion | Why rejected |
|------------|----------------|
| Add JWT auth for “Acting as” | Stretch; Core explicitly allows seeded users without auth |
| Move status onto PATCH body | Would blur field updates vs lifecycle transitions; separate endpoint is clearer for tests/docs |
| Add React Testing Library suite | Stretch; mandatory tier is integration tests for the state machine |
| Switch to PostgreSQL | Unnecessary for Core local demo; SQLite keeps setup minimal |
