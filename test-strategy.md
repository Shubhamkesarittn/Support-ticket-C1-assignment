# Test Strategy

## Test Scope

Core focuses on proving the **status state machine** and basic create validation via **API integration tests**.

## Unit Tests

Deferred (Stretch). State-machine helpers are covered indirectly through integration tests.

## Component Tests

Deferred (Stretch). UI validated manually against acceptance criteria.

## API / Integration Tests

File: `tests/integration/ticket-status.test.ts`

- Every allowed transition returns 200 and updates status.
- Representative illegal transitions return 400 with clear error text.
- Same-status transition rejected.
- Create ticket without title returns 400 validation error.

Runner: Vitest + Supertest against `createApp()`, Prisma + SQLite.

## Edge Case Tests

Covered partially: terminal statuses, same-status, missing title.  
Not exhaustively covering concurrent updates (out of Core scope).

## Tests Not Covered (and why)

| Area | Why deferred |
|------|----------------|
| React component tests | Stretch; manual UI check sufficient for Core |
| Auth tests | Auth not in Core |
| Pagination/filter combinations | Stretch filters |
| Full CRUD user API | Users seeded only |
