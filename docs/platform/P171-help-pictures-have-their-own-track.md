# P171 · Help pictures have their own track

Status: **decided** (kit 2.36.0), amended in kit 2.37.0 and 2.48.0 (below). Amends P98 (the user guide), P92 (the guide and the help move with the code) and P159
(the help writer). The owner, 2026-12-26: retaking every help picture (desktop and phone, light and dark) inside a feature's
pull request and before a release costs more than it is worth; the words stay with the code, the pictures move on their own.

**Amended (2.37.0, 2026-12-26).** The owner: "ensure we can retake pictures separately and not as whole every picture
retake." The shared folders (components, the frame or layout, the styles) counted as sources of every screen, so one changed
shared component listed 204 of 248 pictures as out of date. Now a screen's sources are only its own module folders; a change
to shared parts lists no picture and is said in one line; any picture, article or module is retaken alone (`--only`,
`--module`); and nothing ever asks for a full retake. The text below is the decision as it is now.

**Amended (2.48.0, 2026-12-29).** An article's steps were changed to a new button, its picture still pointed at the old one,
and the list said every picture was up to date: it only looked at the screen's own files. A picture now also records what its
article asked for (`steps`), and is out of date when the article asks for something else.

**Amended (2.54.0, 2026-12-31).** One change to how saves are refused touched the scripts of many screens and moved nothing on
them, and 200 of 248 pictures counted as out of date. A fingerprint is now of what a file draws, not of all its code: the
same change lists 22.

## Decision

1. **Words move with the code, as now.** A pull request that changes a screen updates its help article's text, or says
   `Help: no change` and why (P92). That stays a merge check.
2. **Pictures never block a merge or a release.** Retaking help pictures is no longer part of a feature's pull request or
   of a release.
3. **Each picture records what it was taken from**, in a manifest beside the pictures: the screen's route, the app (web or
   phone), a fingerprint of the files of the screen's own module folders, and the commit it was taken at (below).
4. **Out of date is computed, not guessed.** A check lists every picture whose screen's fingerprint changed since it was
   taken. It reports and never fails a merge or a release: CI prints the list, and the release notes list the pictures still
   out of date.
5. **A background job retakes out-of-date pictures in its own pull request**, on its own schedule (daily, or when the list
   is not empty and the machine is free). It retakes only the pictures listed, from the seeded demo data, and opens a
   **Help pictures** pull request, merged when its own help check passes. The pull request changes only picture files and
   the manifest, never an article's text.
   - In a product, this is the help writer's job (P159, `.claude/agents/help-writer.md`).
   - In Bootbox, the same tool, run by the maintainer's session.
6. **A missing picture** (a new article's shot with no picture yet) is reported, not failed. Until the picture lands, the
   article shows a placeholder in the user's language: "The picture for this step is coming."
7. **Pictures are retaken separately**: an article's, one picture (in its sizes and themes), a module's, or only those out
   of date. **No full retake is required at any time**, a release included; `--shots` alone still takes every picture for
   whoever wants that.
8. **A change to shared parts lists no picture.** The list says in one line which shared folders changed since the oldest
   commit in the manifest, so a person can choose what to retake. It is information, never a failure.
9. **The daily full run and the release check** still run the help builder's text checks (outputs up to date, articles
   readable, markers that find their elements). Pictures are never retaken inside them.

## The manifest

`shots/index.json` beside the pictures: `docs/help/shots/index.json` in the kit, the folder the help builder writes its
pictures to in a product (Bootbox: `api/resources/help/shots/index.json`). Written only by the help builder's `--shots`;
never edited by hand. One entry per picture file, keyed by its file name, sorted:

```json
{
  "format": 1,
  "shots": {
    "restore-from-trash-1__desktop-light.png": {
      "article": "restore-from-trash",
      "lang": "en",
      "shot": 1,
      "view": "desktop",
      "app": "web",
      "route": "trash",
      "sources": ["web/src/modules/trash"],
      "fingerprint": "sha256:3f9a…",
      "steps": "sha256:81c2…",
      "commit": "e49f121b76f6e04c1ba080eb9d315bf2c14d599c"
    }
  }
}
```

| Field | What |
| --- | --- |
| `article`, `lang`, `shot` | the article's id, its language folder, the shot's number in it (1, 2, …) |
| `view` | `desktop` or `phone`: the size it was taken at |
| `app` | `web` or `phone`: the app it was taken from. A web article's phone-sized picture is `web`; a picture of an article's `## On the phone` section (P165) is `phone` |
| `route` | the shot's route as the article writes it (its `phone-route` for a phone-sized picture) |
| `sources` | the module folders of the screen (below), relative to the repository |
| `fingerprint` | the fingerprint of those folders' files when it was taken (below) |
| `steps` | what the article asked of the picture when it was taken: its steps and markers (below) |
| `commit` | `git rev-parse HEAD` of the repository the sources are in, when it was taken |

JSON with two-space indents and a final newline, so a retake's diff shows only the entries that changed: a retake of some
pictures leaves every other entry byte for byte as it was.

**A manifest written before 2.54.0** has fingerprints of whole files, so all of them would be listed. No picture is retaken for
that: once, `node tools/help/build.js --new-fingerprints` computes each entry's fingerprint again from the repository as it
was at the entry's own `commit`, which stays. An entry whose commit git does not have is left as it is.

**A manifest written before 2.48.0** has no `steps`; an entry without it is never listed for its article. Once, each entry's
`steps` is computed from its article as it was at the entry's own `commit`; an entry whose commit or article is not there
stays without until its next retake.

**A manifest written before 2.37.0** has the shared folders in every entry's `sources`, so its fingerprints no longer match
and the whole set would be listed. Its pictures are not retaken for that: once, each entry's `sources` and `fingerprint` are
computed again from the repository as it was at the entry's own `commit`, which stays. Nothing but these two and a
retake writes the manifest.

## The fingerprint

The same definition in the kit's tool, Bootbox's and a product's, so the same files give the same fingerprint anywhere.

**The screen's sources.** The app's source root is `web/src` (or `src` in a repository that is the web app alone) for
`web`, and `phone/ui/src` (or `ui/src`) for `phone`.

- **The shot's routes**: the first path segment of its route (`#/locations/ARU-01?tab=users` is `locations`; the phone
  route for a phone-sized picture) and of every `> hash` step's route. The home page (`#/`) has an empty one.
- **Its modules**: every folder `<root>/modules/<m>/` whose `routes.ts` declares a route whose `path` starts with one of
  the shot's routes followed by a quote or a slash (`path: 'users'`, `path: 'users/:uuid'`); for the home page, a route whose `path` is empty (`path: ''`). The whole folder: its pages
  or screens, sheets, locales, everything in it.
- **Nothing else.** The shared folders (on the web `<root>/components`, `<root>/app/frame`, `<root>/app/styles`; on the
  phone `<root>/components`, `<root>/app/layout`, `<root>/app/styles`) are no picture's sources.
- **An app without module folders** (the kit's prototype, one bundle) has one source: its source folder
  (`prototype/src`), so every picture of the kit shares one fingerprint.

**Left out**: anything in a `tests/`, `__tests__/` or `node_modules/` folder; files named `*.test.*` or `*.spec.*`; files
and folders whose name starts with a dot; what the help builder writes itself (the prototype's `parts_help_data.js`) and
the kit's `kit.json`.

**What a file draws** (amended 2.54.0). Only this part of a file is in the fingerprint, so a change to logic alone lists nothing:

- `.vue`: each `<template>` and `<style>`, without comments, without listeners (`@click="…"`, `v-on:…`) and with every run of
  spaces and line breaks as one space, trimmed; before them, each `<script>`'s texts;
- `.ts`, `.js`, `.mjs`: the file's texts, one per line, in order: every string and every piece of a template literal, as
  written, without the empty ones and without the names of imported files;
- any other file (words, styles, pictures): the whole file.

**The hash**: list every file left in, by its path relative to the repository with `/` between folders; sort the paths by
the bytes of their UTF-8 form (`LC_ALL=C sort`); for each, the line `<sha256 of what the file draws, with CRLF read as LF, in
lowercase hex><two spaces><path>\n`; the fingerprint is `sha256:` and the sha256 of all the lines together. `drawn()` in
`tools/help/build.js` is the definition; the tool's test holds the expected text of its files.

**The steps.** `steps` is `sha256:` and the sha256 of one line per step before the picture, `> <act> <what>\n`, then one line
per marker, `<number> = <selector>\n`, in the article's order; the selector is the one of the picture's own view (the part
after `||` for a phone-sized picture). A marker's words are left out: they are written under the picture, not on it.

**What it does not see**, on purpose:

- **Logic that changes what shows without changing a text**: a condition turned around, a number, `true` for `false`.
- **Shared parts**: a button, a table, the sidebar, a color. When they change, a picture listed as current may show the
  older look. The list says so in one line (below), and names no picture: the tool cannot tell which ones look different.
- A shared word changed in `app/i18n`, and another module's component a screen borrows. Nothing says so.
- A screen whose route no module's `routes.ts` declares: it has no sources, so its picture is never out of date.

Retake what matters with `--only <id>`, `--only <id>-<number>` or `--module <name>`. A wider set would list every picture
after almost any change, and the list would stop meaning anything.

**The line about shared parts**: the shared folders with a file that differs, in the working copy, from the oldest commit
the manifest's entries name (of the commits git has; the files left out above are left out here too). `--stale`, `--check`
and a retake print it once, after the list or after "Every help picture is up to date". It is not printed when nothing
changed, when the app has no module folders, or when git or the commits are not there (a shallow copy, an export); it never
changes the exit code.

## Out of date, missing, unused

| Listed as | When |
| --- | --- |
| **out of date** | the picture has no manifest entry, its entry's route, app or steps are not the shot's any more, or its fingerprint is not the fingerprint of its sources now |
| **missing** | an article's shot has no picture file yet |
| **unused** | a picture file or a manifest entry no shot uses any more (an article or a shot was removed); `--shots` removes it |

## The help builder's commands

| Command | Does | Fails when |
| --- | --- | --- |
| `node tools/help/build.js` | the text outputs only (`help.json`, `index.html`, the in-app Help's data). No browser, no pictures | an article cannot be read |
| `node tools/help/build.js --check` | what CI, the daily run and the release check run: the outputs are up to date, every article reads, every marker finds its element (on the kit's prototype; on a product's running app with `--app`); then prints the pictures out of date, missing and unused, and the line about shared parts | an output is out of date, an article cannot be read, a marker finds nothing or the markers do not fit one screen. **Never** for a picture |
| `node tools/help/build.js --stale` | prints the list only, one picture a line with why, and the line about shared parts; no browser. The release notes include it | an article cannot be read |
| `node tools/help/build.js --shots --only-stale` | retakes only the pictures the list names, writes their manifest entries, removes the unused ones | a marker finds nothing (that picture is left as it was) |
| `--only invite-a-user` | retakes that article's pictures, in every language it has | as above, or no picture matches a name given (it is named, and nothing is taken) |
| `--only invite-a-user-2` | retakes one picture of it, its second, in its sizes and themes. An article whose own id is `invite-a-user-2` wins | as above |
| `--module users` | retakes the pictures whose sources include that module's folder | as above |
| `node tools/help/build.js --new-fingerprints` | once, after the definition of the fingerprint changed: computes the manifest's fingerprints again (above). Takes no picture | an article cannot be read |
| `node tools/help/build.js --shots` | retakes every picture and writes the manifest. Nothing requires it | a marker finds nothing |

`--only` and `--module` take several names, comma separated. Each implies `--shots`, removes nothing, and leaves every other
manifest entry as it was. Given together, or with `--only-stale`, a picture must match them all: `--module users
--only-stale` retakes the pictures of Users that are out of date.

A product's builder takes its pictures from the running app (`--app URL --state FILE`, and `--phone URL --phone-state FILE`
for the phone sections); the options stay as they are and combine with these.

The list reads:

```
Help pictures to retake (P171, not a failure): 1 out of date, 1 missing, 0 unused
  stale    restore-from-trash-1__desktop-light.png  (trash, web) its screen changed since e49f121
  missing  invite-a-user-2__phone-dark.png  (users, web) no picture yet
  Retake them in their own pull request: node tools/help/build.js --shots --only-stale
  Shared parts changed since e49f121 (web/src/components, web/src/app/styles): pictures may show the older look; retake any by article, picture or module (--only <id>, --only <id>-<number>, --module <name>)
```

## The picture's placeholder

Every figure carries the words for "The picture for this step is coming." in its article's language (`data-coming`;
English when the language has none: `en` "The picture for this step is coming.", `sw` "Picha ya hatua hii inakuja.").
When the picture does not load, the reader shows those words in the picture's place, in a muted line where the picture
would be, and keeps the legend under it: the in-app Help (web and phone), and the shared `index.html`. The text outputs
never depend on whether a picture exists, so the picture pull request changes only pictures and the manifest.

## The picture job

1. On its schedule, on a clean copy of the main branch: `node tools/help/build.js --stale`. An empty list ends it; the line
   about shared parts alone starts nothing. A person may ask for an article, a picture or a module by name instead.
2. Seed the demo data, start the app on free ports (never stop another project's server to free one), sign in as the demo
   user.
3. `node tools/help/build.js --shots --only-stale --app <url> --state <file>` (and `--phone …` when a phone section is
   listed; `--only` or `--module` in place of `--only-stale` when asked for by name), then `node tools/help/build.js --check`.
4. Commit only the pictures and `shots/index.json` on a branch, as **Help pictures** with the list in the body, and open
   the pull request. A marker that found nothing is not retaken: the job reports it, because the article's words need
   changing, and that belongs to a feature's pull request.

## Tests (kit check)

- `tools/help/test/run.sh`: `--shots` records each picture's route, app, sources, fingerprint and commit; the fingerprint
  is the one defined above (a CRLF file, a test left out, the expected text written out); a change to a screen's logic, imports or comments lists nothing, and `--new-fingerprints` brings an older manifest up to date; a change to another module or to a test lists
  nothing; a changed page lists its picture as out of date, a deleted picture as missing and a stray one as unused;
  `--check` passes with them listed; `--shots --only-stale` retakes exactly those and removes the unused one; a changed
  shared part lists nothing and prints the one line, and no line without git; `--only <id>-<number>`, `--module` and
  each with `--only-stale` retake exactly those, leave the other entries as they were and remove nothing; an exact article
  id wins; a name not found fails and is named.
- `decisions.test.js` P171: on the prototype's Help, an article whose picture is not there shows "The picture for this
  step is coming." in its place, never a broken image; an article whose pictures are there shows them.

## Why

A picture retaken in every feature's pull request made each change slower and noisier, and a release waited on pictures
that a user would never miss for a day. The words are what a user acts on, so they stay a merge check; a picture that is a
day behind its screen is honest when the list says so, and a separate pull request keeps the review of both small.
