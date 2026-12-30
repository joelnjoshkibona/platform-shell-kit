# P174 · A form that opens as a page

Status: **decided** (kit 2.41.0). Amends P100 (forms opened with settings) and P115 (documents with lines); touches P153
(forms on the phone) and P169 (open helpers and links); owner 2026-12-28. Proposed by a product that takes over an older
system, tried on its document forms and ported here.

## Why

P100 opens every form in the one dialog, with **Open full page** as the way out to a page. That is right for a form of a
few fields. Some forms are the work itself: a document with lines, where the user picks a customer, adds ten lines and
checks the totals. Opened in a dialog, the first thing the user does is always the same: Open full page.

A product that takes over an older system has a second reason. Where that system opened a page, its users expect a page,
with Back and an address of its own.

## Decision

### The declaration

A form says how it opens once, where it is defined:

```js
defineForm('Invoices', { title: 'New invoice', perm: 'Invoices.create', opens: 'page', width: 'xl', component: InvoiceForm })
```

| `opens` | What `openForm` does |
| --- | --- |
| left out, or `'dialog'` | As before (P100): the dialog, with Open full page |
| `'page'` | Goes to the form's page. No dialog shows first |

The form is still written once: the same component draws on the page and in a dialog. **The caller does not choose**:
`openForm('invoices.create', ctx)` is the same call for both, so a list's New, a record's action, a link and a notification
all open the form the way its module declared it. The permission and the settings are checked first, as for any form.

### The page

| Part | Rule |
| --- | --- |
| Address | The module's path and the mode: `/invoices/create`, `/invoices/{id}/edit`. The settings follow as P100 writes them (`prefill[…]`, `lock[…]`, `hide[…]`, `disable[…]`, `ftitle`, `after`), and a reload or a pasted link keeps them. `?form=invoices.create` still opens it |
| Header | Back (P49), the module's list, the form's title |
| Width | `width`: `md` 760px (as Open full page), `lg` and `xl` the whole width (P180; 960px and 1100px before), from what the form holds |
| Cards | One card around the form; `bare: true` when the form draws its own |
| Actions | The sticky save bar: the draft's status, **Cancel**, the form's actions, the main one furthest right. Cancel does what Back does |
| Leaving | P26 and P100 unchanged: a changed form is kept as a draft, and says so. A saved one is not: its draft goes with the save |
| Menu | The module's own entry is the active one |

### Where it is still a dialog

Opened **from a picker** (P169): the user is in the middle of another form, so it opens on top of it, and the field that
asked picks the new record.

Opened from any other dialog, the page wins: the open dialogs close first, top first, each keeping its draft; if one stays
open, so does everything under it and the page does not open.

### Which forms declare it

- a document with lines (P115);
- a form of several sections, or one the user works in for minutes;
- a form that replaces a page of an older system whose users would lose their way.

A form of a few fields stays a dialog. The user has no switch for this.

### The phone

The phone app opens a form as its own screen or sheet (P153). `opens` changes nothing there.

## Also in 2.41.0

- A page that opened while a dialog was still playing its way out hung the browser. It now waits for that dialog.
- The drafts line in a form counts the other drafts, not the one being typed.
- A filter whose field holds several values matches a row when any of them is chosen (is one of, is not one of).
- A bulk action's `confirm` may be a function of the ticked rows, so the question can say how many are done and which are
  skipped, and why.
- A long name in a menu group keeps two lines.

## Tests (kit check)

- New invoice opens at `/invoices/create`, with no dialog and the Invoices entry active.
- A saved form says nothing about a draft and leaves none behind.
- An incomplete save stays and says what is missing; Cancel returns to the list, the draft kept and offered next time.
- `linkTo` builds the page's address; that link and the `?form=` link both open the page with the locked customer.
- From a picker it is a dialog on top. Opened while a dialog closes, the page opens. It does not open while viewing as someone.
