# P157 · Pickers can open as a dialog

Status: **decided** (kit 2.13.0). Amends the API select (D36, P29). The owner, 2026-12-17: Bootbox already
offered the dialog, and the kit described only the list.

## Two ways to open, one per product

| | List under the field (default) | Dialog |
| --- | --- | --- |
| Computer | Opens just below the field | Opens in the middle of the screen |
| Phone width | From the bottom, with Done | From the bottom, with Clear, and Save when choosing several |
| Choosing one | Saved on the click, and it closes | The same |
| Choosing several | Each choice is saved as it is made | One change, made by **Save** |
| Closed any other way | The choices are already saved | Nothing changes |

- It is the product's choice, not a better and a worse one. The list is quickest for one choice, which most forms need. The
  dialog suits products where users often choose several, or where each change is slow.
- The product sets it once, before the app mounts, so every picker opens the same way. One picker may differ for a reason.

## The dialog

- Top to bottom: the field's label and a close button, the search, the options, then Clear and Save.
- Choosing several, the footer says how many are chosen ("20 selected"), never their names, so it stays one line and the options
  keep their room however many there are. **Show selected** turns the options into the choices alone, each with its tick;
  one that is unticked there stays in view, so it can be ticked again. **Show all**, or a search, brings every option back.
- **Clear** empties several choices and waits for Save; with one choice it empties the field and closes.
- Save with nothing changed only closes the dialog.
- Everything else is the API select's: search, paging, "Selected" first, archived and restricted values, "Create new …".

The web app only: the phone app's pickers are sheets already.
