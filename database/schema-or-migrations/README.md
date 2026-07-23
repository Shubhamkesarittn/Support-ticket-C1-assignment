# Schema and migrations

Canonical Prisma schema and migrations live with the backend:

- Schema: [`src/backend/prisma/schema.prisma`](../../src/backend/prisma/schema.prisma)
- Migrations: [`src/backend/prisma/migrations/`](../../src/backend/prisma/migrations/)
- Seed: [`src/backend/prisma/seed.ts`](../../src/backend/prisma/seed.ts)

## Models (summary)

- **User** — id, name, email, role, passwordHash
- **Ticket** — id, title, description, priority, status, assignedToId, createdById, createdAt, updatedAt
- **Comment** — id, ticketId, message, createdById, createdAt

SQLite stores enum-like fields as strings (`Open`, `InProgress`, `Resolved`, `Closed`, `Cancelled` for status; `Low`/`Medium`/`High`/`Critical` for priority).

Passwords are bcrypt hashes only; API responses never include `passwordHash`.
