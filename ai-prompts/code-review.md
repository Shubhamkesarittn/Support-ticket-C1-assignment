# AI Prompts — Code Review

## Prompt 1 — Review against Core acceptance criteria

**Prompt (summary):** Review the implementation for Core completeness, security defaults, state-machine correctness, and unnecessary Stretch.

**AI response (summary):** Confirmed endpoints, validation, tests, gitignore; suggested optional auth and OpenAPI as Stretch; recommended documenting env placement.

**Accepted:** Env documentation and mirrored SQL under `database/`; keep PATCH free of status.

**Changed:** Captured rejected Stretch ideas in `code-review-notes.md`.

**Rejected:** Implementing JWT “to look more complete.”

**Why:** Rubric values lifecycle judgment and Core clarity over feature volume.
