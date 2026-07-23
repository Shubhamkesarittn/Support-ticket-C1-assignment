# Cursor Rules / Instructions

Use these as standing instructions when working in this repository.

## Scope

- Implement **Core** only unless Stretch is explicitly requested.
- Do not add authentication, Docker, or new dependencies without justification.

## Domain rules

- Status transitions must go through `assertValidTransition` / `ALLOWED_TRANSITIONS` in `src/backend/src/statusMachine.ts`.
- Do not update `status` via the PATCH fields endpoint.
- Keep frontend `ALLOWED_TRANSITIONS` aligned with the backend map.
- Require JWT on ticket/user routes; never trust client `createdById`.
- Do not return `passwordHash` from any API.

## Engineering

- Follow existing TypeScript / Express / React patterns in `src/`.
- Validate all write endpoints with Zod.
- Prefer clear API error messages the UI can display verbatim.
- Never commit `.env`, credentials, or database binaries.

## Artifacts

- When fixing bugs, append an entry to `debugging-notes.md`.
- When reviewing, update `code-review-notes.md` / `review-fixes.md`.
- Capture significant prompts under `ai-prompts/`.

## Tests

- State-machine behavior changes require updating `tests/integration/ticket-status.test.ts`.
- Run `npm test` from repo root (or backend workspace) before considering status work done.
