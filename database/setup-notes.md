# Database setup notes

## Choice

- **Engine:** SQLite via Prisma
- **File location:** `database/dev.db` (created by migrate/seed; gitignored)
- **Schema source of truth:** `src/backend/prisma/schema.prisma`
- **Migrations:** `src/backend/prisma/migrations/` (mirrored documentation under `database/schema-or-migrations/`)

## Prerequisites

- Node.js 18+
- npm 9+

## First-time setup (from repo root)

```powershell
copy .env.example .env
copy .env.example src\backend\.env
npm install
npm run db:migrate
npm run db:seed
```

On Unix/macOS:

```bash
cp .env.example .env
cp .env.example src/backend/.env
npm install
npm run db:migrate
npm run db:seed
```

## What each command does

| Command | Effect |
|---------|--------|
| `npm run db:migrate` | Applies Prisma migrations and generates the client |
| `npm run db:seed` | Loads sample users, tickets, and comments |
| `npm run db:setup` | migrate + seed |

## Resetting local data

Delete `database/dev.db` (and `-journal` if present), then run `npm run db:setup` again.

## Seed summary

See `database/seed-data/sample-data.md` for the sample records inserted by `src/backend/prisma/seed.ts`.

Demo login password for all seeded users: `Password123!`

Required env (in `src/backend/.env`): `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`.
