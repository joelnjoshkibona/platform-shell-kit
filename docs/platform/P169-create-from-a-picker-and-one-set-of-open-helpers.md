# P169 · Create from a picker, and one set of open helpers

Status: **decided** (kit 2.33.0). Amends P100 (forms opened with settings), P101 (dialogs stack; the record dialog's
helper is renamed), P153 (forms with settings on the phone) and P157 (pickers as a dialog); owner 2026-12-26.

## Why

A user filling in a form often needs a record that isn't there yet: a new client while making an invoice, a new zone
while adding a branch. The API select had a "Create new …" footer that emitted an event, and each form had to decide what
to do with it; most did nothing, so the user had to close the form, make the record somewhere else and start again.

Two more gaps came with it. The open helpers were named differently from one place to the next (`openForm`,
`openRecordTab`, hand-built links in notifications), and a page under a dialog never learned that something on top had
saved: only its own Refresh button brought the change in.

## Decision

### Where

On the web and on the phone, **every picker** (API select) offers it by default. A picker can switch it off, or name
another form. A form that handles create itself (an explicit `@create` handler) still wins.

### The row

| | What the user sees |
| --- | --- |
| Placement | A fixed row at the bottom of the picker panel, just above Clear and Save, in the dialog and in the list under the field, the phone's sheet included. It never scrolls away, and shows whether or not anything matched |
| Label | **+ New location** with nothing typed; **+ Create "Southern Highlands"** with text typed (the text in full, wrapping) |
| Keyboard | The last stop in the arrow order: ↓ from the last result lands on it and Enter opens the form. Enter on a result still picks the result |
| Click | In the dialog the picker closes first, then the form opens; the focus comes back to the field when the form closes |

### Who sees it

| Case | The row |
| --- | --- |
| The user holds the create form's permission (`perm` in `defineForm`, P100) | shown; the server checks again on Save |
| Without it | not shown |
| Viewing as someone (D24) | not shown |
| Users | never: inviting needs an email, a role and a location, so a user is not made from a picker |
| `create: false` on the picker | not shown |
| `create: 'suppliers.create'` | shown, opening that form instead of the module's own |
| The picker has `@create` | the form's own handler runs; nothing else is opened |
| The picker is inside a form that was itself opened from a picker | not shown (one level deep) |
| The picker filters, and states no fixed fields | not shown (below, "Only records that can be picked") |

### The form it opens

- **The module's normal create form**, through `openForm`, with `after: 'pick'`. It opens **on top of** the first form,
  as any dialog stacks (P101). The first form stays open and untouched.
- **The typed text fills the module's name field**: `name` by default; a module names another in `defineForm`
  (`nameField: 'title'`).
- **One level deep**: a form opened from a form's picker shows no create row in its own pickers.
- **Out of the link**: `?form=` holds the first form; Back, reload and Open full page still belong to it. The form on top
  is not in the link and has **no Open full page**. Its footer has its one create button (no Create and add another).
- **Its own draft**: the form on top keeps its draft as any form does (P100); closing it without saving leaves the first
  form as it was ("Kept as a draft" when it was changed).

### After Save

| Result | What happens |
| --- | --- |
| Created | The form on top closes; the new record is picked. When several can be picked, it is added to the choices (with the ones ticked and not yet saved) |
| Waits for approval (P161) | The button says **Request to create**; after the request is sent, the toast says so and "Southern Highlands can be picked once it is approved; the field stays as it was." The field is unchanged |
| Refused (422, P100) | The form on top stays open with the error, as any form |

### The field that asked

A user fills in a project's name, opens its Client picker, types "Safari Ltd" and taps **+ Create "Safari Ltd"**.

- **The create belongs to that one field**, by a handle the picker holds: the form it opened. When that form saves, the
  change signal (below) carries the form (`by`), and only the picker holding it picks the new client. It is never "the
  latest client": another client picker on the screen, or in another tab, only sees Safari Ltd in its list, unpicked.
- **The form underneath is not refreshed or reset.** The project's name stays as typed, and every other value with it.
  The change signal refreshes lists and record pages, never the values of an open form; the one value that changes is the
  field that asked.
- **Closed without saving**: the field stays as it was (the form on top keeps its draft if it was changed).
- **Waits for approval**: a message says the request was sent, and the field stays as it was.
- **The server refuses** (a 422: a fixed field changed, a code already used): the form on top shows why and stays open;
  the field underneath is unchanged.

### Only records that can be picked

A record made from a picker must be one the picker can show, or the user saves it and finds it missing.

| Rule | Example |
| --- | --- |
| The form on top fixes (locks) the fields the picker filters on | A picker of active clients in a location opens a client form with Status Active and that location locked |
| Linked records follow their parent | A milestone made from a task's picker gets that task's project; a contact made from a ticket gets that project's client |
| The picker states them explicitly, as fixed fields | `createLock: { type: 'zone', parent: root }`; never guessed from `filters`, which use ids and may carry other conditions |
| A filter that can't be expressed as a fixed field | That picker shows no create row |
| The server checks on Save that the record fits | A changed fixed field is a 422 (P100) |

The prototype's example: a branch's Parent picker lists zones and the organization itself (`filter[type]=zone,org`). Its
create row opens New location with **Type: Zone** and **Parent: the organization** locked, so the new zone is one the
picker lists.

### The phone

- The picker's sheet has the same row at its foot, above its buttons, with the same labels and rules.
- Tapping it closes the picker's sheet and opens the module's form (P153) as a sheet over the screen underneath, the name
  filled in and the fixed fields locked. Back closes the form and leaves the screen as it was.
- Save picks the new record. A create that waits (the cashier's, or one the Owner made wait) says so and leaves the field.
- The prototype's example: Receive stock › From › Which supplier? (search, then **+ Create "…"**) opens New supplier.

### One set of open helpers

The same names on the web and the phone:

| Helper | What it opens |
| --- | --- |
| `openForm('clients.create', { prefill, lock, hide, disable, title, after })` | A module's form, with P100's settings, on top of whatever is open. `after: 'pick'` is the picker's (above). The form is named as in the link (`clients.create`) |
| `openRecord('clients', id, tab?)` | A record's page in a dialog (the record dialog, P101) on top of whatever is open. Renamed from `openRecordTab` |
| `linkTo({ form: 'clients.create', prefill?, lock?, hide?, disable?, title?, after? })` | The same form as a link: `/{organization}/clients?form=clients.create&lock[status]=active&ftitle=…` |
| `linkTo({ record: 'clients', id, tab? })` | The same record as a link: `/{organization}/clients?open=clients/{id}/{tab}` |

- **`linkTo` builds no new link shape.** A form is P100's `?form=` (and P153's on the phone); a record is P101's
  `?open={path}/{id}/{tab}` over the module's list, so Close leaves the user on that list and Open full page goes to the
  record's page. Notifications, emails and buttons use `linkTo`; nothing builds a link by hand.
- On the phone the link has the product's scheme and host (P66), with the same path and query.
- `after: 'pick'` is not offered by `linkTo`: a link has no picker to hand the record back to.

### Why stacking

Dialogs stack (P101), so a dialog never opens under one already open, and the user always sees the top one and which Close
belongs to it. `openForm` used to close an open form first only because the link holds one form; this decision keeps the
link for the first form and stacks the second.

### Changes refresh what is open

| | |
| --- | --- |
| The signal | `announceChange({ module, id, change: 'created' \| 'updated' \| 'deleted' })` after every save, create, edit, delete or restore, an approval decided and a waiting request carried out (it adds `by`, the dialog that saved, when there is one) |
| Listening | `onChange(module, handler)` returns `stop()`. Every open list, record page, record dialog and picker of that module refreshes quietly, keeping its scroll, selection, open tab and filters. Counts in the menu and in tabs update too |
| Linked records | A module names the modules it belongs to (`refreshes: ['clients']` in `defineModule`, its manifest on the API); a change to it is announced to them too: a contact saved refreshes the open client it belongs to |
| A form with unsaved changes | Never overwritten. If the record it edits changed, it shows a short note ("Someone changed this location while you were editing. Your changes are kept; saving checks the version.") and keeps the user's values; Save still uses the version check (`version`, a stale one gets 409, P88) |
| The picker that asked | Hears its own create through the same signal (`by` is its form) and picks the record |
| Other browser tabs | Hear it too (`BroadcastChannel`), for the same user and organization only; a tab of another user or organization ignores it |
| The phone | The same signal and names in the app; records the sync brings (P102) are announced too, as `updated`, `created` or `deleted` |

## Extension point

`openForm()`, `openRecord()`, `linkTo()`, `announceChange()`, `onChange()` in `parts_dialog.js` (Bootbox: the web app's
`src/app/dialogs/` and the phone's `app/`); `defineForm(module, { …, nameField })`; `defineModule({ …, refreshes })`;
the API select's `create` (`true` · `false` · a form's name), `createLock` (the fixed fields) and `@create` (the form's
own handler).

## The prototype

- **Web** (`prototype/index.html`, Screens › Create from a picker (P169)): Locations › New location, Type Branch, Parent.
  States: **The create row, a name typed** (`+ Create "Southern Highlands"`), **The form on top, the name and the zone
  fixed** (Type and Parent locked, no Open full page), **Saved: picked, and in the list** (the first form's Parent is
  Southern Highlands, its name untouched, the Locations list behind shows the new zone), **Waits for approval: the
  message**, **One level deep: no row on top** (a warehouse's form on top, its Parent picker without the row).
- **Phone** (`prototype-phone/index.html`, the picker's Create from a picker (P169)): Receive stock › From › Which
  supplier?: **The create row**, **New supplier on top**, **Saved: picked**, **Waits for approval**, **A cashier: no row**.

## Tests (kit check)

- The row shows for the Owner (New location with nothing typed, Create "…" with text) and not without the permission
  or while viewing as someone.
- ↓ from the last result reaches the row; Enter on a result picks the result.
- The row opens New location on top of the first form, with the name filled, Type and Parent locked, no Open full page,
  and the link still holding the first form only.
- Save picks the new location in the first form, whose name is unchanged; the Locations list behind shows it without a
  Refresh, and the change was announced.
- The form on top offers no create row in its own picker.
- With approval on, Save sends a request, the toast says the field stays as it was, and the field is unchanged.
- Only the field that asked picks the new record: another picker of the same module on the screen stays as it was, and
  the first form's typed values stay. Closing the form on top without saving changes nothing; a refused save keeps it open
  with why.
- `linkTo` gives P100's and P101's links.
- Phone: the row opens New supplier with the name, Save picks it; a cashier sees no row.
