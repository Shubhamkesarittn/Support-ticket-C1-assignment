# Requirement Analysis

## Selected Project Option

Support Ticket Management System — **Core** (Stretch deferred).

## My Understanding

Internal support staff need a small app to open tickets, track progress through a fixed status lifecycle, comment, and find tickets by keyword or status. Users exist in the database for assignment and authorship, but there is no user-management UI or login for Core. The judgment-heavy piece is the status state machine: only specific transitions are legal, enforced on the server, and shown clearly when rejected in the UI.

## Functional Requirements

- Create a ticket (title, description, priority, optional assignee; status starts Open).
- List tickets with keyword search and status filter.
- View ticket detail including comments.
- Update title, description, priority, assignee.
- Transition status only via allowed edges:
  - Open → In Progress | Cancelled
  - In Progress → Resolved | Cancelled
  - Resolved → Closed
- Add comments to a ticket.
- Persist all data across process restarts.
- Seed users (no CRUD UI).
- Backend validation rejects invalid/missing fields.
- UI surfaces meaningful errors.

## Non-Functional Requirements

- Local setup without Docker (SQLite).
- Clear README and database setup notes.
- No secrets in the repository.
- Integration tests covering state-machine rules.
- TypeScript across frontend and backend.

## Assumptions

- “Acting as” user is selected in the UI from seeded users (no authentication).
- Priority values: Low, Medium, High, Critical.
- Status API uses `InProgress` (no space) while UI may label “In Progress”.
- Search matches title and description (case sensitivity follows SQLite `contains`).
- Updating fields does not change status; status has a dedicated endpoint.

## Clarifications (questions for a product owner)

- Should Closed/Cancelled tickets still accept new comments? (Core: yes — comments remain allowed.)
- Is reopening a ticket ever allowed? (Core: no.)
- Should assignee be required on create? (Core: optional.)

## Edge Cases

- Invalid status transition attempts.
- Transition to the same status.
- Unknown user ids on create/update/comment.
- Empty title/description/message.
- Search with no matches.
- Ticket not found (404).
- Terminal statuses with no next actions in the UI.
