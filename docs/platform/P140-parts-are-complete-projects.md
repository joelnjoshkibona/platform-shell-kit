# P140 — Parts are complete projects

Status: decided 2026-12-06 (the owner): "Most users will pull in api only, web only, mobile only but have them in the
same folder. Very rarely users will want everything connected." Amends P93 (`packages/shared`) and P136 (where parts
sit, the shared code, part-specific files at the root).

## Decision

1. **Each part is a complete, ordinary project wherever it sits**: the API a plain Laravel app, the web app a plain Vite
   app, the phone app a plain NativePHP app. Each carries everything it needs: its README, its agent guide, its checks
   and CI, its deploy or release, its docs and its kit version. A team can take one part's folder alone, put it in a
   repository of its own, and it works.
2. **Several parts sit side by side, not joined.** In Bootbox and in a product with more than one part they are the
   folders `api/`, `web/` and `phone/`. What connects them is optional and stays at the root: `start.sh` (runs the
   parts that are there) and the tool that starts a product and carries Bootbox's changes into it. Nothing a part needs
   at run time or in its checks sits at the root.
3. **No shared package.** `packages/shared` is removed. Each app owns its own copy of what it used to import from it
   (the API client, the notifications client, the payload helper), as plain source it may change. The native bridge
   and `IS_APP` belong to the phone app alone. The web app carries no code that only runs inside the phone app.
4. **The phone app's folder is `phone/`**, and its interface is `phone/ui/` rather than `mobile/resources/spa/`. Bootbox's
   own names follow it: the phone app's composer name, the API's commands that publish a release, their classes.
   Names that something outside Bootbox holds keep theirs (amended 2026-12-06): a third-party package and what its
   code reads (the splash screen package `s2br/nativephp-mobile-splashscreen`, its `mobile-splashscreen` config and
   `MOBILE_SPLASHSCREEN_*` settings), the names an installed app calls (the updater plugin's `MobileUpdater` bridge,
   the server's `/api/mobile/*` addresses), and NativePHP's own `nativephp/mobile`. Renaming them would change code
   that is not Bootbox's or break apps already on phones.
5. **One runner per part.** Every task of a part runs through that part's own runner: `composer run <task>` in the
   API, `npm run <task>` in the web and phone apps (run, check, make a module, brand, build, release, deploy). The
   files behind them sit in one `scripts/` folder per part. Each part's README opens with a Commands table, and a
   convention test fails when a script is missing from the table or the runner.
6. **Part-specific files live in their part**: the API's deploy files in `api/`, the phone's release in `phone/`, the
   brand step in each app that it rewrites, each part's CI in that part.

## Existing products

P139–P145 rename and move files products build against, so they arrive together in one major version of Bootbox.
A migration script in the starter carries a product across in one step: it moves the folders, rewrites namespaces,
imports and paths in the product's own modules, and reports what it could not do. After it, a product takes Bootbox's
changes as ordinary patches again.

## Why

P136 let a product choose its parts, but a part was still made complete only by the starter rearranging Bootbox's
files: a part taken by hand from Bootbox needed files from the root and from `packages/shared`, found through a lookup
in two places. Twenty-five scripts sat in eight places and ran six different ways, so a team found how to release or
deploy by reading the source. A shared package of 177 lines tied two apps together for little: the web app used three
of its four files through one-line shims, and about 800 lines of phone-only code had followed it into the web app,
where it never runs.
