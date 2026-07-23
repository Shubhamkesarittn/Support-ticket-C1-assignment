# AI Prompts — Planning

## Prompt 1 — Structure the Core assignment

**Prompt (summary):** Read the full AI practical assessment brief and plan Core-only structure and implementation for the Support Ticket system (Stretch later). Prefer a practical stack for Windows local setup.

**AI response (summary):** Proposed React + Express + Prisma/SQLite monorepo, required artifact tree, state-machine focus, API surface, UI screens, and implementation sequence. Deferred auth and Stretch.

**Accepted:** Stack choice, repo layout, status transition table, API endpoints, test focus.

**Changed:** Used repo root as the assessment tree (no nested `ai-practical-assessment/` folder name required).

**Rejected:** Immediate Stretch scope (auth, Docker, pagination).

**Why:** Core-only delivery; SQLite minimizes setup friction.

---

## Prompt 2 — Confirm implementation order

**Prompt (summary):** Implement the attached Core plan; mark todos in order; don’t edit the plan file.

**AI response (summary):** Started with scaffolding, then database, API, tests, UI, docs.

**Accepted:** Todo order from the plan.

**Changed:** None material.

**Rejected:** N/A.
