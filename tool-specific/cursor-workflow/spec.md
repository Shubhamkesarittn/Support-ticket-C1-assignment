# Spec — Support Ticket (Core + Auth/Filters Stretch)

## Entities

- User: id, name, email, role, passwordHash (seeded; hash never exposed)
- Ticket: id, title, description, priority, status, assignedTo, createdBy, createdAt, updatedAt
- Comment: id, ticketId, message, createdBy, createdAt

## Features

1. JWT login / logout / me
2. Protected API + UI routes
3. Create ticket (status Open; creator from JWT)
4. List tickets with q, status, priority, assignee, sort
5. Ticket detail
6. Update title, description, priority, assignee
7. Status transitions via state machine
8. Comments (author from JWT)
9. Persistence + seed data
10. Backend validation + UI errors
11. Integration tests (state machine, auth, filters)

## State machine

```
Open -> InProgress | Cancelled
InProgress -> Resolved | Cancelled
Resolved -> Closed
Closed -> (none)
Cancelled -> (none)
```

## API

Documented in `/api-contract.md`.

## UI

Documented in `/ui-flow.md`.
