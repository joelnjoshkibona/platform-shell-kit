# P161 · Any action can wait for approval, switched on by the Owner

Status: **decided** (kit 2.19.0; amended 2.22.0). Amends P18, P27 and P107; owner 2026-12-22.

## Why

An action could wait for approval only after a developer had marked it, and only a module's own actions could be marked. An organization that wanted sign-off on deleting a location, or on an action nobody had marked, needed a code change and a release.

## Decision

- **Every action that changes a record can wait for approval**, unless its developer rules it out. It is the organization's Owner who switches it on or off, on Approval workflows, with no code.
- **All of them start off**: an action runs at once until its workflow is switched on. A product may start chosen ones on, with one step, "The owner".
- **What can wait:** creating a record, changing it, deleting it, a module's own actions, and what a module names besides (removing a user). (Amended 2026-12-22: create and change were a second step; the owner asked for them at once.)
- **Never behind an approval:** signing in, passwords and two-step verification, a user's own profile and settings, and approvals themselves (deciding, delegations, the workflows). An organization could otherwise lock itself out. A developer rules out any other action with the reason.
- **An Owner's own actions run at once.** The requester never approves their own request, so an organization with one Owner would wait for nobody.

## The page (Approval workflows)

- Every action, grouped by module, one row each: its name, its permission's key, what happens, and a switch. Tabs: All, Needs approval, Runs at once. The header search finds an action.
- **Switched on the first time**, an action gets a workflow with one step, "The owner". Choosing the row opens its steps, as before.
- **Switched off**, the action runs at once again. Its steps are kept for the next time, and its open requests are still decided.
- One workflow for each action. "New workflow" goes: every action is already listed.

## What a user sees

- While the workflow is on, the button and the menu say **Request to …** ("Request to delete").
- The delete dialog still checks what depends on the record: a delete that is blocked cannot be asked for. It does not ask to type YES, because nothing is deleted yet; it opens "This needs approval" with the route and a note.
- One open request for each record and action.

## When it is approved

- The same action runs, with the data the request was made with. It is recorded as the approver's decision on the requester's request.
- **It checks again first.** The record may be gone, or something may depend on it now. Then the request is approved and says **"It was not run"** with the reason, and the requester is told. It is never dropped silently.

## In the app

- **The server decides, in one place.** The check sits where every caller passes: the web, the phone, bulk actions, API keys and synced changes. A button that asks is a convenience, not the guard. The answer is a 409 that says approval is needed.
- **Workflows are matched by permission key** (`Locations.delete`), the name the action already has (P160).
- **Bulk:** a row whose action needs approval is skipped with the reason; it is asked for on the record. One request for many records waits for its own decision.
- **Phone:** asking needs a connection, as deciding does.
- `"approval": false` with `"approval_why"` rules an action out; `"approval": "on"` starts it on; nothing means it is listed, off.
- An organization's existing workflows, and whether they are on, stay as they are.

## Changing and creating (amended 2026-12-22, kit 2.22.0)

- **The form is the same one.** Its Save says **Request to save**, or **Request to create**; "Create and add another" goes. The form is checked first, by the same rules, so only what could be saved can be asked for. Once sent, the draft is gone and the form closes.
- **The request shows what it would do**, in the dialog and on its page: each field by its name on the form, its value now and the new one ("What changes"), or the values ("What is created"). A related record shows its name, never its number. A document's lines are shown too.
- **A change carries the version it was made on.** If the record changed since, it is not run and says so, so nothing newer is overwritten. One open request to change a record at a time.
- **A new record does not exist until it is approved.** The request holds the form; its location is the one the form chose. Several may wait at once. Once approved it is created by the user who asked, by the same rules as then, and the request links to it.
- **What is secret is never kept on a request**: a form that takes a password or gives a key is ruled out, with the reason.
- **An import** is refused while creating or changing what it brings waits for approval, and says so before it starts. A synced change made without a connection is refused with the reason, as any refused change.
- One Owner's edit runs at once, as their other actions.

## Later

- One request for many records (bulk, import), decided as one.
- A condition ("only above 1,000,000") on the same page.

## Tests (kit check)

- An action starts off; switching it on affects that action alone, and its first workflow has the Owner as approver.
- With it on, Delete asks, and the record is still there until the request is approved; then it is gone.
- An approved request that can no longer be run says why.
- A change that waits leaves the record as it was, shows what changes, is saved once approved, and never overwrites a newer change.
- A new record that waits does not exist until it is approved, and its request shows what it would be.

`tools/prototype-shots/decisions.test.js` (P161) runs these in the browser.
