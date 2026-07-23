# Support Ticket Management System

Full-stack support tickets with an enforced status state machine, JWT auth, list filters/sorting, SQLite persistence, and lifecycle documentation.

## Stack

- **Frontend:** React 18 + Vite + TypeScript
- **Backend:** Express + TypeScript + Zod + JWT (Bearer)
- **Database:** Prisma + SQLite (`database/dev.db`)
- **Tests:** Vitest + Supertest

## Prerequisites

- Node.js 18+
- npm 9+

## Setup

```powershell
# From repo root
copy .env.example .env
copy .env.example src\backend\.env
npm install
npm run db:setup
```

On macOS/Linux:

```bash
cp .env.example .env
cp .env.example src/backend/.env
npm install
npm run db:setup
```

> Prisma and the API read `DATABASE_URL` / `JWT_SECRET` from `src/backend/.env`. Keep that file in sync with `.env.example`.

## Run locally

Terminal 1 — API (http://localhost:3001):

```powershell
npm run dev:backend
```

Terminal 2 — UI (http://localhost:5173):

```powershell
npm run dev:frontend
```

Open http://localhost:5173 → **Sign in**.

### Demo accounts

| Email | Password | Role |
|-------|----------|------|
| alice@example.com | Password123! | Agent |
| bob@example.com | Password123! | Agent |
| cara@example.com | Password123! | Admin |

## Tests

```powershell
npm test
```

## Seeded data

See [database/seed-data/sample-data.md](database/seed-data/sample-data.md) and [database/setup-notes.md](database/setup-notes.md).

## Auth flow

1. `POST /api/auth/login` → JWT  
2. UI stores token and sends `Authorization: Bearer …`  
3. Ticket/user routes require a valid token  
4. Create ticket / comment authorship comes from the JWT (not the request body)  
5. Log out clears the token and returns to `/login`

## Filters and sorting

Ticket list supports `q`, `status`, `priority`, `assignedToId` (including `unassigned`), `sortBy`, and `sortOrder`.

## Status state machine

| From | Allowed next |
|------|----------------|
| Open | In Progress, Cancelled |
| In Progress | Resolved, Cancelled |
| Resolved | Closed |
| Closed / Cancelled | (none) |

Invalid transitions return HTTP 400 and are shown in the UI.

## Repository map

| Path | Purpose |
|------|---------|
| `src/backend` | Express API + Prisma |
| `src/frontend` | React UI |
| `tests/integration` | Auth, filters, state-machine API tests |
| `database/` | Setup notes, mirrored SQL, seed docs |
| `ai-prompts/` | Prompt history by activity |
| `tool-specific/cursor-workflow/` | Cursor persistent context |
| `tool-workflow.md` | Part A AI workflow write-up |

## Environment

`.env.example` documents non-secret local settings only:

```
DATABASE_URL="file:../../../database/dev.db"
PORT=3001
JWT_SECRET="dev-only-change-me-support-ticket"
JWT_EXPIRES_IN="8h"
```

Do not commit real secrets. `.env` files and `*.db` are gitignored.

## Assessment artifacts

Planning, design, testing, review, reflection, and PR description live at the repo root (see assignment structure).
