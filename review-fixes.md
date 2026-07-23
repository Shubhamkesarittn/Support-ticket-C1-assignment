# Review Fixes

## Fix 1 — Prisma env location

- **Finding:** Migrate failed without package-local `.env`.
- **Change:** Added `src/backend/.env` (gitignored); documented copy from `.env.example` in README.
- **Files:** `src/backend/.env`, `README.md`, `database/setup-notes.md`, `debugging-notes.md`.

## Fix 2 — Workspace script names

- **Finding:** Folder-path `--workspace` was unreliable in one run.
- **Change:** Root scripts use `@support-ticket/backend` and `@support-ticket/frontend`.
- **Files:** `package.json`.

## Fix 3 — Database artifact visibility

- **Finding:** Assignment expects schema/migration material under `database/`.
- **Change:** Mirrored init SQL + README pointer to Prisma migrations.
- **Files:** `database/schema-or-migrations/*`.

## Fix 4 — Prompt / lifecycle completeness

- **Finding:** Submission requires prompt history and close-out docs, not only code.
- **Change:** Filled `ai-prompts/*`, reflection, PR description, final AI usage summary, Cursor workflow folder.
- **Files:** various markdown artifacts at repo root and `tool-specific/cursor-workflow/`.
