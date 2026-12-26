# P153 · Forms opened with settings on the phone

Status: **decided** (kit 2.8.0). Takes P100's form settings to the phone app. The owner, 2026-12-14: all of P100's
settings under the same names; the link opens a form, so a notification can; with no server at hand the phone's own copy
checks a lock, and in sync the server checks it again; the phone's sheet and footer stay.

## The settings

`openForm('<module>.create', { prefill, lock, hide, disable, title, after })`, P100's call and names, so a product writes
it once for the web and the phone:

| Setting | What the user sees on the phone | Example |
| --- | --- | --- |
| `prefill` | the field is filled, and can be changed | due date = Friday |
| `lock` | the field shows its value with a lock (LockedField, "Fixed for this form"), never a control | From = Kariakoo wholesaler |
| `hide` | not drawn; the value is fixed | location = this shop |
| `disable` | shown greyed, with why under it | Paid now: "Amina pays deliveries from this supplier" |
| `title` | the form's title | "Receive from Kariakoo wholesaler" |
| `after` | what Save does next: `stay` (another), `open` (the new record), `back` | `open` |

- **The phone's own form.** A form is the module's sheet, or a screen when it is one. It keeps its own footer (P100's
  dialog footer is the web's). A changed form closed keeps its draft, as P26 decided.
- **The link** opens it over the module's list: `/{organization}/tasks?form=tasks.create&lock[location_id]=…&after=open`,
  the web's shape. A tapped notification whose link carries `form=` opens the form.
- **A child tab's Add** is one case: the child's form with the parent locked (P39).

## Checked where the data is

| Data mode | Before the form opens | On save |
| --- | --- | --- |
| connected | the module's `GET /{module}/create/check` (P100); a refusal is a toast and the plain form | the module's create: a locked or hidden field sent with another value is a 422 |
| on the phone | a lock or a hidden value must be a record in the phone's copy; one that is not is a toast and the plain form | the phone's copy keeps the fixed values |
| sync | as on the phone | the queued create carries its settings; when it reaches the server, the module's fixable fields are checked as `create/check` does and the values must match, else the change is refused with why, like any refused change (Sync, P58) |

A module names the fields a form may fix, as on the web (`form_context` in its manifest); on the phone the same names
point at the module whose records they hold, so the phone's copy can be asked.

## The prototype

`prototype-phone`: the Supplier page's **Receive stock** opens the Receive form with the supplier locked, Paid now
disabled for a cashier (why: "Amina pays deliveries from this supplier"), the title "Receive from …" and `after: open`
(Save opens the delivery). The states menu has **Form opened with settings** and **Form with a lock refused** (a supplier
not on this phone: the toast, then the plain form). Screenshots: `form-with-settings`, `form-with-settings-dark`,
`form-lock-refused`.

## Amended (2.33.0, 2026-12-26): from a picker's sheet (P169)

A picker's sheet has the create row at its foot. It closes the picker's sheet and opens the module's form as a sheet over the screen underneath, with the typed name and the picker's fixed fields locked (`after: 'pick'`); Save picks the new record, and Back leaves the screen as it was. `openRecord` and `linkTo` are the web's names; the link is the web's shape with the product's scheme and host (P66).
