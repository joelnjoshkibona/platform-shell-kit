# P159 · A product is built by one session, with writers and checkers in the background

Status: **decided** (kit 2.15.0); amended by P171 (kit 2.36.0): the help writer retakes pictures in their own pull request. Amends P91, P92 and P98, which say what a product delivers, not who writes it. The owner,
2026-12-21: the session that builds a product codes, fixes and plans; the help, the build guide, the tests and the review are
written by agents working in the background on a smaller model (Sonnet), for every product made from Bootbox.

## Who does what

| Who | Does | Writes only |
| --- | --- | --- |
| **The builder** (the main session) | Plans each step, writes its design before the code, codes and fixes, verifies what the agents report, fills the tracker, merges | Everything; the plan, the tracker and the decision log are its alone |
| **Guide writer** (background) | Turns the step's design and the code into the as-built chapter of the build guide | `docs/guide/` |
| **Help writer** (background) | Writes the user guide's articles for the tasks done on the screens the step added or changed, with their marked pictures | `docs/help/`, a module's `Help/` |
| **Tester** (background) | Writes the tests that prove the step's rule, from the rule and not from the code; runs the checks the change touches on a committed copy; reports failures | Test folders |
| **Reviewer** (background) | Reads the change and the step without the builder's reasoning; reports each finding with how it fails | Nothing |

- The agents are defined once, in `.claude/agents/` (from `templates/agents/`), each with `model: sonnet`. A product made
  from Bootbox has them from its first commit.
- An agent never edits a file outside its folders, so it never rewrites what the builder is changing. A finding or a failure
  is reported, and the builder fixes it.
- The tester puts each test at the cheapest place that can catch the bug: a rule's cases in the API as one table (both sides
  of each condition, the value on the limit), a calculation or a screen's logic in a unit test, a whole task once in the
  browser, the phone only for what a browser cannot show, two users at the same moment in the API on the production
  database engine. A test makes its own data and checks the result, not the message. The API, web and phone lanes each run
  alone.
- The tester runs only what the change can affect: nothing for a change of whitespace, comments or docs; while it works,
  the tests of what changed (a module's own, the tests that import a changed file, the end-to-end tests of a changed
  screen); once, before merging, the check groups the change touches (`tools/ci/run.py --changed`). The runner leaves out a
  file whose change is only whitespace or comments.
- What an agent reports is checked before it is acted on: the builder reproduces a failure or a finding, and reads every
  chapter and article before it is merged.

## A step, from plan to merge

1. **Plan.** The builder writes the step in `docs/IMPLEMENTATION_PLAN.md`: its goal and files, **its design** (the chapter's
   "The design" and "Its data", written here, before the code), **what users can do** when it is done (the articles to
   write) and **the rule** that proves it (the tests to write).
2. **Code.** The builder builds it and commits.
3. **In the background.** The builder starts the four agents, each given the step and the commit, not its own summary.
4. **Verify.** The builder reproduces what the tester and the reviewer report and fixes what is real; reads the chapter and
   the articles.
5. **Merge.** The docs are in the same pull request as the code; `tools/guide/check.sh` gates it (P92); the tracker row is
   filled. One round of agents per step, not per commit.

## What the build guide is

- A chapter describes the system **as it is now**. When the system changes, its chapter is rewritten, not added to.
- Why a thing is the way it is goes to the decision log (the D-log), not into the chapter's history; the chapter links the
  decision.
- A module's chapter: **What it is**, **The design** and **Its data** (from the plan, before the code); then **The API
  side**, **The web side**, **The phone side** and **How it is checked** (as built); then **Decisions** (links to the D-log).

## Why

The builder's attention stays on the plan and the code. Docs written in the same pull request never fall behind, and tests
and a review that start from the step, not from the builder's code or reasoning, catch what the builder would not.

## Amended (2.36.0, 2026-12-26): the help writer's two jobs (P171)

- **With a step**, the help writer writes and changes the articles' text and shot specs (`::: shot`), and takes no
  pictures: a new shot's picture is listed as missing and its article shows a placeholder until it lands.
- **On its own schedule** (daily, or when `node tools/help/build.js --stale` lists anything and the machine is free), it
  retakes only the listed pictures from seeded demo data (`--shots --only-stale`) and opens a **Help pictures** pull
  request that changes only pictures and `shots/index.json`, merged when its help check passes. A marker that finds nothing
  is reported to the builder, not fixed there: the words belong to a feature's pull request.
- In Bootbox the same tool is run by the maintainer's session.
