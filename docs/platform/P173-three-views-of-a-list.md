# P173 · Three views of one list, and pages that use the whole screen

Status: **decided** (kit 2.40.0; cards, phone tables and compact starts amended in 2.43.0, owner 2026-12-28; the toolbar in 2.44.0, owner 2026-12-29). Amends P6, P24, P39, P40, P50, P99, P112, P148, P152, P170 and P172. Owner, 2026-12-28: full-width
pages, then "a switcher that can display either full table (full width, or fit view) and card view", a spreadsheet's row
height, and columns each user can show, hide and order. Tried in the prototype on a list of fourteen columns and on every
other list, at phone, tablet, laptop and wide-screen sizes.

## Why

- **A list with many columns had one shape.** P40 folded whatever did not fit into a line of text without labels. That
  reads well for a list of users and badly for invoices, where the columns are the point.
- **Pages stopped at 1200px**, so a wide screen showed the same few columns with empty space on both sides.
- **P40 removed the cards/table switch** because the two behaved like different lists. That reason is gone when both draw
  one column list with the same search, filters, sort, batch mode and actions.

## Decision

### 1. Three views

| View | What it shows | Sideways |
| --- | --- | --- |
| Full table | Every column, as wide as its longest text | Scrolls inside its card; the header, the name and the actions stay (on a phone the header and the name) |
| Fit table | The columns that fit whole; the others behind `+N more`, opened under the row as label and value | Never |
| Cards | The name with its badges and the status at the right of its line, the line under it, two labeled lines, `Show N more`. In a list with a number, the status (left) and the number (right) have a line of their own | Never; as many cards beside each other as fit at 300px |

**View** in every `ListCard`'s toolbar opens a panel with the three views, the columns and the row height. A phone (under 640px)
starts on Cards, a wider screen on Fit. A module sets another start with `useList({ view: 'cards' })`.

### 2. "+N more" opens under the row

A dialog was tried beside it. Under the row won: several records can be open and compared, the list stays in place, and
pressing the row already opens the whole record, so a dialog was a second, smaller version of the same thing.

### 3. Row height

**Comfortable** is the default and is the height of the list row it replaces: 61px with the line under the name, 56px
without. **Compact** is a spreadsheet's: one line, 28px, 31px when the row has a badge. The line under the name is then a
column. A user chooses it per list. A list of plain rows (no picture, no line under the name that matters), such as
Permissions, starts compact: `useList({ compact: true })`. A row grows only when a long text wraps (P170).

**On a phone** a table has no line under the name in either height: it is a column too, so an email no longer breaks inside
a word beside a narrow name. In the fit table a long name comes first: a column beside it goes behind `+N more` before the
name would need a third line.

**One text size.** Every value in a table is the table's size (14px, compact 13px); a cell does not make its own smaller.
Only badges, codes in monospace and the line under the name are smaller.

### 4. Each user's columns

The **View** panel lists them: tick the columns to show, and order them by dragging or with the arrows. The
name is first and locked. Once a user has ordered the columns, the last ones go behind `+N more` first; until then the
module's priorities decide. **Reset** brings the module's columns back. Cards follow the same order. A hidden column shows
nowhere in the list, and stays on the record's page; it is a preference, not a permission.

### 5. What is remembered

The view, the columns and the row height, per user and per list; the view for phones apart. None of it is in the URL: a
copied link opens the same records in the reader's own view.

### 6. A flag

A notice that few rows have ("Waiting for a new password", P168) is a column with `flag: true`: a badge beside the name in
every view. It is never a column of its own, which would be empty on almost every row, and never behind `+N more`.

### 7. Page widths

Lists and reports (`page-wide`) take the whole width beside the sidebar. A record's page and the dashboard (`page-detail`)
stopped at 1600px; since P180 they take the whole width too. `page-narrow` stays 860px.

### 8. What a module's columns need

`key`, `label`, `text(row)`, `priority`, and where they apply `identity`, `hero`, `status`, `fold: 'badge'`, `flag`, `sort`,
`variant`, `mono`, `right`, `muted`, `indent`. **Gone**: `min` (widths are measured), `fold: 'meta'` and `'more'`,
`metaLabel`, `foldText`, `foldSlot`, `wrap`, `short` and `sub` on a column, and `actionsWidth` on `ListRows`. A cell slot is
used wherever its column shows; it gets `folded: true` under the row and on a card, where its label is beside it.
A module with its own card (Forms) gives `ListRows` a `#card` slot.

### 9. The toolbar: one line, by how often each control is used

The view switch and Columns made the row too full: twelve controls on Users, all of the same weight, and two lines on a
phone. Two rows were tried beside this and lost: as many buttons, and every record 49px lower.

| Where | What | Why |
| --- | --- | --- |
| Left | Filters (n), Clear, Sort, Refresh (an icon), `#tools` | Finding records: used all the time |
| Right | **View**, **More** (`⋯`), then the module's own buttons, the main one last (Invite, New) | One press each |
| In More, by name | Select many rows (batch mode, P99), Import from a file (P152), Export, Copy link to this view | Used now and then |

More shows only what the list has and the user may do, and is left out when that is nothing. A long press on a phone still
starts batch mode. A report keeps its own Group, Columns and Export (P96). `ListShare` in the `#actions` slot adds Import,
Export and Copy link to More; it draws nothing itself.

## What stays

- One `ListCard` and its stack: toolbar, quick tabs, search, chips, rows, footer (P40).
- Nothing in a list is cut (P170). No arrow at the end of a row, and a number is never broken over two lines (P172).
- List motion (P116) and batch mode (P99), in all three views.
- The name is the record's link for the keyboard and for screen readers; in batch mode the tick is a checkbox.
- The phone app's own rows (P163) are not covered.

## Checked by

`tools/prototype-shots/decisions.test.js`: P173 (views, columns, memory, keyboard, widths, phones, the toolbar on one line at 360 and 1280px), P170 (nothing cut, in each
view of ten lists) and P172 (numbers, at widths from 360 to 1480px).
