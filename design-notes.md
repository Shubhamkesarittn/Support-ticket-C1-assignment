# Design Notes

## Architecture Overview (frontend, backend, database)

```text
Browser (React/Vite :5173)
    │  HTTP /api + Bearer JWT (Vite proxy → :3001)
    ▼
Express API (TypeScript)
    │  Prisma Client
    ▼
SQLite file database/dev.db
```

- **Frontend:** Login + protected React Router pages for list, create, detail.
- **Backend:** REST JSON API; JWT auth; Zod validation; dedicated status transition endpoint.
- **Database:** Prisma schema + migrations; seed script for demo users (with password hashes), tickets, comments.

## Frontend Design

- Public `/login`; protected app routes redirect when unauthenticated.
- Top bar: navigation + signed-in user + Log out.
- List: keyword, status, priority, assignee filters + sort field/order.
- Detail: editable fields, status actions limited to allowed next states, comments.
- Errors: red banner from API `error` string; 401 clears session.

## Backend Design

- `createApp()` factory for production and tests.
- Routes under `/api`.
- `statusMachine.ts` is the single source of truth for transitions.
- `requireAuth` attaches `req.user` from JWT.
- Errors normalized via `HttpError` + Zod → 400/401.

## Authentication

- JWT Bearer tokens issued by `POST /api/auth/login`.
- `requireAuth` on ticket/user routes and `/auth/me` / `/auth/logout`.
- Passwords stored as bcrypt hashes (`User.passwordHash`).
- Ticket/comment authorship taken from JWT, not the request body.

## Database Design

- Users, Tickets, Comments with foreign keys.
- Status/priority stored as strings (SQLite).
- Soft constraints (enum values) enforced in application validation.

## Validation Strategy

- Zod schemas for login, create/update/status/comment bodies, and list query params.
- Existence checks for assignee foreign keys.
- Transition checks via `assertValidTransition`.

## Error Handling Strategy

| Situation | Status | Client behavior |
|-----------|--------|-----------------|
| Validation | 400 | Show message / details |
| Invalid transition | 400 | Status banner on detail |
| Unauthorized | 401 | Clear token → `/login` |
| Not found | 404 | Error panel + back link |
| Unexpected | 500 | Generic message; log server-side |

## Testing Strategy Link

See [test-strategy.md](test-strategy.md).
