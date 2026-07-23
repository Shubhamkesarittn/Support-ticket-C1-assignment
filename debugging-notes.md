# Debugging Notes

## Issue 1 — Prisma could not read DATABASE_URL

### Problem

`npx prisma migrate dev` failed with `Environment variable not found: DATABASE_URL` even though a root `.env` existed.

### How I Investigated

- Confirmed root `.env` contained `DATABASE_URL`.
- Checked Prisma docs/behavior: CLI loads `.env` from the project directory next to the schema / cwd (`src/backend`), not necessarily the monorepo root.

### How AI Helped

- Confirmed typical Prisma + monorepo pattern of placing `.env` beside the Prisma schema package.
- Suggested keeping root `.env.example` as documentation and mirroring values into `src/backend/.env`.

### What I Validated

- After adding `src/backend/.env`, migrate created `database/dev.db` and applied `20260723134304_init`.
- Seed and API tests connected successfully.

### Final Fix

- Added `src/backend/.env` (gitignored) with the same non-secret `DATABASE_URL` / `PORT`.
- Documented the dual-copy step in `README.md` and `database/setup-notes.md`.

---

## Issue 2 — npm workspace script target

### Problem

`npm run build --workspace=src/frontend` reported “No workspaces found” in one shell session.

### How I Investigated

- Ran `npm ls --depth=0` and confirmed both `@support-ticket/backend` and `@support-ticket/frontend` were linked.
- Retried using package name instead of folder path.

### How AI Helped

- Suggested preferring `--workspace=@support-ticket/frontend` for reliability across npm versions.

### What I Validated

- `npm run build --workspace=@support-ticket/frontend` completed; Vite production build succeeded.

### Final Fix

- Updated root `package.json` scripts to use package names (`@support-ticket/*`).
