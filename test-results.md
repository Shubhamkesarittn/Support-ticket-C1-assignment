# Test Results

## Run metadata

- **Date:** 2026-07-23
- **Command:** `npm test` (workspace `@support-ticket/backend` → `vitest run`)
- **Environment:** Windows, Node v22, SQLite `database/dev.db`, JWT enabled

## Summary

| Suite | Result |
|-------|--------|
| `tests/integration/ticket-status.test.ts` | **Passed** (11 tests) |

## Cases

### Auth

1. **logs in with valid credentials** — Passed  
2. **rejects bad password** — Passed (401)  
3. **rejects unauthenticated ticket list** — Passed (401)

### State machine

4. **allows every valid transition** — Passed  
5. **rejects invalid transitions** — Passed  
6. **rejects transitioning to the same status** — Passed  
7. **rejects create ticket without required title** — Passed  
8. **creates ticket with creator from JWT** — Passed  

### Filters / sorting

9. **filters by priority** — Passed  
10. **filters by assignee and unassigned** — Passed  
11. **sorts by title ascending** — Passed  

## Notes

- Re-run after auth, filter, or `statusMachine` changes.
- Demo login for manual checks: `alice@example.com` / `Password123!`
