# Frontend rules

> Source of truth for every screen built on the kit. In this repository this file is authoritative; the prototype's Rules tab is a snapshot of it. Change a rule only through a new decision (D#) in `docs/architecture/erd_data.py`, in the same PR. Decision numbers point to the ERD decision log.

Every screen is built against these rules. Where code and the prototype disagree on look, the prototype wins (D27).

## How to use these rules

- **Locked**: every module matches exactly. These are correctness fixes or consistency a user would notice. No exceptions without a new decision (D#).
- **Constrained-creative**: pick from an established shape; never invent a new one.
- **Free**: per-module judgement, no standard imposed.
- When unsure which tier applies, choose Locked for anything a user would see as inconsistent between modules, and Free for anything about a module's own data.
- The prototype's Design system page is the visual source of truth (D17). These rules are the behavior source of truth.

## Locked: component library

- `COMPONENTS.md` (generated) lists every component with its specs, props, emits, slots and do/don't. Build screens only from it.
- A control that is not in the library is added to it first: spec and demo on the prototype's Design system page, API in `components_api.json`, then rebuild. Never hand-roll a one-off version inside a page.
- A component's props/emits contract is frozen once another module uses it; extend it, don't change it.

## Locked: app shell

**Navigation**

- Sidebar opened by a hamburger with the word "Menu" under it. On phones it opens as a sheet from the left.
- Menus come from the database (`menus` table). Display modes: dropdown (always accordion), panel, section. Animation follows the mode unless the menu overrides it (D14, D16).
- One permission per child menu. A parent shows if any child shows; an empty parent is hidden (D8).
- **One menu entry is marked** (P180): the closest one. A page with its own entry under a list's address (`/partners/new` beside `/partners`) marks its own, never both.
- Organization switcher and location context sit at the top of the sidebar. Switching plays the curtain and reloads every list.

**Permissions**

- Names are `Module.action`: `list`, `view`, `create`, `edit`, `delete`, plus module verbs such as `Forms.publish`, `Responses.export`, `Users.impersonate` (D28).
- Menus are gated by `Module.list`. Every route and endpoint behind a menu checks the same permission; a hidden menu reached by URL shows the No access page with a Request access button (D12).
- Buttons the user cannot use are hidden, not disabled, unless the reason helps them (then a tooltip says why).
- Effective permission at a location = main role + custom roles here and above + granted − denied; deny wins (D21).

**Top bar (P43)**

- Menu · title on the left; the module search when the page has one; the actions (View as, theme, notifications, account) always at the right edge, on every page. The title truncates first.

**Settings (P42)**

- One page of tabs, `?tab=` in the link: General first, the product's tabs (`SETTINGS_TABS`) in their order, then Notifications and Security last. A product tab is one component of cards; it can need a permission and can ask for the wide (1000px) layout.
- One lock banner and one read-only fieldset for users who cannot manage settings. Fields save as they change. The tab strip wraps from 640px and scrolls in its own row on phones.

**Recent activity (P45)**

- Current organization only; a location page shows its subtree; View as narrows it; session actions appear at once; an empty feed says so.

**Demo clock (P44)**

- Prototype dates come from `TODAY` (a weekday, Mon 12 Oct 2026). Never hard-code today's date in a part.

**Search (D29, D30)**

- The top-bar box follows the page. In a module it searches that module only and filters the list in place through the module's `search` filter, kept in the URL.
- Its last line is always "Search everywhere for ...".
- On a details page it searches the parent module and shows a small dropdown; Enter opens the filtered list.
- On pages with nothing to search the box is hidden.
- On the Dashboard it is global: results grouped by module, top 5 each, each group ending in "See all in X".
- Phones: a search icon expands into a full-width bar with Cancel. Dashboard results open full screen with recent searches.

**Refresh (D32)**

- Every viewable page has Refresh: lists, details, results, dashboard. Tooltip: "Updated 2 min ago".
- Refresh keeps current content on screen, dimmed (`opacity-60`, `pointer-events-none`), until new data arrives. Only a first load with nothing on screen shows a spinner.

**Modals and overlays**

- Every dialog opens through the shared modal host (`useModal().openModal(...)`), never a local `ref(false)`.
- Menus, selects, popovers and tooltips are portalled to `<body>`, fixed-positioned, 8px from screen edges, and flip to stay on screen. Never `absolute` inside a scrolling or overflow-hidden container (D9).
- Every dialog and sheet has a title and a screen-reader description.
- Footer order: Cancel on the left (`outline`), primary on the right. Destructive actions use the `destructive` variant.
- On phones dialogs rise from the bottom; sheets fill the width.

**Forgot password**

- A reset is by code: "Forgot password?" sends a 6-digit code to the email or, for a phone number, by SMS (the answer is the same whether or not an account matches), then the same screen asks for the code, the new password (its rules shown as they are met) and the password again. "Send a new code" replaces the last one. Success goes back to Sign in with a toast; the code alone never resets anything, and nothing waits for a link.

**A link to set a new password (P168)**

- An administrator with `Users.forceResetPassword` (Owner and Admin by default) sends it from a user's page: **Send a reset link** in More actions, right before Remove from the organization, not red (phone: a button in the page's foot, above Remove). Never on yourself; disabled with its reason under it on a user whose main role is above yours, one who has not joined yet, and one with no email.
- A dialog says what happens (signed out on every device, no sign-in until the new password is set from the email, the link works once for 7 days, an earlier link stops working) with Cancel and Send the link. Then the toast "Link sent", the status **Waiting for a new password** on the page and beside the name in Users, and **Send the link again**. While the Owner made it wait: **Request to send a reset link**.
- The link opens **Set a new password**, outside the shell: the new password with its rules met as typed, the same again, Set the new password, then sign in. A used, expired or broken link says which and "Ask your administrator for a new link."
- This link is the administrator's (and "It wasn't me" in a sign-in email); the user's own Forgot password stays a code.

**An organization that requires two-step verification (P167)**

- A new organization starts with Require two-step verification off; Settings › Security says "Users without it are asked to set it up before they can continue." and "N users still need to." Switching it on signs nobody out.
- While it is on, a user who signed in with a password and has no authenticator app meets one full page (phone: one full screen) right after entering the organization, outside the shell: the QR or the key (Copy; on the phone Open in authenticator app), the 6-digit code and Turn on, the recovery codes and I have saved them, then the organization. Only Sign out and Open another organization lead away; no menu, no bottom bar.
- Google sign-in (P146), API keys and View as are never stopped. The server answers the organization's data with 403 `two_step_required` while the step is owed, and the app opens the step whatever asked. Stop using the app is not offered while it is on.

**Page transitions (D13)**

- **Between two pages of the app the menu stays, so only the page changes (P180).** Nothing waits for an animation: the page loads from the press, and the menu and the top bar can be used meanwhile. The page that arrives rises in (10px, 220ms), every time, so users see that they moved.
- **A veil only for a real wait**: when the next page is not there after 120ms, the page being left stays in view under a half transparent veil with "Opening {page}…", over the page only.
- **The curtain is for everything changing**: the first load, in and out of the app (sign-in), another organization, View as. Not between sign-in steps or between tabs inside a page. Its loader text appears only after 300ms.
- Under `prefers-reduced-motion` nothing moves; the veil still shows a wait.
- Curtain colors: bright teal in light mode, deep green in dark mode.
- The product may replace the ring and mark with its own loader (P114, `PRODUCT.loader`): `page` on the curtain into and out of the app, `boot` on the first load and the phone splash. One color (`currentColor`, cut-outs in `var(--cut)`), motion as CSS inside the SVG, still under reduced motion. Never in buttons or inline saves.

**View as (D24, D37)**

- Two read-only modes from the top-bar eye: **a user** (their exact main role, location roles and overrides) or **a role** (main role + optional custom role at a location, no real user). The Roles page also offers "Preview this role".
- A banner shows who or what is being viewed. Everything is read-only, nothing is sent, and every session is written to the audit log.
- The synthetic role-preview user never appears in lists, counts, pickers or approver lists.
- There is no "Act as" (signing in as someone with write access).

## Locked: lists

**Toolbar (D31, P173)**, one line at every width, left to right:

1. Filters, with the active count: `Filters (2)`
2. Clear 2 (only when filters are active)
3. Sort: `Name ↑`
4. Refresh, an icon (spinner while loading)
5. Right side: **View** (the three views, the columns, the row height), **More** (`⋯`), then the primary New button.

- **More** holds what is used now and then, by name: Select many rows (batch mode, P99), Import when the module declares an `import` block (P152: the Upload, Map, Values, Check wizard, then a job), Export, Copy link. Only what the list has and the user may do; nothing to show, no More.
- A new button on a list goes into More unless users press it on most visits. The toolbar never takes a second line.

- Every primary action has an icon and visible text on desktop. On phones the toolbar shows icons with counts, and the New button keeps its text.
- Quick-filter tabs (status) sit under the toolbar on their own scrollable row, above the search field (P40), and stay in sync with the Filters dialog.

**One card, one stack (P39, P40).** Every list that shows rows, on list pages and in details tabs, is one `ListCard`, stacked in this order at every width:

1. Toolbar: Filters, Clear, Sort, Refresh (list pages only) and `#tools` on the left; View, More and the primary create button on the right.
2. Quick tabs, only when the module declares them: one horizontally scrollable row of pills with counts and an edge fade. Never wrapped, never on the search row.
3. Search on its own row: the list's own field, or the top-bar search chip for lists that follow the top bar (P22).
4. Active-filter chips, then an optional summary strip.
5. Column header (unfolded columns only), rows or the empty state, footer.

**Three views of one list (P173).** `ListRows` draws the module's column list in the view the user chose. Columns, search, filters, sort, batch mode and row actions are the same in all three:

- **Full table**: every column, as wide as its longest text. Wider than the card, it scrolls inside the card, never the page; the header, the name and the actions stay in sight (on a phone the header and the name).
  - **One scrollbar (P180)**: on a wide screen a full table that ends its page ends at the foot of the screen, with the paging under it. The rows scroll, the page does not. The height is measured, never a fixed `calc()`; at least 280px, so on a very low window the page scrolls too. A list above other cards, or in a dialog, keeps its own height.
  - **A name takes its whole column** when the table has width to spare; it wraps only when there is none.
- **Fit table**: the columns that fit whole; the others wait behind `+N more` after the line under the name, which opens them under the row as label and value. Many rows can be open at once. It never scrolls sideways.
- **Cards**: one card per record, as many beside each other as fit at 300px. The icon, the name with its badges and, at the right of its line, the status; the line under it and the actions; then two labeled lines and `Show N more`. With a hero, the status (left) and the hero (right edge) have a line of their own.
- **Where it starts**: Cards under 640px, Fit from there up; a module sets another start with `useList({ view })`, a product one for every list (`listView`, P179). The user changes it under **View** in the toolbar.
- **Row height**: comfortable, 61px with the line under the name and 56px without; or compact, one line at 28px (31px with a badge), where the line under the name becomes a column. The user chooses; only a list of plain rows (Permissions) starts compact, with `useList({ compact: true })`. On a phone the line under the name is a column in both heights.
- **One text size**: a value in a cell is the table's size, never `text-xs`; only badges, monospace codes and the line under the name are smaller.
- **Columns panel**: each user ticks the columns to show, orders them by dragging or with the arrows, and chooses the row height. The name is first and locked. Reset brings the module's columns back. A hidden column shows nowhere in the list; the record's page still has it.
- **Remembered per user and per list**: the view (for phones apart), the columns and the row height. They are not in the URL: a copied link opens the same records in the reader's own view.
- **Columns**: exactly one `identity` and at most one `hero` (right-aligned, 600, `tabular-nums`); both always show. Every other column has a `priority` (2 and up); the highest number goes behind `+N more` first, and of equal ones the last. Once a user has ordered the columns, the last ones go first. `fold: 'badge'` is a short code (a record number) drawn as a badge, on a card beside the name. A badge that reads only under its header ("On", "Off") is not one: leave `fold` out, so a card shows it on a labeled line.
- **A `flag` is a notice few rows have** ("Waiting for a new password"): a badge beside the name in every view, never a column and never behind `+N more`.
- **Nothing in a list is cut (P170).** Every text wraps; no `truncate`, ellipsis or line clamp in `ListCard` or the views. A column goes behind `+N more` before its text would break; only a text over 420px wraps, and a long name.
- **A picture grid is a list too (P170).** A list shown as pictures (`"list": "grid"`, P133: `CardGrid`; the Media page, the Media library): each caption's name and sub line wrap (`block break-words`), a long word breaks; no `truncate`, ellipsis or line clamp. A long name makes its card taller; nothing scrolls sideways.
- **Bars keep one line (P170).** The top bar's title and an `AppDialog`'s title (beside the full-screen button) are not lists: they stay on one line and truncate, because the bar has a fixed height with its actions. A confirming dialog's question wraps.
- **No arrow at the end of a row, in any view (P172)**: a press anywhere on the row or card opens the record. The name is its link for the keyboard and for screen readers; in batch mode the tick is a checkbox.
- **A number is never broken over two lines, and no action lies over it (P172)**; on cards the numbers share one right edge.
- Which rows are open is page state, not link state. Header click sorts; the Sort control lists every sortable column, shown or not.
- A module with its own card (Forms) gives `ListRows` a `#card` slot; the tables stay the shared ones.
- Report tables with no identity (Logs, Queue) are not `ListCard`s and may scroll inside their own card. Picture grids (media, delegations) keep the separate `ListToolbar`.

**Filters dialog**

- Fields come from the list endpoint's `filterFields`; the page declares none of its own.
- Simple mode (default): each field uses its natural operator — text contains, select is any of, number/date/boolean equals.
- Advanced switch: an operator picker per field (between, greater/less than, begins/ends with, is empty, is not empty).
- Select filters are multi-select by default. A between with one side empty blocks Apply.
- Field type decides the control (D38): `select` (pills) only for short fixed sets of 10 or fewer, such as status; anything that grows (locations, users, forms, wards) is `select_paginated` and renders a multi API select for its module. Location filters include the locations under the chosen ones by default, with a switch to turn it off; the chip says "and below".
- Apply sends one request and returns to page 1. On phones the dialog is a bottom sheet.

**State and loading**

- Page, per-page, sort and filters live in the URL (`?page=2&sort=name&f[status][operator]=in...`), so any view can be bookmarked or shared and survives a reload. Other query params such as `?tab=` are kept.
- First load with no rows: a centered spinner. Every later fetch keeps rows visible and dimmed.
- Footer: `1–10 of 84`, per-page picker, Previous / Next.

**Shape (prototype wins, D27)**

- A press on a row or card opens the record; its actions menu and `+N more` do their own work and never open it (D10).
- Empty list: centered icon (`size-6`, muted 60%), one specific line ("No forms match."), and Clear filters when filters are active. Never a second New button.
- No horizontal page scroll at 360px, in any view. Only a full table and report tables scroll sideways, inside their own card.

## Locked: details pages

**Header**

- Breadcrumb, then icon tile (or avatar for a user, or the record's picture), title, code and status badge (a `StatusPill` at the header's text size) on one line, meta under it (a document's total there, P133).
- Header buttons, row 1: Refresh, and View full page when shown as a preview. Row 2: the record's actions. Refresh stays a visible button (owner 2026-11-23, P133). Only Edit is promoted to a visible button; delete and rare actions live in the More menu, which hides itself when empty.
- One exception: a module may promote its single defining action beside Edit (Add child on a location, Preview this role on a role). Everything else stays in More (D39).
- That defining action is the page's one primary button; Edit is `outline`. A page without one has no primary button in its header (kit 1.59.0).
- Page widths (P173, P180): `page-wide` (lists, reports) and `page-detail` (a record's page, the dashboard) take the whole width beside the sidebar, and so does a form page of width `lg` or `xl`, so nothing jumps from one page to the next; `page-narrow` is 860px, for reading (help, notifications). Never a page's own `max-w-[…]`.
- The sidebar opens the dropdown that holds the current page, on navigation and on a reload or a shared link; a panel group (System) stays a marked parent (kit 1.59.0).
- The sidebar's list scrolls on its own above the pinned footer and fades at its bottom edge while items sit below the fold (kit 1.60.0). A down arrow opens a group in place; a right arrow pushes the group's own panel (D14).
- Back returns to `?back=` if present, else to the module list. Never browser history.
- Terminal states (closed, cancelled, voided, archived) show a banner explaining why actions are gone and that the record is read-only.

**Tabs**

- Tabs live in `?tab=`, never nested routes, so a tab switch does not refetch the header.
- Tabs switch without the page curtain (D13). On phones the tab strip scrolls sideways.
- Every module has Overview first and History (activity) last. Which tabs sit between is Free.

**Overview**

- Cards of label + value rows, one card per section (Details, Amounts, Links, Dates, Notes, Timeline, or the module's own; six fields or fewer between them merge into one Details card). A row is a faint label and a bright medium-weight value on one line with a hairline under it (P133, amended 2026-11-23); by the card's own width two columns, one, or the label on top on a phone; short values (dates, phones, codes, amounts, links) never wrap; long text and the picture take a full row. On a wide page the Links card stands in a column of its own. Labels carry no icon; the icons by field shape remain for the form and the record's header (`Hash` codes, `CalendarDays` dates, `Banknote` amounts, `MapPin` a location, `UserRound` a user).
- An empty optional field is left out; a required one shows "–"; a section with nothing to show is left out (P133, amends P85).
- A Timeline card (Created, Created by, Updated, Updated by) and both halves of the audit pair are always shown when the API returns them.
- A field that points at another record is a related-record link, never plain text or a raw id.

**Related-record links (P85, amends P39)**

- Every value that points at another record (list cell, overview field, child row, activity line) is a `RecordLink module id`, never plain text or a raw id.
- It is a real link to the full page (`#/{path}/{id}`): a plain click opens the record's details page in the record dialog (P101), on Overview or the link's `tab` (P111, amends P85); a module with no `page` opens its own preview in the side sheet with View full page (keeps `?tab=`, stamps `?back=`); a modifier or middle click opens a new tab. The link's icon is PanelTop ("Open …"); PanelRightOpen ("Preview …") only for the sheet.
- The target comes from the module registry (`defineModule`, P81), never from a hand-kept map.
- Without the module's permission it is plain text with a lock and the reason; empty is "–"; a deleted record keeps its label struck through with Deleted and previews read-only; a missing one says "No longer exists".

**Activity**

- History tab = the shared activity card fed by `/{module}/{uuid}/activity`, paginated, with its own loading state.

**Delete**

- Delete first calls the backend's delete check, which lists what depends on the record.
- A real delete needs the user to type YES before the button enables. Soft-deleted records show a restore banner.

**Roles (D39)**

- Roles is a list + details module like every other. Never a master-detail split view.
- List rows: icon tile (Crown locked, Shield main, ShieldPlus custom), name + description, Main/Custom badge, permission coverage bar with `n/total`, visible menus, holder avatars.
- Details tabs: Overview, Permissions, Menus, Users, History. Permission and menu ticks save on change; read-only users see the same screen with disabled controls and a one-line reason.
- Main roles: name fixed, never deleted. Custom roles: created from the list (optionally copying another role once), renamed in Edit, deleted only when nobody holds them.

**Staged edits and leaving (D42)**

- Editors that change many switches at once (role permissions, menus) stage changes. A sticky bar at the bottom shows the diff (+n / −n), who it affects, Discard and Save.
- Leaving a page with staged changes asks Stay / Discard and leave / Save and leave. The guard covers every in-app navigation and the browser's close/reload prompt.


**Tabs that show records (P39)**

- The tab is the module's own list with a scope (`useList({ scope: () => ({ fieldKey: parentId }) })`); never a second hand-built table.
- Rows are locked to the parent (no removable chip); the parent's filter field, column and search are removed; quick tabs count within the scope.
- The tab has its own search box in the card; the top bar keeps searching the parent module (P22). No Refresh and no context line in the tab.
- Rows open the record's preview (P26). Export downloads exactly the rows shown, with the parent in the file name and without the parent column.
- The create button opens the normal form with the parent shown read-only (`LockedField`), only when the parent allows it.
- Page-level tabs that show records (e.g. History / Waiting) follow the same pattern: Waiting is the same list scoped to its status.
- The tab, search, sort and filters are in the link (`?tab=users&q=…&f[from][op]=in…`); a tab change is a new history entry, a filter change is not.
## Locked: forms and fields

**Fields**

- Label above, help text under, error under that in `text-xs text-destructive`. No error summary box at the top.
- A field with an error draws its control with the destructive border and `aria-invalid`, described by the message (`aria-describedby`); never `role="alert"` (P151). Use the kit's `Field`.
- Required: a CSS asterisk on the label (`after:content-['*']`), never a literal `*` in the text.
- A quarter grid (P133, amended): label on top, each field spans 1–4 quarters (default 2; long text, files and lines 4; the spec's `span` overrides); halves on a tablet, one column on a phone; headed groups by section on long forms. Required fields first in their section; every field has a visible label, dates too.
- A field the system fills (`fill`: the signed-in user, a workflow action, the server) is never in a form; it shows on the Overview.
- A short fixed list is a choice (Select; OptionPick on the phone), never free text.
- On the phone (P154), money is typed on the amount pad (AmountField), never the system keyboard; a step that moves money or cannot be put back is confirmed by pressing and holding (HoldBtn), and a tap, a key or a screen reader opens its yes-or-no dialog instead; a swipe that approves, declines or pays only opens its sheet (SwipeRow `decides`).
- On the phone (P155), an error is sent only as the product's mode allows (`manual`, `ask`, `automatic`), and a report or a request's log line never holds personal content, a body, a query or a record's id.
- No native pickers, anywhere: no `<select>`, `<input type=file>`, `type=date|time`. Use Select, API select, Date picker, Time, File picker (File drop for a file read in the browser, never uploaded).
- Create and edit share one form modal. Edit seeds itself from the record before it is shown.

**Drafts (D33)**

- Every create and edit form autosaves to the server every 4 seconds of idle time, so work survives a closed tab and resumes on another device.
- The dialog footer shows the state next to Cancel: `Saving…`, `Draft saved 12:41`, or `Couldn't save draft` (announced once).
- Create: several drafts per form; a banner "You have 2 drafts" opens a picker to resume or delete one.
- Edit: one draft per record; a banner "You have unsaved changes from 2 hours ago" with Discard and Restore. Autosave pauses until the banner is answered.
- Closing saves the draft; a successful save deletes it; a failed save keeps it.
- A form changed back to how it started drops its draft.
- Never stored: passwords, tokens, OTPs. Files are stored as media ids (see File picker).
- Never in action wizards or one-shot dialogs.
- "My drafts" in the user menu lists every draft across modules, newest first, with Resume and Delete.

**File picker**

- One component for single and multiple files. Two sources: Upload (drag and drop, browse, paste an image) and Media library (search and pick existing files).
- Limits are shown before choosing: allowed types, max size, max files.
- Each file shows a thumbnail or type icon, name, size, a progress bar, Cancel while uploading, Retry and the reason on failure.
- Uploads go to the Media module immediately and the field holds `media_id`s. Unattached media older than 24 hours is cleaned by a scheduled job.
- Existing files show with View, Download and Remove. Images open in a preview.
- Phones: Upload offers Camera and Files; the library opens full screen.

**API select (D36)**

- Backed by `GET /select/{module}?search=&page=|after=&per_page=20&filter[k]=v&exclude[]=&ids[]=` → `{ data, selected, meta: { has_more, next_cursor? } }`.
- Paging is mixed: `page=` for small tables, an opaque `after=` cursor for big or busy ones (wards, items, respondents). The module declares which. The client trusts `has_more`; no totals.
- The next page loads when an end marker scrolls into view (120px early), with a "Loading more…" row and Retry if it fails.
- Search from 2 letters, 300ms after typing stops. A new search cancels the previous request. Results rank exact, then starts-with, then contains.
- Selected labels come from three layers: (a) view endpoints return every foreign key as `{ id, label, sub }` and the form passes it as `selected-options`; (b) anything still missing goes into one batched `ids[]` lookup per module per tick, across every picker on the page; (c) every label lands in a shared label store.
- Current choices are pinned under "Selected" on page 1 and excluded from later pages.
- A chosen value that is archived shows grayed with "(archived)"; one the user cannot see shows a lock and "Restricted record"; a deleted one shows "Deleted record". A warning sits under the field. Values are never cleared silently.
- With nothing to choose, the picker says so: "No locations yet" with an empty search, "No locations match \"aru\"" only once words are typed.
- Results for the same module, filters and search are cached for 60 seconds: reopening shows them at once and refreshes in the background.
- Pickers open as a dialog (P157, the default): the middle of the screen, the bottom on phones, with the search focused, Clear and Save. Several choices are one change, made by Save, and closing it any other way changes nothing; the footer counts them ("20 selected", with Show selected to list them alone) and never grows; one choice is saved on the click. A product may choose the list under the field instead (`apiSelectDefaults.presentation = 'popover'`, set once before the app mounts): a popover on desktop, a bottom sheet on phones, each choice saved as it is made. A picker differs with its own `presentation` only for a reason.
- Create from a picker (P169): a fixed row at the foot of the picker panel, just above Clear and Save (dialog, list and the phone's sheet), never scrolled away and shown whether or not anything matched: **+ New {noun}** with nothing typed, **+ Create "{text}"** with text typed. It is the last stop in the arrow order, so Enter on a result still picks the result. Only for a user with the create form's permission (the server checks again on Save); never while viewing as someone; never for users. It opens the module's create form with `openForm(…, { after: 'pick' })` on top of the first form, the text in its name field (`nameField`, default `name`). In the dialog the picker closes first and the focus comes back to the field. One level deep: a form opened from a picker has no create row in its pickers.
- The create belongs to the one field that asked, by a handle the picker holds (the form on top), never "the latest record": after Save only that field picks the new record (added to the choices when several); other pickers of the module only see it in their lists. The form underneath keeps every value as typed: it is not refreshed or reset. Closing the form on top without saving, or a create that waits for approval (a message says the request was sent), leaves the field as it was; a refusal keeps the form on top open with why.
- A picker that filters states the fields a record made from it is fixed to (`createLock`: the status, the location, the parent it follows), never guessed from the filters; a filter that can't be a fixed field means no create row. `create: false` switches the row off, `create: 'suppliers.create'` names another form, and a form's own `@create` handler wins.

**Rich text (WYSIWYG)**

- Tiptap (Vue 3, headless) styled with our tokens.
- Toolbar: paragraph/H2/H3, bold, italic, underline, link, bulleted and numbered list, quote, clear formatting; image only through the File picker.
- A form whose record has photos may give them to the editor (`photos`, off otherwise): **Photo in the text** puts a link with the photo's words where it goes. The photo itself shows only when the text is read, in that place. A photo is in a text once: putting it in again moves it. Taking the photo away takes its link with it; deleting the link leaves the photo.
- Markdown shortcuts work (`**`, `-`, `1.`, `>`). Paste is cleaned to the same allowlist.
- Output is HTML, sanitised again on the server with the same allowlist (`HtmlSanitizerService`).
- Character count when the field has a limit. On phones the toolbar scrolls sideways and sticks above the keyboard.

**Action wizards**

- `Stepper` inside a dialog. Footer: Cancel, Back, Next, then the real action on the last step.
- The last step is a read-only review with a confirmation checkbox that gates the action.
- A validation error jumps back to the step that owns the field. No drafts.

## Locked: approvals (D25, D34)

- Any action can be put behind an approval workflow. The UI checks for an active workflow before doing the action and offers "Request to …" instead.
- Steps run in order; each step lists who may approve (custom role at the request's location or above, main role, permission or user), Any or All, and how many approvals it needs.
- Approvers are resolved at the request's location chain. If nobody qualifies, the step escalates to owners and admins and says so.
- The request page always shows, for the current step, who can act and why ("Branch supervisor at Arusha Branch").
- A requester never approves their own request. A rejection needs a reason; an approval comment is optional.
- Acting under a delegation is labelled on the decision ("by Hamisi, delegated") and on the request page.
- Approved, rejected and cancelled requests show a banner explaining the outcome and that the request is read-only.
- The editor previews who each step would go to at a chosen location and warns when fewer users qualify than the step needs.
- Capacity rule (D40): a step needing 2+ approvals needs required + 1 users who can approve; the editor shows an inline error, Save stays disabled and the workflow can't be switched on. Existing failing workflows show a "Can't be met" badge; a short step adds the Owner, and an Owner completes a step that already has every approval it can get.
- What an approved or rejected request does belongs to its action (P107): `ACTIONS[action].apply(req)` / `.reject(req)`, set by the module from its own code. The approvals engine never names a product's records; in the app the module's approval handler does the work on the server.
- The gate is given the record's owning location and an optional note: `approvalGate(action, { kind, id, label, meta?, loc, note? }, run)`, `approvalNeeded(action, loc)` (P108). The route is chosen at that location; the engine never looks the record up in a module's table. New request picks the record from the action's `pick` source.
- Gated actions (D41): when a workflow applies, the action button opens "This needs approval" (subject, route preview, note) instead of running. Labels change to say so ("Request another attempt"), menus show a disabled "Needs approval first" row, and an open request for the same subject shows its number instead of a second request.
- Notifications (D43): the workflow editor has a Notifications block (channel chips, in-app locked on; event switches; reminder every N hours up to M). Each step can override channels and mark them required. The request page has a Notifications tab: one row per user and event with a chip per channel, crossed out with the reason when skipped. Users manage their own email/SMS/push in Notification settings (user menu); in-app can't be turned off.
- Email and quiet hours (D44): approval emails link to the request; nobody decides from an email. SMS and push inside the org's quiet hours (Settings, default 20:00–07:00 EAT) show as held (amber chip with the release time); required steps ignore quiet hours.

## Motion (P116)

Motion answers what just happened: something arrived, left, moved, changed or was refused. The shared pieces are in `COMPONENTS.md` (Num, Collapse, TabPanel, Meter) and the helpers below; the Design system page's Motion tab shows each one.

**Locked**

- One token set: `--dur-fast` 120ms, `--dur-base` 180ms, `--dur-slow` 280ms, `--ease-standard`, `--ease-exit`. No other durations or curves in a component; exits are faster than entrances and use `--ease-exit`.
- Dialogs and sheets animate **in and out**; nothing that leaves vanishes. Below 640px a dialog slides up from the bottom.
- Lists move only for a change in the same query: first load (rise, 30ms stagger, first 8 rows), a new row (highlight once), a changed row after Refresh (flash once), a deleted row (collapse). **A changed filter, sort, search or scope moves nothing.** Always through `useListMotion` in `ListRows`.
- A refused submit focuses the first field with an error and shakes it once (`motionInvalid`); error text slides down.
- Every percentage bar is a `Meter`; every changing number in a KPI, count or total is a `Num`; every Highcharts chart takes `chartMotion()` (through `loadHighcharts`). Data draws in on first view (`useDrawIn`) and on a real change of value, never on a re-render, never behind the page curtain.
- `prefers-reduced-motion`: everything off, values shown at once, nothing shakes, staggers or tweens, and everything still works. Waits that hold an element while it leaves use `motionMs()`, which is 0 then.
- Nothing loops (spinners aside); nothing moves on hover beyond color.

**Constrained-creative**: stagger caps (8 rows, 12 bars), which numbers tween on a page (KPIs, counts and totals that change; not every figure), a module's own chart types through `chartMotion`.

**Free**: none. A motion a module needs that is not here is a new piece in the library first.

## Locked: visual

shadcn-vue components and Tailwind with semantic tokens only; never a raw hex or gray class in a component. Values come from the prototype's Design system page (D17).

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--primary`, `--ring`, `--primary-foreground` | the organization's accent (product default: teal `174 72% 26%`) | derived (teal `170 62% 46%`) | Primary buttons, links, focus, active controls. Set by `applyAccent` from the organization's brand color (P41, P46), never by hand |
| Neutrals | zinc scale | zinc scale | Background, cards, borders, muted text |
| `--warning` / `--destructive` | semantic | semantic | Approaching a limit / errors and danger |
| Chart c1–c5 | #14937f #d06d0a #2f6fe0 #d6456a #7c5ad8 | #1f9e89 #c97514 #4c82e8 #dc5577 #8f73e3 | Charts only, max 5 series then Other (#94a3b8 / #64748b) |
| `--curtain`, `--curtain-fg` | derived from the accent (teal: `170 62% 46%`, dark text) | derived (teal: `166 58% 13%`, light text) | Page transition only; at least 6:1 |
| Form accent | per form | per form | A form's own brand color, which an organization may override |

- **Brand color (P46)**: the organization picks a preset or any hex; everything else is derived and checked (button text ≥ 4.5:1, primary vs page ≥ 3:1, curtain ≥ 6:1, both themes). Nothing but primary, ring, the curtain and the org badge follows it: never status, chart, background or border colors. Components never read the accent value; they use `primary` (or `.acc-chip` + `accChip()` for another organization's color, e.g. the switcher).
- **Product identity (P48)**: name, mark (`BrandMark`), sign-in headline, points and art come from the product config only; the shell never hard-codes a product's icon, words or picture. The mark is a 24×24 SVG in `currentColor`. Where the form is, what is behind it, the product's line drawing, its wide logo and the size of its mark are the product's choice among the kit's (P181).
- **Back (P49)**: every record page starts its breadcrumb with `BackButton`: to the screen the user came from (record, tab and list view kept), else the record's list. Never only the browser's back.
- **Row actions (P50)**: on tight rows (phones) a row's actions sit at the right, level with the title, while the identity keeps 140px; otherwise (a labelled button, buttons beside a hero) they wait behind one ⋮ in the same place (amended 1.58.0: a line of their own made a phone row about 110px).
- **No connection (P51)**: a page with no answer shows `ConnectionNotice variant="page"`, never empty lists or zero totals; a loaded page keeps its figures under `variant="banner"`. Recovery is automatic; nothing is queued.
- **Phone app (P51–P70)**: see "Locked: the phone app" below; its pieces are the Phone section of `COMPONENTS.md`.
- **Type**: Geist. Page title `text-xl font-semibold` (`text-2xl` from `sm`), body `text-sm`, meta `text-xs`, group labels `text-[11px]` uppercase semibold, KPI numbers `text-2xl` with tabular figures, codes and permission names in mono `text-xs`.
- **Spacing**: `gap-4` between sections and fields, `p-4` card padding (`p-3.5` for KPI tiles), `gap-1.5` inside a label/input/error stack, `gap-2` between inline items.
- **Radius**: `rounded-md` controls, `rounded-lg` dialogs and popovers, `rounded-xl` cards, `rounded-full` pills and avatars.
- **Icons**: Lucide, `size-4` next to text, `size-6` for empty states. Same field shape, same icon everywhere.
- **Status**: short badges or pills with a dot; color never carries meaning alone (always a word).
- **Workflow status (P47)**: a pill reads its label and tone from the workflow's lookup table (`StatusPill workflow="request" :code="r.status"`). Code, filters, quick tabs and sort compare the `code`, never the label; tone is one of muted, info, wait, warn, live, ok, bad, off and maps to tokens (`ok` = `--success`, `wait`/`warn` = `--warning`, `bad` = `--destructive`, `live` pulses). Quick tabs, filter options and lane order follow the table's `sort_order`. An unknown code shows as a muted pill with the raw code.
- **Motion**: cards rise in with a 40–60ms stagger, sparklines draw in, bars grow from the left; 150–250ms for UI transitions. Everything decorative stops under `prefers-reduced-motion`.
- **Dark mode**: every screen is checked in light and dark before merging. Theme choice: Light, Dark, System.
- **Responsive**: built and checked at 360, 390, 768, 1280px. Grid children get `min-w-0`; no horizontal page scroll; tap targets at least 40px on phones; safe-area insets respected.
- **i18n**: every user-facing string goes through `t()`, with English and Swahili keys added together.

## Locked: the phone app (P51–P70)

The phone app is the web shell inside a product's Android app (NativePHP web view). A phone is a device that moves; every movement has one rule (`docs/phone/PHONE_MODEL.md`). Components: the **Phone** section of `COMPONENTS.md`.

- **Header (P56)**: below 640px only the menu, the title, search and the avatar. Notifications, View as and the theme are in the avatar menu; a dot on the avatar means unread.
- **Boot and session (P57)**: keep the stored session; validate it only with a network; no network opens read-only on the last data. A 401 shows Session ended; a lost signal never does. The token is in secure storage and no secret ships in the web bundle. Sign out wipes drafts and caches of that phone.
- **Lifecycle (P58)**: to the background: stop polls, save the open form; to the foreground: refresh what is on screen, recheck the session, the update and the network, show "Updated just now"; killed: reopen where they were with their draft back. Coming back from the system (installer, Settings, share, call) re-reads state; never a timer.
- **Connectivity (P51, P59)**: the phone's network state and failed calls drive No connection; a loaded page keeps its figures with how old they are; every request has a timeout; reads retry, writes are never retried by the app.
- **Uncertain writes (P60)**: never replay a write automatically; disable the action while it runs; money and stock writes carry an Idempotency-Key; after an uncertain failure keep the form and say "Check recent <records> before you try again."
- **Refused saves (P182)**: a 403 with a `reason` and a `message` is told by the API client, once, as a toast ("Nothing was changed" and the message); the form stays open and never says "Try again". A background write (draft, read mark, sync) is marked quiet and says nothing.
- **Back (P52, P61)**: close the top layer in order (scan, action sheet, dialog or sheet, menu or sidebar, picker), then history, then press twice on the first screen; on a forced screen Back does nothing; auth redirects replace.
- **Safe areas and keyboard (P62)**: `--sa-*` from the injected inset with `env()` behind; everything fixed to an edge adds its inset; never assume the view shrinks with the keyboard (P71: Android 10 lays it on top; Android 15 and 16 shrink only the visual viewport and scroll it, so the app frame follows the visual viewport and the lift is only what the keyboard still covers); the focused field scrolls into view by its nearest edge; the primary action sits in a BottomBar.
- **Permissions (P54, P63)**: ask at the moment of need, reason first, say what still works without it; never block on the answer; denied for good offers Open Settings and the fallback.
- **Phone actions (P64)**: phone numbers open the Action sheet (Call, WhatsApp, SMS, Copy); Scan always offers Type the code; printing uses a remembered, chosen Bluetooth printer.
- **Lock (P65)**: an organization setting, off by default; locks after time away and after a kill; fingerprint, then PIN; the system in front for our request is not "away".
- **Notifications and links (P66)**: register after sign-in, re-register on rotation, unregister before sign-out; a tap opens the record.
- **Updates (P53, P67, P79)**: compare the installed integer version code; never read a cached answer; resumable, verified download; the forced screen cannot be left. From a download page (P79): the app's own server reads the feed (`/api/native/update/*`), so the APK address and hash never reach the interface; the offer is one short dialog ("<product> X is ready", summary and size, Later and Update side by side), registered in every data mode, Later kept per version code; the update page is one card (facts, changes, one button per step, the Play Protect hint, a privacy line); the required screen in feed mode never speaks of a server and says "needs build N or newer".
- **Background health (P119)**: a module whose work runs with the app closed supplies its checks with `defineModule({ health })`; the screen knows no plugin. Each check says what it is now in words and offers the one action that fixes it; it re-reads on return (visibility and window focus). Auto-start is the one shared card (the maker's path, Open settings, I allowed it, Not allowed? Ask again; proven, confirmed, disproven or blocked; the answer kept per build). The reminders' checks appear only when a module has reminders.
- **Open-source licenses (P162)**: the last row of Profile › This phone; the build makes the list with each package's own license text, and the page opens with no signal.
- **The account, users and organization (P166)**: the phone does them with its own screens, never a web page: Your details and Password as sheets (a new email or phone confirmed by a 6-digit code), two-step set up on the same phone (Copy, Open in authenticator app; a QR only for another device), Trusted devices, a user's page, Waiting for you with My requests and a request's page, Delegations, Notification rules, Statuses and Locations. What waits for approval says "Request to …" and a toast says who decides.
- **The colored top (P163)**: only Home, Profile, the menu's head, sign-in and a record's card use `--top`, a deep shade made from the accent; text on it is white, and never a color of its own is written for it.
- **Alerts (P187)**: the last place in the bottom bar, or, when the product's modules fill all three places, a bell with the unread count at the top of Home; the product chooses once, never both.
- **The first screen and messages (P120)**: a module that says `home: true` owns the first screen (the platform Home steps aside; one module at most). A swipe on a row is a shortcut for an action that is also in the row's long-press menu. A step that can be put back takes Undo on its toast (5 s), not a confirmation. First run asks one thing at a time with its reason, skips what is done, and lets each step wait except the one the app cannot work without. A sent message has one state (Sending, Sent, Delivered, Not sent with Retry); the composer counts characters and SMS parts and offers the SIM only on a two-SIM phone.
- **A hidden space (P121)**: no menu, setting or notification shows it; search tries every query as its passphrase first at the same cost, and a wrong one is an ordinary search; it locks on leaving its pages, in the background and when idle; setup comes at the first action that needs it and that action runs after; the recovery key is shown once; Android backup is off in a product that has one. A question with one choice is a `ChoiceSheet`; a message's times are `MessageDetails`.
- **Releases (P68)**: signing key outside the repo and the app; channels with their own id, name and badge; version code read from the APK; plugins shared, never forked.
- **Debugging and tests (P69, P70)**: web debugging off in release builds; a checklist per movement; a harness that drives a real web view.
- **Lists never cut text (P170)**: in the phone app's lists, a row's name, sub line, badges and amounts wrap instead of ending in "…", and a long word breaks where it must; no `truncate` or line clamp in a row, so a notification's body and a guide's summary show whole. Nothing scrolls sideways. A picture grid is a list too: a `PhotoGrid`'s captions and the Till's tiles wrap their name and sub line (`block break-words`), never truncate or clamp. **Bars keep one line**: the top bar's title (56px, with Menu or Back, Search and the profile beside it; the Till's the same) and a sheet's title and sub line (beside Close) stay on one line and truncate. A confirming dialog's question and a record card's name are not bars and wrap.
- Sizes: phone pieces use 48px buttons, 52px rows, 56px keys; the web shell's own controls keep the sizes they are drawn at.

## Locked: modules and code structure (P80–P90)

Guide: `docs/architecture/MODULES.md`.

- **A module owns its files (P80)**: `api/app/Modules/{Tier}/{Group}/{Module}/`, `web/src/modules/{module}/` and, for the modules the phone shows, `phone/ui/src/modules/{module}/`. Each app's `src/` has `app/`, `components/`, `modules/`.
- **The phone app is its own app (P93)**: crafted for a phone (`phone/` with its own Laravel for the phone's work and its own interface in `ui/`); it shares nothing with the web app: no screens, components, layouts or package (P140), and owns its own copy of the API client. Nothing about a module lives outside its folder; file names say what they do.
- **One manifest, found by glob (P81, P82)**: `module.json` on the API, `defineModule()` in `module.ts` on web and phone. No central registry, menu file or picker trait. Adding a module is adding a folder.
- **One service per operation, container instances (P83)**: `{Module}{Op}Service`, `execute → validateData → process`; models take only validated data plus server fields.
- **Actions declared once (P84)**: service + route + `{Module}.{action}` + button placement + form type in one manifest entry.
- **A product registry (P110)**: the product's permission catalog, role defaults and detail pages are declared once (`web/src/product/registry.ts`; the prototype's `parts_product.js`) and loaded before the shell; the shell's files name no product route, permission or role.
- **The main roles offered (P183)**: both apps ask the server which main roles a user may be given, their names and the one an invitation starts with; no screen keeps its own list. A product may leave Editor or Viewer out; a user who holds one keeps it.
- **Trash (P184)**: after one record is restored a dialog offers its own page (Open, or Stay in Trash); a refused restore shows the server's reason; a row whose module keeps it until deleted says "Kept until deleted" and Empty trash leaves it. Nothing about one module is drawn in Trash.
- **Related records are links (P85)** and **child tabs are the child's scoped list (P86)**.
- **List contract (P87)** and **API shape (P88)**: see the backend contract below.
- **Strict TypeScript (P89)**; **every convention has a test (P90)**.

## Locked: the phone app's data modes (P102)

- Phone screens read and write through the data layer (`list / view / save / delete / action`) only; they never call the API or the local Laravel directly, so the mode can change without touching a screen.
- Sync mode: every change has a key; a 409 shows mine and theirs and keeps mine as a draft; refused changes are listed with why; signing out with changes waiting asks first.
- On-the-phone mode has backups instead of a server; no signal bar.

## Locked: forms with settings and AppDialog (P100)

- Open a form with `openForm('locations.create', ctx)`, never by building a one-off dialog. It opens on top of whatever is open, a form included (P169); the link holds the first form, and a form opened from a picker is out of the link and has no Open full page. Prefill, lock, hide and disable come from the context; the server checks the context and rejects a changed locked or hidden field (422). The phone app does the same in its own sheet (P153): the phone's copy checks a lock when there is no server, and in sync the server checks the settings again when the create arrives.
- Declare the permission that opens a form (`perm` in `defineForm`); without it, or while viewing as someone, the form does not open.
- A document with lines, a form of several sections, or one that replaces a page of an older system declares `opens: 'page'` (P174): `openForm` goes to its page at `/<module>/create`, with the settings in the address. Callers use the same `openForm`; from a picker it is still a dialog. A form of a few fields stays a dialog.
- A form never draws its own buttons: it gives them to its host with `useDialogFooter`, so it works in a dialog and as a page.
- Closing a changed form saves its draft at once; if that fails the form stays open. Never close a changed form without a draft or the user's explicit "Close without saving".
- Save as draft (a record with the status Draft) is a workflow button, not the autosaved draft.

## Locked: changes refresh what is open (P169)

- Every save, create, edit, delete or restore, a decided approval and a carried-out request call `announceChange({ module, id, change: 'created' | 'updated' | 'deleted' })`. On the phone, the records the sync brings are announced too.
- Every open list, record page, record dialog and picker listens with `onChange(module, handler)` and refreshes quietly, keeping its scroll, selection, open tab and filters; the counts in the menu and in tabs update too. Never ask the user to press Refresh after something on top saved.
- A module that belongs to another names it (`refreshes` in `defineModule`), so a change to it refreshes the open parent.
- The signal refreshes lists and record pages, never the values of an open form. A form with unsaved changes whose record changed says so in a short note and keeps the user's values; Save keeps the version check (409).
- Other tabs of the same app hear it (BroadcastChannel), for the same user and organization only.

## Locked: notifications (P97)

- A notification names who it is for, the record it is about, and the permission when it is not the record's own. The bell and the Inbox draw the one list the server returns for this user; never add lines or a number of your own to the count.

## Locked: batch mode (P99)

- No tick boxes until the user turns batch mode on (Batch, or a long press on a phone). Lists with bulk actions use `useBatch`; never add tick boxes by hand.
- "All N that match" sends the filter, not the ids. Changing the filters or search clears the ticks.
- Up to 100 rows run at once with a done/skipped result; more, or all that match, run as a background job. Destructive actions confirm; deletes need YES.

## Locked: tabs and record dialogs (P101)

- To show another record (on Overview) or one of its tabs without leaving the page, use `RecordLink` (with `tab` for a tab, P111), or `openRecord(module, id, tab?)`. Never copy the tab's content into another module.
- A link to a form or a record (a notification, an email, a button) is built with `linkTo({ form, … })` or `linkTo({ record, id, tab })` (P169): P100's `?form=` and P101's `?open=`, never by hand.
- Every module with a details page declares its `tabs` and its `page` in `defineModule`; the page draws one tab when given `embedId`.
- Ask the module's permission before looking the record up, and declare `sees(id)` when a user sees only some records: one outside their reach and one that does not exist get the same words.
- Dialogs go through AppDialog only (`openDialog`): they stack, each at its own size; the footer has Close on the left; there is no × and clicking outside does nothing; Esc and Back close the top one.
- Tabs move with ← → Home End, scroll with a More menu when they don't fit, and a link to a hidden tab falls back to the first with a toast.

## Locked: the user guide (P98)

- **On the phone (P165)**: only articles with a `## On the phone` section, with the phone's steps and pictures, built into the app; Profile › Help and guides and the menu's foot; no "How do I…" on the phone.

- Every task a user does on a screen has an article in `docs/help/articles/`, and the screen is in its `screens:` so How do I… offers it.
- Pictures are never drawn by hand: write the shot spec and run `tools/help/build.js`. A marker points at a selector a user would recognize (a label, an aria-label), not at a position.
- Changing a screen changes its articles in the same pull request (or the commit says `Help: no change` and why).
- **Pictures have their own track (P171)**: a feature's pull request never retakes them. `shots/index.json` records what each was taken from; `build.js --check` lists the ones out of date or missing without failing, and a Help pictures pull request retakes them (`--shots --only-stale`, or by name: `--only <article>`, `--only <article>-<number>`, `--module <name>`), never the whole set. A changed shared component lists no picture; one line says shared parts changed. A shot with no picture yet shows "The picture for this step is coming." in the user's language, never a broken image.
- Give every control a name (text or aria-label): the guide, tests and screen readers all find it by that name.

## Locked: reports (P96)

- A report is a list page: the toolbar is Filters, Sort, Refresh, then Export; quick tabs, search and chips as on every list.
- **A report opens on its chart and its table, with no settings on the page (P185)**. Everything that shapes it is in one panel behind **Chart and table**: Chart, Table, Saved views. Changes show at once. Beside the report from 1024px, where it stays while the page scrolls; from the bottom below that, with the page behind it not dimmed.
- A line above the chart says what it shows; grouping shows as a chip; **Save** appears when anything a saved view keeps has changed, filters and sort too. Another user's view is never overwritten.
- A report names its own quick-tab field (`quick`) and its sorts (`sorts`); without them it has no quick tabs and sorts by its date and number fields (P109). The report page never names a report's field.
- A report table may scroll both ways inside its card; its header row, pinned columns and totals row always stay put.
- The totals row is for the rows shown; the aggregate strip (a switch) is for every row the filters match, computed by the server.
- Charts are Highcharts only, loaded on report pages, in the kit's chart colors; chart pictures and data are made in the browser; table exports run as background jobs.

## Locked: background work (P95)

- Anything that may take more than a few seconds (export, report, import, big bulk action) starts a job: the button says "We'll let you know when it is ready" and never blocks the page.
- When it ends, a notification opens its job page: what was asked, progress, the result (Download, the first rows, rows, days kept), errors in plain words, Run again, Cancel.
- My exports and reports (avatar menu) lists the user's runs; Queue lists everyone's.
- An import (P152) is a wizard before its job, in one dialog: **Upload** (CSV or Excel, refused over the row limit with its count; a template), **Map** (each column to a field or Don't import; a required field left unmapped blocks Next; the last mapping kept), **Values** (each unresolved value once with its row count; a name matching two records is never guessed), **Check** (a dry run: new, existing, wrong; If it exists, If a row is wrong). Its job page gives back the rows that did not go in, with a Why column.

## Locked: system screens (P97)

- Logs, Queue, Scheduled tasks, Trash, Notifications and Permissions are core screens built as in the prototype (`parts_system.js`): list pages with details sheets, tabs in `?tab=`.
- Nothing personal is written to a log (no passwords, tokens or form answers); activity entries link to their records.
- Logs has an Archives tab (P156): one row per log and month, with Download, the histories of Queue and Scheduled tasks among them (P158). No screen deletes a log entry or an archive, and a record's History never says it is cut off.
- Destructive actions (delete a job, delete for good, empty trash) use the delete check and the YES gate.
- Announcements live in Notifications (no separate Broadcasts module).

## Locked: documents with lines (P115)

- Header and lines are one form, one draft, one save (P26). Lines are editable only while the document is a draft; after that the Lines tab is read-only (View only) and says why.
- `DocLines` shows the lines as a list that never holds inputs: a row per line (columns when it fits, a card per line when not; measured on the component, P40). The row opens View; each row has View, Edit and Delete.
- What is chosen by more than its name (a batch, its expiry, what is left) is picked first from the product's own list: `picker` on `DocLines`, then the same line form (P175). The product's own fields go in `lineFields` and the slots. Never a second line editor.
- Money on a document (its lines, their view and form, the totals) and in a report shows no decimals when it is whole and two otherwise, never rounded to a whole amount, so the lines add up to the total on the page. On a narrow list a line's name wraps beside its amount (P177).
- Every quantity, price and amount a user types is a `NumberInput` (P176): commas while typing, read right when typed with them, plain digits in the value. A product that scans barcodes gives `refuse` (`refuseQty` on `DocLines`), so a barcode scanned into a quantity never becomes one. No limit is made up for a quantity: only a rule of the business limits it. On the phone's quantity sheet an item sold by weight or length has `parts: true` and takes 2.5; no field ever drops the point and joins the digits.
- Many new records in one save, each typed in full, use `EntryRows`: fields on the page, all saved or none, each error with its row (P175). Never for a document's lines.
- Every change happens in a modal: Add a line and Edit share one line form (item on Add, quantity, unit price, discount, VAT, live line total); field errors show in the form. The same item added again adds to its line, and the form says so first.
- Delete asks once in a small dialog naming the line (Keep it / Delete line). No YES gate: the line is an unsaved change of the document.
- Unit price comes from the product's price resolution; overriding needs a permission and the line shows it changed. Totals sit under the list; the server recomputes on save and wins (409 on a difference, P88).
- Lots (`lots: true`) are picked in the line form, oldest first (FIFO), changeable; the list shows "n of m picked"; stock actions refuse lines not fully picked.
- Document forms open as a page (P174): `width: 'xl'` when priced, `'lg'` for quantities only. From a picker they are an AppDialog of the same size (P100). `DocFlow` and `DocTrail` sit at the top of the Overview.
- Prices including VAT (`pricesIncludeVat`, sale and purchase; off by default): the price entered includes VAT and its field says so, with the excl. figure live; the list shows the unit price excl. and incl. VAT; VAT per line = total × rate / (100 + rate), total and VAT each rounded to 2 decimals (half away from zero), excl. = total − VAT; totals read subtotal excl. VAT, VAT, total incl. VAT; the server uses the same rule and wins. Never add VAT on top of an inclusive price.
- VAT beside the amount (`vatBeside`, prices before VAT): a line shows its amount before VAT and its own VAT, never the two added together; the totals read total before VAT, VAT, total. A business that charges no VAT uses `noVat`: the word VAT appears nowhere on its documents.
- On a phone, Add a line opens `ItemCatalog`: a tap opens `QtySheet` (large quantity, − / +, +10 to +100, line total, Add / Update / Remove; limits by stock and by a money ceiling, and it says which limit stopped it); `LinesBar` opens the lines. Lines, draft, save and server rules are the same.

## Locked: the phone on another backend (P117)

- The phone reaches its API only through the adapter (`backend()`): headers, sign-in and the code step, password reset by code, profile, organizations, menu, lists (P87), errors (`check`, P88), and P102's connected data layer. No store, composable or screen calls the HTTP client with a path of its own; the convention test fails on it.
- The default adapter is the kit's API. A product with its own API writes `phone/ui/src/backend/index.ts` with `defineBackend({...})` in product code; kit files stay untouched.
- The token lives in secure storage (P57); a 401 (or what the adapter's `check` calls one) clears it and opens Session ended.
- Missing capabilities hide their parts: no organization picker or switcher, bell and inbox, Approvals, push, sync mode or "Forgot password?" when the backend lacks them. One organization skips the picker. Without server menus the menu comes from the modules and permissions.
- The code step is one screen for every kind (`OtpBoxes`, length from the step, resend countdown, one-time-code autofill) and says where the code went.

## Locked: phone motion (P118)

- P116's rules and tokens hold on the phone; motion never blocks a tap and is off under reduced motion (the system setting, or the app's own).
- The splash opens when the app is ready (`SplashOpen`, at most 520ms), never holding a ready app; a P114 boot loader may build the mark meanwhile (up to 150px).
- Pages push from the right and pop back to the right; tabs and top-level pages fade; wizard steps slide by direction (`PageTransition`, set by the navigation, never by a screen). A step change moves only the step's body, inside the scrolling area: the header, steps and footer stay still, and the leaving body is pinned at its own box, never `inset: 0`.
- Lists rise once on first load; Refresh, filters, search and scope move nothing.
- A write that matters ends in `DoneMoment` (the check draws, the number, what happens next, facts, next actions) instead of a toast; everything else keeps the toast.
- Printing shows progress until the printer answers.

## Constrained-creative and Free

**Constrained-creative** (pick an existing shape):

- List rows (P40): which columns a list has, their priorities, which column is the identity and which is the hero, the base meta line, the quick tabs and the search placeholder are per module; the fold mechanics and the column look are fixed. Identity leads with what a user recognizes (a name, a document number), never a bare id; the id folds to a mono badge.
- Details header title: a name, a code or a document number, whichever identifies the record; a user always gets an avatar with initials.
- Overview cards: field grid inside a card; grouping and card names per module (Information, Amounts, Rule, Timeline).
- KPI strip: 2 columns on phones, 4 on desktop; each tile = label, icon chip, number, one line of context or a sparkline/progress bar. A long number is drawn smaller on one line (`FitFigure`), never cut, broken or rounded; a money axis writes K, M and B (P176).
- Charts: the views in the chart catalog (bars, donut, columns, rating, stacked, heatmap) with the shared palette.

**Free**:

- Which tabs a details page has between Overview and History.
- Domain visualizations a module's data calls for (the location tree, a permission editor, a timer pill).
- Empty-state wording and illustrations within the empty-state shape.

## Backend contract the frontend relies on

| Need | Endpoint / shape | Note |
| --- | --- | --- |
| Lists | `GET /{module}/list` with `filters`, `params{page,per_page,sort,order}` → `data, meta, filterFields` | Every module declares a `search` filter field (D29) |
| Pickers | `GET /select/{module}?search=&page=\|after=&per_page=&filter[k]=&exclude[]=&ids[]=` → `data, selected, meta{has_more,next_cursor}` | min 2 characters; `ids[]` resolves labels incl. archived/restricted/deleted (D36) |
| Global search | `GET /search?q=` → groups of top 5 per searchable module | New; permission- and location-scoped (D30) |
| Details | `GET /{module}/{uuid}/view`, `/activity` | Every foreign key comes back as `{ id, label, sub }` for pickers (D36) |
| Delete | `GET /{module}/{uuid}/delete/check`, then `DELETE /{module}/{uuid}/delete` | Check lists dependants |
| Drafts | `POST /drafts/save`, `GET /drafts/find`, `/drafts/for-context`, `/drafts`, `DELETE /drafts/{uuid}` | Keyed by module, form type, record key |
| Media | `POST /media/create`, `GET /media/list`, `/media/{uuid}/info`, `/download` | Download needs the bearer token, so fetch as a blob |
| Location context | `X-Location-Id` header + `location_filter` param | Header checks permission; param narrows data |
| Booleans in FormData | `1` / `0` | Never `true` / `false` strings |
| List filters (P87) | `filters[field] = { operator, value }`; operators `eq neq in nin gt gte lt lte between contains begins ends null not_null`; allowlisted fields and sorts; `per_page` ≤ 100; `paginate=false` | A user's filter on a field replaces that field's default filter |
| Sync (P102) | `GET /sync/changes?since=&modules=` → `{ changes, cursor, has_more }`; `POST /sync/push { changes: [{ key, module, op, id, record, version }] }` → per change `done` · `conflict` (+ the server's record) · `refused` (+ reason) | Keys make a repeat harmless; permissions are checked per change |
| Form context (P100) | `GET /{module}/create/check?prefill…&lock…&hide…&disable…` → the fields with locked, hidden and disabled flags, or 403 for a context the user may not use; `POST /{module}/create` → 422 when a locked or hidden field differs | The context is checked twice: when the form opens and when it saves |
| A refusal with its reason (P182) | any write → `403 { reason, message }`: `reason` a code, `message` the sentence for the user in their language | Shown by the app; without a `reason` the form says what failed |
| Actions (P84, P99) | `POST /{module}/{uuid}/{action}`; `POST /{module}/bulk-action { action, mode: ids, ids[] }` or `{ action, mode: filter, filters }` → `{ done, skipped: [{ uuid, label, reason }] }` or 202 with a job run | Gated by `{Module}.{action}` (and `{Module}.bulkAction`); each row checked, failures skipped with a reason |
| Child lists (P86) | `GET /{parent}/{uuid}/{child}/list` and the child's create, edit, delete under the same prefix | Scoped by the server, gated by the child's permissions |
| Related records (P85) | `{ uuid, label, sub, deleted }` | One eager load per list, soft-deleted included |
| Reports (P96) | `GET /reports/{id}/rows` (the list contract), `/aggregate` (every filtered row, and per group), `POST /reports/{id}/run` (export job), `/views` | Totals of every filtered row come from `/aggregate`, never from the page |
| Background work (P95) | `POST /{module}/export` → 202 + the run; `GET /job-runs/list`, `/job-runs/{uuid}/view`, `/download`; `POST /job-runs/{uuid}/rerun`, `/cancel` | The run carries params, status, progress, result, rows, errors, expires_at |
| Responses (P88) | Body `code` equals the HTTP status; 422 `errors: { field: [messages] }`; writes send `version`, a stale one gets 409 with the current record | API types generated for web and phone |

- Services validate before touching a model; only validated keys (plus server fields the service sets) reach `create`/`update` (P83).
- Permissions are checked by middleware with the same name the menu uses.

## Review checklist before merging a screen

- [ ] The module lives in its own folder with its manifest; no central file was edited to add it (P80–P82); its permissions, role defaults and detail pages are in the product registry (P110)
- [ ] Every related record is a `RecordLink` from the registry; checked without the permission, deleted and missing (P85); a plain click opens the record dialog, so the module declares `page` (P111)
- [ ] The implementation plan, the progress tracker and the build guide are updated in the same change (P91–P92)
- [ ] Checked at 360px and 1280px, light and dark; no horizontal page scroll
- [ ] A prototype: `node tools/prototype-shots/theme-check.js` says "every theme reads" (the built file, styles from the internet, on a computer set to light and to dark)
- [ ] Looked at as a design, not only as working (P133): grouped sections, no rows of empty values, every field labelled, a real module icon, numbers formatted, tabs as wide as the Overview, nothing cut off; reviewed by someone who did not build it
- [ ] Zero console errors and zero console warnings (e2e asserts it)
- [ ] Every menu, select, popover and tooltip is portalled and stays on screen
- [ ] Toolbar is one line at 360px too: Filters, Clear, Sort, Refresh, then View / More / New (P173); Refresh keeps content visible
- [ ] Filters, sort, page and tab are in the URL and survive a reload
- [ ] Lists that show rows are one ListCard stacked toolbar · tabs · search · chips · rows · footer, and work in all three views (P173) at 1280, 820 and 390px: every column is shown, behind `+N more` or on the card; the page never scrolls sideways; no text ends in "…" (P170); numbers stay on one line, no arrow ends a row (P172); a notice few rows have is a `flag`, beside the name
- [ ] Tabs that show records use the module list with a scope (parent filter/column/search removed, own search, Export, Copy link, create with the parent locked)
- [ ] Top-bar search filters this module; "Search everywhere" works; top-bar actions sit at the right edge with or without search
- [ ] Activity, KPIs and lists show only the current organization after a switch
- [ ] Create/edit form has drafts (or is listed as an exception with a reason)
- [ ] A document with lines opens as a page, and its address survives a reload with its settings (P174)
- [ ] No native pickers; required asterisks are CSS; errors sit under fields
- [ ] Buttons and menus respect permissions; a direct URL without permission shows No access
- [ ] Delete uses the delete check and the YES gate
- [ ] A gated action's effect is its own `apply` / `reject` (P107) and its gate is given the record's `loc` (P108); the approvals engine was not edited
- [ ] Status pills come from the workflow lookup (P47); no code compares a label; filters and quick tabs follow the table's order
- [ ] Phone app: checked at 360, 390 and 411px, light and dark, with the keyboard open and with the system back gesture; every fixed element adds its safe-area inset
- [ ] Phone app: each movement in `PHONE_MODEL.md` has been tried (cold start, resume, kill, signal lost and back, 401, lock, permission asked and denied, back, keyboard, update) and nothing is lost or doubled
- [ ] Strings in English and Swahili
- [ ] Built only from components in `COMPONENTS.md`; new ones added to the library first
- [ ] Rule changes copied to the doc, `FRONTEND_RULES.md` and the Rules tab
