# PR Description

## Summary

Implements the **Core** Support Ticket Management System: React UI, Express API, Prisma/SQLite persistence, enforced status state machine, keyword/status filtering, seed data, integration tests, and full AI-lifecycle assessment artifacts.

## Features Implemented

- Create / list / view / update tickets
- Comments on tickets
- Status transitions with backend rejection of invalid moves
- Keyword search and status filter
- Seeded users with UI “Acting as” picker (no auth)
- Meaningful UI error banners

## Technical Changes

- npm workspaces: `@support-ticket/backend`, `@support-ticket/frontend`
- Zod validation on write endpoints
- Shared `statusMachine.ts` transition map
- Vite proxy to API on port 3001

## Database Changes

- Initial Prisma migration creating User, Ticket, Comment
- Seed: 3 users, 5 tickets across statuses, sample comments
- SQLite file at `database/dev.db` (gitignored)

## Testing Done

- `npm test` — 4/4 integration tests passed (valid transitions, invalid transitions, same-status, missing title)
- Frontend production build succeeded
- Manual checklist: create, filter, transition, comment, persist after restart

## AI Usage Summary

Cursor used across planning, design docs, implementation, tests, debugging (Prisma env / workspace scripts), and review. Details in `tool-workflow.md`, `ai-prompts/`, and `final-ai-usage-summary.md`.

## Screenshots / Demo Notes

1. Start API + UI per README.
2. Open list — seeded tickets visible.
3. Filter status = Open; search “password”.
4. Open a ticket; move Open → In Progress; confirm Cancelled is also offered.
5. Attempt is unnecessary in UI (invalid buttons hidden); API tests prove rejections.
6. Add a comment as Alice/Bob/Cara via Acting as.

## Known Limitations

- No authentication (Core).
- No pagination / priority-assignee filters (Stretch).
- UI transition map duplicated for button enablement (backend remains source of truth).

## Future Improvements

- Stretch: auth, richer filters, unit tests, OpenAPI, Docker/CI.
- Extract shared types package for FE/BE enums.
- Optional reopen workflow if product requires it.
