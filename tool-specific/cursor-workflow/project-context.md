# Cursor Workflow — Project Context

## Product

Support Ticket Management System (Core). Internal users create, update, comment on, search, and progress tickets through an enforced status lifecycle.

## Stack

- Frontend: React 18 + Vite + TypeScript + React Router
- Backend: Express + TypeScript + Zod
- Database: Prisma + SQLite (`database/dev.db`)
- Tests: Vitest + Supertest

## Non-goals (deferred Stretch)

- Full user CRUD / role admin UI
- Pagination
- Docker / CI / Swagger
- Refresh tokens / cookie sessions

## Key invariant

Status transitions must match `src/backend/src/statusMachine.ts`. Invalid transitions → HTTP 400. UI only offers allowed next statuses and displays API errors clearly.

## Working agreements

- Prefer smallest change that meets Core acceptance criteria.
- No secrets in the repo; use `.env.example`.
- Keep lifecycle markdown artifacts updated when behavior changes.
