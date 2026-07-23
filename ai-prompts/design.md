# AI Prompts — Design

## Prompt 1 — API and data model from Core entities

**Prompt (summary):** Design REST endpoints and Prisma models for User, Ticket, Comment with search/filter and a dedicated status transition endpoint.

**AI response (summary):** Produced endpoint table, Zod validation boundaries, SQLite string enums, and ER-style relationships. Recommended not mixing status into PATCH.

**Accepted:** Separate `POST /tickets/:id/status`; ticket include shape with comments on detail.

**Changed:** Status value `InProgress` (no space) for stable JSON/API; UI displays “In Progress”.

**Rejected:** Embedding transition rules only in the database (SQLite lacks native enums/check convenience for this assignment).

**Why:** Application-level state machine is easier to test and document.

---

## Prompt 2 — UI flow for errors and transitions

**Prompt (summary):** Design list/create/detail UX that only offers valid next statuses and shows API errors clearly.

**AI response (summary):** Header user picker; filter form; detail split between fields and status/comments; banners for failures.

**Accepted:** Acting-as picker without auth; hide invalid transition buttons.

**Changed:** Minor layout/CSS choices for a simple internal tool look.

**Rejected:** Modal-heavy workflows / card dashboards unrelated to Core.
