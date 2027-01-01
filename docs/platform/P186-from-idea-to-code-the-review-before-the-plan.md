# P186 · From idea to code: the workflow first, the review before the plan

Status: **decided** (kit 2.57.0). Amends P91 and P92 (the plan and the guide as deliverables), and the platform-prototype skill.

## Why

A prototype was drawn from a talk, and its screens invented the data behind them. Once it was approved, the implementation
plan followed at once, so the tables, the statuses and who may do what were first seen in the code. The owner had approved
how it looks, and was then surprised by what it does with money, access and deleting, when a change is dearest.

## Decision

A new product or module, and any change that adds tables or changes a workflow, goes in this order:

| | Step | What it is | Where |
| --- | --- | --- | --- |
| 1 | Workflow | Who does what, in what order, and what happens when it is canceled, refused, corrected or refunded. One page | `docs/product/WORKFLOW.md` |
| 2 | Rough data | The things kept and how they connect, in plain words. No column types. One page | the same file |
| 3 | Prototype | Drawn from 1 and 2, so a screen never invents data. What it shows to be missing goes back into them | `docs/design/prototype/` |
| 4 | Detailed design | Per module: every table, field, rule, status and permission | `docs/architecture/` (the ERD), the product registry |
| 5 | Review | The owner approves 1 to 4 | `docs/product/REVIEW.md` |
| 6 | Plan, then code | The implementation plan's build phases, then the handoff | `docs/IMPLEMENTATION_PLAN.md` |

- **An approved prototype approves the screens only.** Steps 4 and 5 come before the build phases and the handoff, even when the user says "continue". When the user says to skip the review, it is skipped, and what was assumed is listed.
- **The review is short and in plain words, never a list of tables.** For each module: what it keeps and connects to, what users can do and who may, its statuses and what moves it between them. What was assumed comes as questions to answer yes or no, those on money, access, deleting and canceling first.
- **The approval and the answers go into the product's D-log**, with the date. A later change to an approved table, rule or workflow is shown and approved again, only that part.
- **Not needed** for a fix, a change of text or style, or a throwaway trial. A trial that becomes real work gets the review first.
- The plan's **Phase D**, the record of the design steps, is still kept while designing. Only its build phases wait for the review.

## What changes in the kit

- `templates/WORKFLOW.md` and `templates/REVIEW.md`, new.
- The skill: the workflow and the rough data before the prototype (Step 4), the detailed design and the review after it (Step 6), then the handoff.
- `templates/IMPLEMENTATION_PLAN.md`, `HANDOFF_PROMPT.md` and `CLAUDE.md` say where the review is and that an approved rule changes only through the owner.
- The kit's guide, chapter 3, and the README's "How a product uses the kit".
