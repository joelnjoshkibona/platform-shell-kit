# P157 · Pickers can open as a dialog

Status: **decided** (kit 2.13.0); amended in kit 2.16.0: the dialog is the default. Amends the API select (D36, P29). The
owner, 2026-12-17: Bootbox already offered the dialog, and the kit described only the list; 2026-12-21: "it should be on by
default".

## Two ways to open, one per product

| | Dialog (default) | List under the field |
| --- | --- | --- |
| Computer | Opens in the middle of the screen | Opens just below the field |
| Phone width | From the bottom, with Clear, and Save when choosing several | From the bottom, with Done |
| Choosing one | Saved on the click, and it closes | The same |
| Choosing several | One change, made by **Save** | Each choice is saved as it is made |
| Closed any other way | Nothing changes | The choices are already saved |

- Every product opens its pickers as the dialog unless it chooses the list. The dialog gives every picker the same place and
  the same way out: several choices are made by Save, and closing it any other way changes nothing. The list is quicker
  for one choice, for a product whose forms mostly need that.
- A product that chooses the list sets it once, before the app mounts (`apiSelectDefaults.presentation = 'popover'`), so
  every picker opens the same way. One picker may differ for a reason.

## The dialog

- Top to bottom: the field's label and a close button, the search, the options, then Clear and Save.
- Choosing several, the footer says how many are chosen ("20 selected"), never their names, so it stays one line and the options
  keep their room however many there are. **Show selected** turns the options into the choices alone, each with its tick;
  one that is unticked there stays in view, so it can be ticked again. **Show all**, or a search, brings every option back.
- **Clear** empties several choices and waits for Save; with one choice it empties the field and closes.
- Save with nothing changed only closes the dialog.
- Everything else is the API select's: search, paging, "Selected" first, archived and restricted values, and the create row (P169).

The web app only: the phone app's pickers are sheets already.

## Amended (2.33.0, 2026-12-26): the create row (P169)

The footer's "Create new …" is now P169's create row: a fixed row just above Clear and Save, in the dialog, the list and the phone's sheet; **+ New {noun}** or **+ Create "{text}"**; the last stop in the arrow order. It opens the module's create form on top of the form the picker is in, and Save picks the new record. The phone app's pickers have it too.
