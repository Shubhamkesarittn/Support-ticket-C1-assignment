# Data Model

## Entities

### User

| Field | Type | Notes |
|-------|------|-------|
| id | String (cuid) | PK |
| name | String | |
| email | String | Unique (login) |
| role | String | Agent \| Admin |
| passwordHash | String | bcrypt; never returned by API |

### Ticket

| Field | Type | Notes |
|-------|------|-------|
| id | String (cuid) | PK |
| title | String | Required |
| description | String | Required |
| priority | String | Low \| Medium \| High \| Critical |
| status | String | Default Open |
| assignedToId | String? | FK → User |
| createdById | String | FK → User (set from JWT) |
| createdAt | DateTime | Default now |
| updatedAt | DateTime | Auto-updated |

### Comment

| Field | Type | Notes |
|-------|------|-------|
| id | String (cuid) | PK |
| ticketId | String | FK → Ticket (cascade delete) |
| message | String | Required |
| createdById | String | FK → User (set from JWT) |
| createdAt | DateTime | Default now |

## Relationships

- User 1—* Ticket (createdBy)
- User 0—* Ticket (assignedTo)
- Ticket 1—* Comment
- User 1—* Comment (createdBy)

## Status state machine

See `src/backend/src/statusMachine.ts` and [api-contract.md](api-contract.md).

## Persistence

SQLite file at `database/dev.db` via Prisma (`src/backend/prisma/schema.prisma`).
