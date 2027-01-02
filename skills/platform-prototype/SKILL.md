---
name: "platform-prototype"
description: "Use when starting, extending or handing off any admin product on the platform (new product, new module, prototype, phone app, handoff): inherit the platform shell kit instead of re-deciding the shell, and keep the plan, tracker and build guide."
---

# Platform prototype

Every admin product on the platform (Laravel API + Vue 3 + shadcn-vue + strict TypeScript, many organizations, locations, roles, approvals, an optional NativePHP phone app) inherits the **platform shell kit**: https://github.com/joelnjoshkibona/platform-shell-kit (public). The shell, the code structure and the deliverables are already decided. Its worked example is Bootbox: the example modules in the kit's prototype, and Bootbox (joelnjoshkibona/bootbox).

> This file lives in the kit at `skills/platform-prototype/SKILL.md`. When the kit changes, update it there and upload it to the claude.ai skills.

## Step 1: load the kit before anything else

Fetch these raw files first (base: `https://raw.githubusercontent.com/joelnjoshkibona/platform-shell-kit/main/`):

1. `prototype/src/kit.json` (kit version, and `platform_decisions`: the highest P number). If a product already exists, compare with the version it recorded and tell the user what changed in the kit since.
2. `CONTEXT.md` (the glossary, P139: one word for each thing, the words to avoid, American spelling)
3. `README.md` (what the kit is, the table of where a module plugs in, versioning)
4. `docs/PLATFORM_DECISIONS.md` (the locked decisions, P1 up to `platform_decisions`; the longer specs are in `docs/platform/P<nn>-*.md`, read the ones the work touches)
5. `docs/FRONTEND_RULES.md` (behavior rules + review checklist)
6. `docs/COMPONENTS.md` and `docs/components_api.json` (the component library)
7. `docs/SCREENS.core.md` (core screens, routes, permissions)
8. `docs/architecture/MODULES.md` (how a product's code is laid out, found and wired: P80–P90) and `docs/architecture/CORE_ERD.md` (core tables)
9. `docs/guide/index.html` (the kit's build guide: how a product is built, for a beginner)
10. For a phone app: `docs/phone/PHONE_MODEL.md` and `prototype-phone/README.md`

The P ranges named in this file are a map, not the limit: the kit's log is the truth, and a P newer than this file is just as locked.

In a Claude Code session with the repo attached, read the same files from the clone and copy `prototype/` from it. In a plain chat, fetch the files by URL; for the prototype source fetch `prototype/src/parts_*.js`, `builder.html`, `assemble.py`, `product.js` as needed.

## Step 2: never re-open what is decided

Do **not** ask about, propose alternatives for, or redesign any of these. They are P-decisions and the user does not want to discuss them again:

- sign-in (email/phone/username + password, TOTP 2FA, trusted device; Sign in with Google, P146; an organization that requires two-step, off when new, stops a password user without an authenticator app at one full-page setup before anything else, and its server refuses the organization's data with 403 `two_step_required` until then, P167), a forgotten password reset with a 6-digit code on one screen, an administrator's Send a reset link on a user's page (right before Remove, never on yourself, disabled with why above your main role, not joined or no email; the user waits for a new password, signed out everywhere, and sets it from a link that works once for 7 days, P168), organization picker and switcher; an organization is the root of its location tree and a user is in an organization through `user_locations` (P103)
- sidebar, top bar with its actions always at the right (P43), contextual + global search, page curtain, Refresh everywhere, View as; the menu links only designed pages (P160)
- tokens, light/dark/system themes, Geist, radius, spacing, icons (Lucide), motion, responsiveness, the component library
- brand: the color is chosen per organization, a preset or any color with contrast enforced (P41, P46); the sign-in panel and the mark are product content in a kit-owned layout (P48)
- list pages: KPIs, quick tabs on their own row above search, toolbar, filters, URL state, scoped lists (P39), three views of every list (full table, fit table, cards) with each user's own columns and row height, and no arrow on any row (P40, P50, P112, P172, P173), long values and links kept whole (P148, P149), nothing in a list cut and the free width given to the columns whose words need it (P170), batch mode off until asked for (P99)
- details pages: Back (P49), breadcrumb, header, tabs in ?tab=, Overview first, History last, delete check + YES gate; a related record is a `RecordLink` that opens the record's details page in the record dialog (P85, P101, P111)
- forms: drafts, pickers, rich text, date picker, one file picker (P150), each field's error on its control (P151), pickers that open as a dialog (P157), JSON columns shown and never typed into (P125), media columns (P131), save bar + leave guard; any screen opens any module's form with settings through `openForm` in the one AppDialog (P100)
- core modules: Dashboard, Users, Roles, Permissions, Locations, Settings as one page of tabs (P42), Menu Management, the calendar (P128), API keys (P127), Media, Approvals, notifications, the system screens (P97: Logs, Queue, Scheduled tasks, Trash, Notifications, Permissions), Reports and the chart builder (P96, P109: the viewer is a list page, Highcharts only), Help (P98); recent activity is one organization's (P45); a workflow's statuses are lookup rows an organization renames (P47)
- approvals: workflows, steps, delegations with consent and acting as (P135); **any action that changes a record can wait for approval, all start off, and the organization's Owner switches them on, with no code** (P161); a batch or an imported file that waits is one request, decided as a whole (P164); an action declares its own effects and the gate takes the record's location (P107, P108); reverse actions undo everything an action did (P134)
- background work (P95): anything slow (export, report run, import, big bulk action) is a job with a run record and a notification, never a waiting screen; import is one wizard over the fields a module declares (P152)
- logs, finished jobs and scheduled runs are archived, never deleted (P156, P158); an error reaches the developer with an id, sent as the product chooses (P155)
- permissions named `Module.action` after the module that owns them (P160), platform tools kept to the platform's developer (P122), menus gated by `Module.list`, server-side access matching the menu
- the phone app's behavior (P51–P79, P93, P117 backend adapter, P118 motion): its own app crafted for a phone and its own prototype, quiet header, session, lifecycle, connectivity, uncertain writes, Back, safe areas and keyboard, permissions, lock, push, updates (P79: from a download page, one offer dialog, one update card), background health from the modules (P119), app log (P72; and P113: everything built writes to it, counts and codes only, with a test); its three data modes, connected, on the phone, sync (P102), and the generic store with a way out per module (P104); sync that works offline (P126); its start, one opening from the splash (P132); where Alerts is, the bar or a bell on Home, is the product's choice (P187); **its look (P163)**: the top colored in a deep shade of the accent, a record's dark header card, figures, round actions and Waiting for you on Home, + New in the middle of the bottom bar; a record's page with its actions, links, child tabs and lines (P129, P130); fields picked from sheets (P124); forms opened with settings (P153); press and hold, the amount pad and a swipe that decides (P154); updates before signing in and bundle updates (P137, P138); its open-source licenses page (P162); **the account, users and organization screens (P166)**: your details, password, two-step set up on the same phone (Copy and Open in authenticator app), trusted devices, a user's page with Remove from the organization, delegations, My requests, notification rules, statuses and locations, with "Request to …" where the Owner made an action wait; a module that owns the first screen, the messaging pieces, a hidden space behind search (P120, P121)
- **code structure (P80–P90)**: a module owns its folder on every side; one manifest per module found by glob (`module.json`, `defineModule`); modules load themselves; one service per operation, container instances, validated data only; actions declared once; related records are `RecordLink`s from the module registry; child tabs are the child's scoped list; the generator, what it writes and how it looks (P123, P133), and its list contract; the API shape (`version`, 409, `errors`); strict TypeScript; a test per convention; Kernel, Core and Custom tiers (P142); a product changes the platform through declarations, slots and its own words, never by editing Kernel or Core (P143, P147); comments give reasons in words, never decision numbers (P144)
- **another backend (P105, P106)**: the kit's Laravel API is the default; a product whose backend already exists puts the web app on it through one adapter and module clients, never by changing pages
- the web app speaks the user's language, English first (P145); a product lists the languages it offers, its main one first, and only those are shown (P178)
- a product sets once, in its own folder, its web address, a short line under its name in the sidebar and the view its lists start in (P179); in `product.js`: `domain`, `subtitle`, `listView`
- a product chooses how its sign-in looks among the kit's: the form right, left, centered or on a see-through card; the brand color or a plain background; its own line drawing; a wide logo; the size of its mark (P181)
- a save the server refuses for a reason of the product's own says that reason, told by the app itself; the form stays open and never says "Try again" (P182).
- a product with main roles of its own may leave Editor or Viewer out of the role pickers and choose the role an invitation starts with (P183).
- a module may keep its deleted records for its own number of days or until deleted, or keep them aside when its table cannot carry the deleted mark; what is left to do after a restore is an action on the record's own page, never a step in Trash (P184).
- a report opens on its chart and table; its settings and saved views are in one panel behind Chart and table, never on the page or in dialogs (P185).
- moving between pages: the page rises in and the menu stays, a veil only over a real wait, the curtain only when everything changes (first load, sign-in and out, another organization); a full table ends at the foot of the screen, so a list page has one scrollbar; record pages and wide form pages take the whole width (P180)
- **deliverables (P91, P92, P98)**: prototype, implementation plan, progress tracker, build guide and user guide (`docs/help/`, marked pictures from `tools/help`, retaken in their own Help pictures pull request when `build.js --stale` lists them, or by article, picture or module, never all of them and never in a feature's (P171)); an article's `## On the phone` section is the phone app's help, built into the app, and Everything you can do lists them all (P165), updated with every change
- parts `api/` + `web/` (+ `phone/`, the phone app as its own app, P93), in any combination (P136), each a complete project with its own README, Commands table, `scripts/` and `ci.yml` and no shared package (P140), CI run locally with `tools/ci/run.py` and never on a hosted service, each app's `src/` split into `app/`, `components/`, `modules/`, phased build with one PR per phase, visual parity proven with screenshots

If the user asks for a change to one of these, say it is a platform decision, show the P number, and ask (with the Ask tool) whether they want to change the platform for every product. If yes, the change is a new P in the kit repo, as one pull request: the decision (and its spec in `docs/platform/`), prototype, rules, components and the kit's guide updated together, `kit.json` bumped once (major when products must change code, minor for a new or amended P, patch for fixes), and `python3 tools/kit-check.py --base origin/main` passing. It is not a product-only change. A product may try a proposed P first (spec in its own `docs/platform/`), then port it to the kit.

## Step 3: ask only product questions

Use the Ask tool for decisions. Ask only about the product:

- name, tagline, mark (icon or logo), default brand color, the sign-in headline with its three points and optional art (P48), how sign-in looks (P181), whether it brings its own curtain loader (P114)
- which core modules it keeps (default: all)
- its own modules (records, flows, screens), its data model, who uses it
- which actions **start** behind an approval, if any, and which may never have one and why (P161; the rest is the organization's Owner's choice in the app); what a rejected one undoes (P107)
- its reports (fields, quick tabs, sorts), bulk actions and slow work that runs as jobs
- whether it starts from Bootbox or sits on a backend that already exists (P105)
- whether it has a phone app, its first slice and its data mode (P102)

Keep the user's standing habits: plan before execution, terse decision-keyed answers, decisions applied to every artifact.

## Step 4: the workflow and the rough data, before any screen

For a new product or module, and any change that adds tables or changes a workflow (P186). Not for a fix, a change of text or style, or a throwaway trial. Write `docs/product/WORKFLOW.md` from `templates/WORKFLOW.md`, one page each:

1. **The workflow**: who does what, in what order, and what happens when it is canceled, refused, corrected or refunded.
2. **The rough data**: the things kept and how they connect, in plain words. No column types yet.

Show both and settle them with the user, then draw from them.

## Step 5: build the product prototype from the kit

- Draw it from the workflow and the rough data, so a screen never invents data. What the prototype shows to be missing goes back into those two pages.

- One artifact for the whole web prototype, assembled from the kit: `product.js` carries the branding (name, tagline, icon or logo, accent, sign-in panel and, optionally, the product's own curtain loader, P114); `parts_product.js` is the product registry (P110: its permissions, role defaults and detail pages, loaded before the shell); the product's modules are new `parts_<module>.js` files, registered in `assemble.py` where `parts_example.js` is. Remove the example modules (Forms, Templates, Builder, Results, Respondent) unless the product keeps them. Product patches to the shell go in `assemble.py` with `rep()`, never in the kit's parts.
- Register each record type with `defineModule({ key, route, path, label, plural, perm, get, set, linkId, find, preview, backParent, tabs, page, resolve })` and show every related record with `RecordLink`.
- Use the kit's building blocks instead of writing new ones; the table "Where a module plugs in" in the kit README is the full list:
  - lists: `ListCard` + `ListRows` + `useList({ scope, query })` + `registerUrlList` (P39, P40), drawn as a full table, a fit table or cards, the user's choice, with their own columns (P173): give each column a `priority`, a rare notice `flag: true`; bulk actions with `useBatch` (P99)
  - forms: `defineForm` / `openForm` / `useDialogFooter` (P100); `opens: 'page'` for a document with lines or a long form (P174); record dialogs and tabs with `openRecord` / `openDialog` (P101); create from a picker (the row above Clear and Save, the form on top, only the field that asked picks it), `linkTo`, and `announceChange` / `onChange` so what is open refreshes (P169)
  - documents with lines: `DocLines`, `DocFlow` and `DocTrail` (P115), never a hand-rolled line editor; `picker` when a line is chosen from the product's own list, and `EntryRows` for many new records in one save (P175); every quantity, price and amount typed in `NumberInput`, and a long figure in a tile drawn with `FitFigure` (P176); money shown to the cent when it is not whole (P177)
  - approvals: `ACTIONS[action] = { label, icon, effect, apply, reject }` and `approvalGate(action, { kind, id, label, loc, note? })` (P107, P108)
  - reports: an entry in `REPORTS` with its `quick` and `sorts` (P96, P109); slow work with `startJobRun` (P95)
  - also: menu, routes, search groups, dashboard, settings tabs (`SETTINGS_TABS`), recent activity (`logActivity`), demo data (its clock is a weekday, P44), the Screens pill
- A phone app is drawn separately from the kit's `prototype-phone/` (phone-only, 360–430 wide). A phone app on an API that already exists gets a backend adapter in product code (P117; never fork the stores); its motion is P118's (splash opening, push/pop, done moment), and lines on a phone are added from the item catalog with a quantity sheet (P115).
- Every new screen follows the kit patterns and is built only from the component library, including its motion (P116: `Meter`, `Num`, `Collapse`, `TabPanel`; never a hand-written animation). A new component is added to the library (COMPONENTS.md + components_api.json) first.
- Check every screen at 1280px light and 390px dark at least: no console errors, no horizontal scroll, works in both themes. Look at the screenshots, don't only trust the run.
- **Before you give the user a prototype, or a new version of one, run `node theme-check.js path/to/index.html`** in the kit's `tools/prototype-shots` (`npm i` there once; it needs the internet), and give it only when it says "every theme reads". It opens the built file as the user will: styles from the internet, a computer's and a phone's window, a computer set to light and to dark, Light and Dark chosen in each. The screenshot tools compile their own styles, so a prototype can pass them and still be unreadable for the user. Where you cannot run it (a plain chat), open the file at those four combinations yourself, or say that it was not checked.
- What breaks a theme, so never write it: a color that is not a token (`text-neutral-200`, `bg-white`) on anything the theme changes; a `tailwind.config` without the kit's `darkMode` and default `borderColor`; `dark:` tied to the computer's setting; anything around the drawn phone (its panel, its labels) left out of the check.
- Keep a product decision log `D1, D2, …`; reference P-numbers instead of re-deciding. Pin the kit in the product's `kit.json`: `kit_version`, `kit_commit` and `platform_decisions`. Keep the product's ERD (core tables from `docs/architecture/CORE_ERD.md`, real foreign keys).
- Start the deliverables during design: `docs/IMPLEMENTATION_PLAN.md` (only its Phase D, the record of the design steps done; the build phases wait for the review, Step 6), `docs/PROGRESS.md`, and `docs/guide/` (chapters on how it was designed and how each prototype was built), from the kit's `templates/`.

### Keep it in the project generator, when it is connected

The project generator keeps each version of a prototype with its project, shows it to the people who review it, and collects their comments and the approval. Do this only when its connector's tools `send_prototype`, `get_prototype` and `answer_comments` are there (an app connected before they existed must reconnect). Without them, hand the prototype over as above.

**Before a new version**
1. Call `get_prototype`. It gives the state, the newest version with a link to its zip, and the open comments.
2. Start from the newest files, not from memory: download the zip and run `python3 tools/send-prototype/pack.py --unpack <zip> <empty folder>`. Someone may have sent a version since this chat's last one. If the link cannot be opened here, ask the person for the zip from the Prototype tab.
3. Go through every open comment with the person: what you will change, and what you would leave and why. A comment is a reviewer's wish about the screens; it never changes a P-decision or a rule by itself.

**Sending**, once the prototype is drawn and checked, and the person says yes to sending it
1. Pack it: `python3 tools/send-prototype/pack.py <product folder> --out <name>.zip --note "<what changed>" --screen "<name>=prototype/index.html#/<address>"`, with a `--screen` for each screen worth reviewing. It takes the prototype, its sources and `docs/`, writes `design.json`, and says what it left out. In a plain chat, fetch that one file from the kit; it needs only Python. Read what it left out before you go on.
2. Call `send_prototype` for the link, then upload with the line it gives. The link works once and for 15 minutes, also when the zip is refused: fix what the answer names, pack again and ask for a new link.
3. **If the upload cannot leave this workspace**, give the person the zip and the words `send_prototype` gives for that: they upload it on the project's Prototype tab. Never say it was sent before the answer names its version.
4. Call `answer_comments` for the comments this version deals with, each with what was done and the version. For one that changes nothing, leave the version out and say why; it stays open for the reviewer.
5. Tell the person the version's number and that it waits for review. Only a person approves it, in the generator; an approval there is of the screens only, so Step 6 still follows.

Never pack a secret, a real customer's data or anything from `api/`, `web/` or `phone/`.

## Step 6: the detailed design, then the review

**An approved prototype approves the screens only** (P186). Never go from it straight to the build phases or the handoff, even when the user says "continue":

1. Write the detailed design, per module: every table, field, rule, status and permission (the ERD and the product registry).
2. Write `docs/product/REVIEW.md` from `templates/REVIEW.md` and show it. Short and in plain words, never a list of tables: per module what it keeps and connects to, what users can do and who may, its statuses and what moves it between them; and **what you assumed**, as questions to answer yes or no, those on money, access, deleting and canceling first.
3. Write the approval and each answer into the D-log. A later change to an approved table, rule or workflow is shown and approved again, only that part.

If the user says to skip the review, skip it and list what you assumed.

## Step 7: handoff pack

Only once the review's answers are in the D-log. Write the plan's build phases first. When the user wants to hand the product to Claude Code (or asks for the repo pack), produce:

```
CLAUDE.md                         from templates/CLAUDE.md
docs/BUILD_PLAN.md                from templates/BUILD_PLAN.md (phases 0–2 and the last two are platform; product phases in between)
docs/IMPLEMENTATION_PLAN.md       from templates/IMPLEMENTATION_PLAN.md: every phase as numbered steps (goal, design, files, commands, rule, check, guide chapter, users can)
.claude/agents/                   from templates/agents/: the guide writer, help writer, tester and reviewer, on Sonnet (P159)
docs/PROGRESS.md                  from templates/PROGRESS.md: one row per step
docs/guide/chapters/*.md          from templates/guide/: the build guide, for a beginner; index.html built by tools/guide/build.py
docs/HANDOFF_PROMPT.md            from templates/HANDOFF_PROMPT.md
docs/product/PRODUCT.md           from templates/PRODUCT.md, plus DECISIONS.md (the D-log)
docs/product/WORKFLOW.md, REVIEW.md   the workflow with the rough data, and the approved review (P186)
docs/design/SCREENS.md            from templates/SCREENS.md (core screens + product screens)
docs/design/prototype/            the product prototype + src/, README from templates/PROTOTYPE_README.md (and prototype-phone/ for a phone app)
docs/design/screenshots/          generated with tools/prototype-shots
docs/frontend/                    the product's own additions to the kit's rules and components (the kit's are read in the kit, P141)
docs/architecture/                the ERD with the D-log (MODULES.md is read in the kit)
docs/platform/                    only when the product is trying a proposed P: its spec, to be ported to the kit
docs/help/                        the user guide (P98): the kit's core articles + the product's, pictures and index.html from tools/help/build.js
tools/prototype-shots/, tools/guide/, tools/help/, tools/send-prototype/   from the kit (tools/guide/build.args holds the product's guide title and pages)
api/ web/ phone/                    from Bootbox (joelnjoshkibona/bootbox, P94): `python3 tools/new-product/new_product.py` makes the
                                  product from it; modules under app/Modules/{Kernel|Core|Custom}/, web/src/modules/ and
                                  phone/ui/src/modules/, made with `php artisan bootbox:module` and `npm run make:module`;
                                  the product registry is web/src/product/registry.ts (P110). On a backend that already exists
                                  (P105, P106): web/ from Bootbox plus the backend adapter, api/ stays the product's own.
```

Fill every `{{PRODUCT_NAME}}` / `{{product_slug}}`. Never commit secrets. Push only to a repo the user has created and attached.

## Always

- The kit prototype decides the look; `FRONTEND_RULES.md` and the P-log decide behavior; `MODULES.md` decides the code layout; the product's D-log decides product behavior. If two disagree, ask.
- The builder plans, codes and fixes; the guide writer, help writer, tester and reviewer run in the background on each step (P159).
- Every change to the code also updates its plan step, its tracker row and its guide chapter, and rebuilds the guide (`tools/guide/check.sh` must pass). A pull request that changes a screen changes its help articles (P98).
- Nothing is done until it writes to the log users can read (P113).
- Say which kit version you loaded at the start of the work.
- **Use the glossary's words** (`CONTEXT.md`, P139) in every artifact, in American spelling; `tools/kit-check.py` fails on a British form outside the dated decision records.
- **Speak in kit terms** when you change the kit: a P, rule, guide or template describes the need generically and never names a product; what a product found or decided stays in its own D-log. `tools/kit-check.py` fails on the names in `tools/product-names.txt`.
