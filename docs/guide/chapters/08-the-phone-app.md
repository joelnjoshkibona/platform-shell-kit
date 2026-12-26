# The phone app

A product's phone app is its own app, crafted for a phone only (360 to 430 pixels wide) (P93). It is not the web app squeezed or rebuilt. It talks to the same API and follows the same rules for data, permissions and modules; it has its own shell, components and screens, and its own small Laravel inside the app for the phone's own work.

```
phone/
  app/Http/Controllers/Native/   insets, keyboard, Back, files, camera, voice, alarms, updates, drafts, app log
  routes/web.php  routes/api.php the interface for every path · /api/native/*, /api/drafts, /api/cache
  ui/src/
    app/                         start-up, session, the phone's behavior, the frame (bars, drawer, sheets)
    components/                  the phone kit's pieces
    modules/{module}/            module.ts, screens/, sheets/, locales/, tests/
  scripts/build-web.sh           builds resources/spa into public/spa
```

## What is the same as the web

- The modules: `phone/ui/src/modules/{module}/`, under the same names as the API and web modules, only for the modules the phone shows.
- Shared code: none (P140). The phone app owns its own copy of the API client and the helpers it uses; never the web app's screens or components. A phone usually shows fewer modules (a task tracker: my work, tasks, tickets, alerts).
- Links: a `RecordLink` on the phone opens a bottom sheet.
- Strict TypeScript, the convention tests, the plan, tracker and guide.

## Where the data lives (P102)

The phone app works in one of three ways, chosen when the product is made:

- **connected**: the server's API is the truth. Without signal, the app shows the last data and saves nothing.
- **on the phone**: there is no server; the phone's own Laravel and database are the backend, with backups to a file.
- **sync**: the phone keeps a working copy and a queue of changes. Users keep working without signal; the changes go to the server when it is back, each with a key so nothing is applied twice. If someone else changed the same record, the app shows both versions side by side and the user chooses.

The screens never know which one is on: they read and write through one data layer (`src/app/data.ts`), so a module is written once.

## Talking to the backend (P117)

Every remote call goes through one **backend adapter**, the phone's twin of the web's (P105): sign-in and the code step, a password reset
by code, the profile and permissions, organizations, the menu, lists and errors. The kit's own API is the default. A product whose API
already exists writes `phone/ui/src/backend/index.ts` with `defineBackend({...})` and maps its answers to the kit's shapes
there; nothing else in the app knows a path. The adapter also says what the backend can do (organizations, notifications, approvals,
push, sync, forgot password …); what it cannot do is left out of the app instead of shown broken.

## How it moves (P118)

The phone follows the web's motion rules (P116) and adds its own: the splash opens into the app as soon as it is ready, a record slides
in from the right and Back slides it away, tabs fade, wizard steps slide by direction (only the step moves; the header and the steps stay still), lists rise once, and a write that matters (an
order made, goods out, stock received) ends in a done moment with the number and what happens next instead of a toast. A document's
lines are added from an item catalog with a quantity sheet (P115). Reduced motion turns all of it off.

## What is the phone's own (P51 to P79)

- **A phone moves.** The app keeps the user signed in without a signal, saves the open form when it goes to the background, comes back where it was after Android closes it, never repeats a save it is unsure about, and shows "No connection" honestly.
- **The keyboard.** On some phones the screen does not shrink when the keyboard opens; sheets lift by the keyboard's height (P71).
- **Forms opened with settings (P153).** Any screen, or a link, opens a module's form with P100's settings (prefill, lock, hide, disable, title, after) in the phone's own sheet. A lock must be a record on the phone; in sync the server checks the settings again when the create arrives.
- **Steps that matter (P154).** A step that moves money or cannot be put back is confirmed by pressing and holding (HoldBtn); a tap opens a yes-or-no dialog instead, so nobody has to hold. Money is typed on the amount pad (AmountField). A swipe that approves, declines or pays only opens its sheet; an action such as archive still runs when let go.
- **The Back key** closes the top layer first (a sheet, a dialog, the menu), then goes back, then asks twice before leaving.
- **Updates** come from a download page or the product's API; the app checks, downloads, verifies and installs (P53, P67, P79). The app's own server reads the page's `latest.json`, so the address of the file never reaches the screen. A new version opens one short dialog (Later or Update); Update opens the update page, one card that does each step. `scripts/release.sh` publishes a release to the page and waits until it is live.
- **Background health** (Profile) lists what can stop the app working while it is closed. Each module that runs in the background brings its own checks (`defineModule({ health })`); on phones whose maker keeps its own auto-start list, one shared card says where to allow it, with Open settings and I allowed it (P119).
- **The app log** records what went wrong on a real phone so it can be followed up (P72). **Everything you build writes to it (P113):** a new feature's PHP uses `AppLog`, its page `useAppLog`, its plugin `AppLogBridge`; not `Log::` (that file is not exported) and not logcat alone. Log starts and ends with counts, every call out with its answer code, every failure with its reason, waits and give-ups; never content. List the lines in the feature's spec and test that the main one lands in the exported log.
- **Your account, users and the organization (P166).** The phone has its own screens for what a user did only on the web: their details, password, two-step verification (set up on the same phone, with the key's Copy and Open in authenticator app), trusted devices, a user's page with Remove from the organization, delegations, My requests and a request's steps, and for Owners and Admins the notification rules, statuses and locations. A button whose action the Owner made wait says "Request to …", as on the web (P161).
- **Create from a picker (P169).** A picker's sheet ends with + New … or + Create "…", as on the web: it closes the picker and opens the module's form as a sheet over the screen, the name filled in and the picker's fixed fields locked; Save picks the new record in that field only. `openForm`, `openRecord` and `linkTo` are the web's names, and records the sync brings call `announceChange`, so what is open refreshes.
- **Send a reset link (P168).** A user's page has Send a reset link above Remove from the organization, for whoever holds `Users.forceResetPassword`, as on the web: not on yourself, disabled with why on a user above your main role, one not joined yet or one without an email. The user waits for a new password, signed out everywhere, until they set it from the emailed link (the web's Set a new password page; it works once, for 7 days).
- **Two-step required (P167).** When the organization requires two-step verification and the user signed in with a password and has no authenticator app, the API answers the organization's requests with 403 `two_step_required`; the app then opens one full screen, without the bottom bar or the menu, to set the app up (the key with Copy and Open in authenticator app, the code, the recovery codes), with only Sign out and Open another organization besides. Google sign-in is never stopped.
- **Errors that reach you (P155).** The product chooses how an error leaves the phone: `manual` (the default, the user exports the log), `ask` (the user agrees once, with a switch in Profile) or `automatic` (Profile says so). Every request writes one line with its request id, which the server keeps, so a phone's error and the server's log can be matched. Never personal content.

Read `docs/phone/PHONE_MODEL.md` (what a phone is, how it moves) and draw the phone prototype before writing phone code.
