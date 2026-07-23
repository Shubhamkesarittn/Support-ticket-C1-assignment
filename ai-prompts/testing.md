# AI Prompts — Testing

## Prompt 1 — State-machine integration tests

**Prompt (summary):** Write Vitest + Supertest tests that prove every valid transition succeeds and representative invalid transitions return 400. Also cover missing title validation.

**AI response (summary):** Test file creating tickets per from-status, looping `ALLOWED_TRANSITIONS`, plus an invalid matrix and create validation case.

**Accepted:** Shared use of `ALLOWED_TRANSITIONS` / `TICKET_STATUSES` from production module.

**Changed:** Pointed Vitest `include` to `tests/integration` at repo root; load dotenv for DB URL.

**Rejected:** Only unit-testing the pure function without HTTP (assignment asks integration tier proving API rules).

**Why:** Demonstrates backend enforcement, not just helper math.

---

## Prompt 2 — Record results

**Prompt (summary):** Capture test run outcome for submission.

**AI response (summary):** Drafted `test-results.md` with 4/4 passed.

**Accepted:** After local `npm test` confirmed green.

**Changed:** Filled actual duration/environment notes from the run.
