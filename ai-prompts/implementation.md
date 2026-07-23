# AI Prompts — Implementation

## Prompt 1 — Scaffold monorepo and Core modules

**Prompt (summary):** Create workspaces, Prisma schema, Express app with routes/validation/state machine, and React pages wired to the API.

**AI response (summary):** Generated `package.json` workspaces, backend modules (`statusMachine`, `validation`, `routes`, `app`), frontend pages, styles, seed script.

**Accepted:** Overall structure and Core feature set.

**Changed:** Ensured `createApp()` export for Supertest; gitignore for `*.db` and `.env`.

**Rejected:** Adding authentication middleware in the first Core pass.

**Why:** Stretch deferred until Core was green.

---

## Prompt 2 — Seed realistic demo data

**Prompt (summary):** Seed multiple users and tickets in each status plus comments.

**AI response (summary):** Alice/Bob/Cara users; five tickets covering Open, InProgress, Resolved, Closed, Cancelled; three comments.

**Accepted:** Stable string ids for demos.

**Changed:** Later added bcrypt `passwordHash` for all seeded users.

**Rejected:** Generating dozens of tickets (unnecessary for Core).

---

## Prompt 3 — JWT auth + filters (Stretch)

**Prompt (summary):** Implement JWT login/logout with protected routes and priority/assignee filters plus sorting, with no gaps (token identity for create/comment; remove Acting-as).

**AI response (summary):** Added `passwordHash`, bcrypt seed, JWT middleware, auth endpoints, Bearer client, Login page, list filters/sort, and extended integration tests.

**Accepted:** Bearer localStorage JWT; creator from `req.user`; `unassigned` assignee filter.

**Changed:** Fixed ProtectedRoute import path; stopped backend locking DB before migrate.

**Rejected:** Refresh tokens / cookie sessions / full RBAC user CRUD (out of this Stretch slice).
