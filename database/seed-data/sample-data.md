# Sample / seed data

Seed script: `src/backend/prisma/seed.ts`

## Demo password

All seeded users use password: **`Password123!`** (stored as bcrypt `passwordHash`).

## Users

| id | name | email | role |
|----|------|-------|------|
| user-alice | Alice Chen | alice@example.com | Agent |
| user-bob | Bob Martinez | bob@example.com | Agent |
| user-cara | Cara Nguyen | cara@example.com | Admin |

## Tickets

| id | title | status | priority | createdBy | assignedTo |
|----|-------|--------|----------|-----------|------------|
| ticket-open-1 | Cannot reset password | Open | High | Alice | Bob |
| ticket-progress-1 | Dashboard charts not loading | InProgress | Medium | Bob | Alice |
| ticket-resolved-1 | Typo on login page | Resolved | Low | Cara | Cara |
| ticket-closed-1 | API rate limit documentation | Closed | Low | Alice | Bob |
| ticket-cancelled-1 | Duplicate billing inquiry | Cancelled | Medium | Bob | (none) |

## Comments

- On open ticket: Bob notes cache clear retry
- On in-progress ticket: Alice notes staging reproduction
- On resolved ticket: Cara notes production deploy

Re-run with `npm run db:seed` from the repo root.
