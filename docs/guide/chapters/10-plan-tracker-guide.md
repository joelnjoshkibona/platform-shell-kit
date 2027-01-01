# The plan, the tracker and the guide

Five things are delivered with every product (P92, P98): the **prototype**, the **implementation plan**, the **progress tracker**, the **build guide** and the **user guide**. The last three are updated in the same pull request as the code they describe. `tools/guide/check.sh` fails a pull request that changes `api/`, `web/`, `phone/` or `packages/` without them.

## The implementation plan: `docs/IMPLEMENTATION_PLAN.md`

Written once the owner approved the review (P186, chapter 3). The build plan's phases, broken into **numbered steps**. A step is small enough to finish and check in a day or two. Each step says:

| Field | Example |
| --- | --- |
| Step | `2.3` Tasks: create, edit, delete with the subtree |
| Goal | One sentence: what works when it is done |
| Files | `api/app/Modules/Custom/Work/Tasks/Services/TasksCreateService.php`, … |
| Design | written before the code: how it works and why, and its data; it becomes the chapter's "The design" and "Its data" |
| Commands | `php artisan migrate`, `./vendor/bin/pest app/Modules/Custom/Work/Tasks` |
| Rule | the workflow or business rule that proves it: "a task moved to another location keeps its history" |
| Check | how else to prove it: the screen against its screenshot |
| Guide | the chapter that explains it: `chapters/12-tasks.md` |
| Users can | the tasks done on the screens it adds or changes, one help article each |

If the work turns out different from the plan, **correct the plan** in the same pull request. The plan must always describe what was actually done.

## The progress tracker: `docs/PROGRESS.md`

One row per step:

| Step | Status | PR | Date | Verified by | Guide |
| --- | --- | --- | --- | --- | --- |
| 2.3 | done | #14 | 2026-11-12 | pest 18 passed; visual tasks__* match | yes |

Status is one of: to do, doing, done, blocked (say why).

## The build guide: `docs/guide/`

Chapters in `docs/guide/chapters/NN-name.md`, built into one HTML page by `python3 tools/guide/build.py`. The guide shows the plan and the tracker as pages too. Write it for a beginner who will rebuild the product by following it:

- explain **why** before **how**, in plain words;
- give the exact files, commands and checks of each step;
- keep chapters in the order things are built;
- a chapter describes the system **as it is now**: when something changes, rewrite its chapter, never add to the end; why it
  is so goes to the decision log, which the chapter links.

> **Tip**: Before opening a pull request, read the chapter you changed as if you were new. If you would get stuck, add the missing sentence.

## Who writes what (P159)

The session that builds the product plans each step, writes its design, codes, fixes and merges. Four agents, defined in
`.claude/agents/` and run on Sonnet, do the rest in the background once a step's code is committed:

| Agent | Writes | From |
| --- | --- | --- |
| `guide-writer` | the step's chapter, as built (`docs/guide/` only) | the step's design and the code |
| `help-writer` | an article for each task the step's **Users can** names (`docs/help/`, a module's `Help/`); on its own schedule, the pictures out of date, in a Help pictures pull request (P171) | the screens, in the running app |
| `tester` | the tests that prove the step's **Rule** (test folders only), then runs the checks | the rule, not the code |
| `reviewer` | nothing: a list of findings, each with how it fails | the change, without the builder's reasoning |

Each is given the step's number and the commit, never the builder's summary. The builder reproduces each failure and finding
before fixing it, and reads the chapter and the articles before merging: they are in the same pull request as the code.

## The user guide: `docs/help/` (P98)

The build guide is for the developers who **build** the product. The user guide is for the users who **use** it: one article per task ("Export a list", "Bring back something you deleted"), with pictures where numbered markers ①②③ point at the buttons the text talks about.

An article is a Markdown file, `docs/help/articles/en/<id>.md`. Its front matter says its title, module, the screens whose **How do I…** button offers it, and who can do it. A picture is not drawn by hand; you describe it:

```markdown
::: shot route=trash
1 = main [role=tablist]  Show one module at a time
2 = main button:has-text("Restore")  Bring it back
:::
```

Then run the tool. The words and the pictures go on two tracks (P171):

```bash
node tools/help/build.js                       # the text: docs/help/index.html, help.json and the prototype's Help
node tools/help/build.js --check               # what CI runs: fails if an output is out of date or a marker no longer
                                               # finds its element; lists the pictures to retake, never fails on them
node tools/help/build.js --stale               # only that list: pictures out of date, missing or unused
node tools/help/build.js --shots --only-stale  # retake only those: opens each screen, finds each element, draws the numbers
node tools/help/build.js --only invite-a-user    # retake one article's pictures
node tools/help/build.js --only invite-a-user-2  # retake one picture, in its sizes and themes
node tools/help/build.js --module users          # retake the pictures of one module's screens
```

When you change a screen, change its articles' text in the same pull request. `tools/guide/check.sh` fails otherwise, unless a commit message has a line `Help: no change` saying why (for example, only colors changed). The pictures are not part of that pull request: a picture records what it was taken from in `shots/index.json` (the route, the app, a fingerprint of its own module's files, the commit), so the tool knows which ones a change left behind. A change to shared parts (components, the frame, the styles) lists no picture: one line says they changed, and you retake the ones that matter by name. A full retake is never required. The help writer retakes them on its own schedule in a **Help pictures** pull request that changes only pictures and the manifest. Until a new shot's picture lands, the article shows "The picture for this step is coming."

> **Watch out**: Give every button a name a user would read (its text, or an `aria-label` for an icon button). The guide's markers, the tests and screen readers all find it by that name.
