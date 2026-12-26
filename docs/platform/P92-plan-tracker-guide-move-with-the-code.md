# P92 · Plan, tracker and guide move with the code

Status: **decided** (kit 1.12.0); amended by P159 (kit 2.15.0): who writes it, and a chapter describes the system as it is now; by P171 (kit 2.36.0): pictures have their own track. The owner, 2026-11-07.

## Decision

- A product's deliverables are four: the **prototype**, the **implementation plan**, the **progress tracker** and the **build guide** (P91).
- `docs/IMPLEMENTATION_PLAN.md` (from `templates/IMPLEMENTATION_PLAN.md`): the build plan's phases broken into numbered steps (`0.1`, `0.2`, `2.4` …). Each step says its goal, the files it creates or changes, the commands, how to check it, and which guide chapter explains it.
- `docs/PROGRESS.md` (from `templates/PROGRESS.md`): one row per step: status (to do, doing, done, blocked), the PR, the date, how it was verified, guide updated (yes/no).
- Every change that touches `api/`, `web/`, `phone/` or `packages/` updates, in the same PR: its plan step (if the work differed from the plan, the plan is corrected), its tracker row, and the guide chapter that explains it. `tools/guide/check.sh` fails the PR when code changed and they did not; the definition of done lists them.
- The guide shows the plan and the tracker as pages, so one HTML page tells where the build stands and how to do it.

## Why

A plan that is not updated stops being true, and a tracker no one fills in says nothing. Tying both to the same PR as the code keeps them honest at no extra step.

## Extension point

`templates/IMPLEMENTATION_PLAN.md`, `templates/PROGRESS.md`, `tools/guide/check.sh`.

## Amended (2.36.0, 2026-12-26): help pictures are not a merge check (P171)

A pull request that changes a screen still carries its help article's text, or a `Help: no change` line with why. Its
pictures are not part of it: `tools/guide/check.sh` runs `build.js --check`, which lists the pictures out of date or
missing and never fails on them. They are retaken in a Help pictures pull request of their own.
