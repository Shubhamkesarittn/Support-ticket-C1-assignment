# Acceptance Criteria

## Core

- [x] A user can create a ticket via the UI.
- [x] A user can view all tickets from the database.
- [x] A user can open a ticket detail view.
- [x] A user can update ticket fields and reassign.
- [x] A user can add comments.
- [x] Status changes only through valid transitions; invalid ones are rejected.
- [x] Keyword search and status filter work.
- [x] Data remains available after restart (SQLite file).
- [x] Backend validation prevents invalid records.
- [x] No secrets committed to the repo.
- [x] State-machine integration tests pass.

## Stretch (implemented)

- [x] JWT login / logout and protected API routes.
- [x] Protected React routes (redirect to `/login`).
- [x] Creator/comment author derived from JWT (not client-supplied ids).
- [x] Filter by priority and assignee (including unassigned).
- [x] Sorting by updatedAt, createdAt, priority, status, title.

## Validation

- [x] Required fields enforced on create ticket and create comment.
- [x] Priority constrained to allowed enum values.
- [x] Status transitions validated against the shared state machine.
- [x] Unknown `assignedToId` rejected; creator from auth token.

## Error Handling

- [x] API returns `{ error, details? }` with appropriate HTTP status.
- [x] Frontend shows banners for load/save/status/comment/login failures.
- [x] Detail page only offers valid next statuses.
- [x] 401 clears session and returns user to login.

## Testing

- [x] Integration tests for all valid transitions.
- [x] Integration tests for representative invalid transitions.
- [x] Auth + filter/sort integration coverage.
- [x] Results recorded in `test-results.md`.

## Documentation

- [x] README setup instructions (including demo credentials).
- [x] Database setup notes, schema pointer, seed description.
- [x] Lifecycle artifacts and Cursor tool-specific folder present.
- [x] Prompt history under `ai-prompts/`.
