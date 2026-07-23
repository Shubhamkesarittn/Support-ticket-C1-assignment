# AI Prompts — Debugging

## Prompt 1 — Prisma P1012 missing DATABASE_URL

**Prompt (summary):** `prisma migrate dev` fails with Environment variable not found: DATABASE_URL despite root `.env`.

**AI response (summary):** Prisma loads env from the backend package cwd; add `src/backend/.env` or export the variable in the shell.

**Accepted:** Package-local `.env` + README copy instructions.

**Changed:** Kept root `.env.example` as the documented template.

**Rejected:** Hardcoding the DB path in `schema.prisma` (less portable / worse for assessment).

---

## Prompt 2 — Workspace flag failure

**Prompt (summary):** `npm run build --workspace=src/frontend` says no workspaces found.

**AI response (summary):** Use package name `@support-ticket/frontend`; verify `npm ls` links.

**Accepted:** Updated root scripts to package names.

**Changed:** None beyond script strings.

**Rejected:** Abandoning workspaces for completely separate installs (more friction for graders).
