# P170 · Lists never cut text

**Amended by P173 (kit 2.40.0)**: "nothing is cut" stays; the shared-out widths of section 2 are replaced by measured columns.

Status: **decided** (kit 2.34.0; bars and picture grids made explicit in 2.35.0). Amends P40 (priority columns: the identity's 40% floor, columns at their `min`),
P112 (tight rows) and P148 (long values: `wrap` was the way to show a value whole). Owner, 2026-12-26: "lists never cut
text while the row has room", then sharpened the same day: never cut text with "…" at all, anywhere in a list. Tried
first in a product's copy of `ListRows` and `fold.ts`, and ported here. Kit 2.35.0 says outright which bars keep one
line (section 7) and that a list shown as pictures is a list too (section 8).

**Amended by P172 (kit 2.38.0)**: the identity floor is up to half of the card, measured at 16px.

## Why

Every column but the identity got exactly its `min` in pixels, and the identity kept at least 40% of the card and took
all the spare width. Header cells, the identity's title, the base meta, the hero and its sub and every plain cell were
`truncate`. So a long group name was cut to "Stock transfers betw…" beside a name column that was mostly empty: the
room was there, on the wrong column. P148 let a module turn `wrap` on for one column at a time, so a list was only as
whole as the module remembered to make it.

## Decision

### 1. Nothing in a list is cut

- **Every text in a list card wraps** instead of ending in "…": header labels, the identity's title, badges on the
  title line, the meta line (the base meta too), the status pill, the hero and its sub, every plain cell, the "+N more"
  strip, the filter chips and the batch bar's action. A long word with no spaces breaks where it must.
- **No `truncate`, no `text-overflow: ellipsis`, no line clamp** in `ListCard` or `ListRows`. The header has a minimum
  height (36px) instead of a fixed one, so a header label can take two lines.
- **Long free text** (a description, notes) belongs on the record's page. A list shows it only when the module puts it
  in a column or the base meta, and then it wraps like everything else.

### 2. The free width goes where the words are

Measured **once per page of rows** (the first 60, as P112 measures), so every row shares one grid template and lines
up with the header:

1. **The identity's floor is the smaller of 40% of the card and its longest name** on the page: the widest title (at
   14px), or its header, plus the icon tile (52px) when the list has one, plus a tree list's indent. Its own `min`
   still decides when columns fold; what it can give away is measured from its names, so a list of short names no
   longer holds 40% of the card, or a `min` wider than its names, for nobody.
2. **The spare width goes to the columns whose longest text or header is wider than their `min`**, each up to
   **300px**. When there is not enough for all, each gets its share in proportion to what it wants. What is left goes to
   the identity (`minmax(floor, 1fr)`), as before.
3. **Every column has a fixed width on the page** (P40 amended 1.58.0): a folded status in its own right-hand column
   takes the widest pill on the page (the room comes from the identity, never past the card's edge), a tight hero the widest number (up to 110px), the actions their declared width.
   Nothing is `max-content`, which would size each row on its own and let it drift from the header.
4. **The meta line's cap subtracts what was given away**: two lines of the identity cell as it now is, so the meta
   line still fits where it is drawn.

### 3. Folding is unchanged

When the columns do not fit at their `min`, they still fold, highest priority number first, to the title line, the
meta line or "+N more" (P40, P148): a folded value is moved, never cut. With a smaller identity floor fewer columns fold
on a list whose names are short. Wrapping is only for the row's own width: nothing scrolls sideways.

### 4. Where `wrap` stands (P148)

Every value is shown whole now, so a column's `wrap` keeps one meaning: folded to the meta line, it joins the line
whole wherever it falls in priority. Its other meaning (the title and the cell wrap) is the default.

### 5. On a phone

At 390px the card is tight (P40): the identity takes what is left (`minmax(0,1fr)`), there is no spare width to share,
and the other columns fold. P112 still decides whether the status and hero stack under the title. The title, the meta
line and the "+N more" strip wrap; nothing is cut.

### 6. The phone app's lists

The owner extended the decision the same day: **the phone app's lists never cut text either.** They are not
`ListCard`s (a row with an icon or avatar, a name, a sub line, badges and an amount; P93, P166), but the rule is the same:

- the name, the sub line, badges and amounts wrap instead of ending in "…", and a long word breaks where it must;
- no `truncate` and no line clamp in a row: a notification's body and a guide's summary show whole (a long body is still
  the record's to show; a module that does not want it in the row leaves it out);
- nothing scrolls sideways.

### 7. Bars keep one line

A bar is not a list. **The top bar, a sheet's title and a dialog's title bar keep one line, cut with "…"**, because the
bar has a fixed height with its actions beside the title:

- the phone app's top bar (56px: Menu or Back, the title, Search and the profile; the Till's top bar the same), and the
  web app's top bar (56px: Menu, the title, the module search and the actions; the title truncates first);
- a phone sheet's title and its sub line, beside the Close button;
- the web's record and form dialog (`AppDialog`): its title, beside the full-screen button, and the trail of the dialogs
  under it.

The words are never lost: the title is the page's, the sheet's or the record's name, shown whole in the page or the list
that opened it. A confirming dialog's question (Delete this sale?) is not a bar: it has no actions beside it, so it
wraps, as its text does. A record card's name on its page (P163) is the page's first text, not a bar, and wraps.

### 8. A picture grid is a list too

A list shown as pictures (a gallery, `"list": "grid"`, P133: web `CardGrid`, phone `PhotoGrid`; in the kit the Media page,
the Media library and the Till's product tiles) or as cards (the example's Forms in Cards view) follows section 1: **the
caption under each picture, its name and its sub line, wraps** (`block break-words`), and a long word breaks where it must.
No `truncate`, no ellipsis, no line clamp in a caption. A long name makes its card taller; the grid's columns keep their
width, and nothing scrolls sideways.

### 9. A yes/no column keeps "+N more"

Decided with this, so nobody moves it by accident: a yes/no column (and a code or a hash) keeps `fold: 'more'` (P40
amended 1.58.0). It waits in the "+N more" strip beside its label and never joins the meta line bare, where "Yes · No ·
Yes" reads as noise. Words are moved, never cut, but not every value belongs on the meta line.

## Extension point

None new: modules declare columns as before (P40, P87). `min` is still the width a column needs before it folds; a
column that wants more than its `min` gets it from the free width, without declaring anything.

## What changes in the kit

- `ListRows` and `ListCard` in `prototype/src/parts_listcard.js`: the floor, the shared spare width, fixed widths for
  the folded status, the tight hero and the actions beside the title, and no `truncate` anywhere.
- The List rows spec on the Design system page, `docs/components_api.json`, `docs/FRONTEND_RULES.md`.
- `docs/platform/p40-priority-columns.html` shows P40 as first decided; `ListRows` is the current layout.
- The phone prototype's list rows (`prototype-phone/src`): `truncate` and `line-clamp` replaced with wrapping; the
  Phone foundations spec and the phone section of `docs/FRONTEND_RULES.md`.
- Kit 2.35.0: the phone's top bar title is `truncate` again (2.34.0 had let it wrap, beside its fixed 56px); the Media
  page's and the Media library's captions and the Forms cards wrap (they were `truncate` and `line-clamp-2`); the File
  picker · Media library spec says so.

Bootbox builds it in `web/src/components/app/list-card/fold.ts` (the floor, the spare width, the cap) and `ListRows.vue`
(no `truncate`, the header's minimum height), the phone app's list rows wrap (`phone/ui`), its top bar and sheet titles
keep one line, and the captions of `CardGrid` and `PhotoGrid` wrap.

## The prototype

`prototype/index.html`, Screens › **Lists never cut text (P170)** › **A long group name beside short names, whole**:
Permissions, searched for "Stock", with a demo catalog of three permissions in two long groups. At 1200px the names are
short, so the Module column takes the spare width: "Stock transfers between branches" sits whole on one line, and
"Stock counts, adjustments and write-offs at every warehouse and branch" wraps in its 300px column. Before, both ended in
"…" beside an empty name column. At 390px the group folds to the meta line and wraps there.

## Tests (kit check)

- At 1200px and 390px, in the state and on Roles, Users, Locations, Approvals, Permissions, Scheduled tasks, Trash,
  Queue and My exports and reports: no element in a list card has `text-overflow: ellipsis` or a line clamp (a
  select's trigger inside a cell is a control and is left out), and no text overflows its box.
- At 390px the long groups are whole in each row, on the meta line or in "+N more".
- At 1200px the long group's column is wider than its `min`, the group of 32 characters is on one line, and the longest
  wraps without being cut.
- Every header cell starts where its column's cells start, on every row.
- No list scrolls sideways, and no header cell or row cell reaches past the card's edge.
- `ListCard` and `ListRows` have no `truncate` or `line-clamp` in their source.
- The phone prototype at 390px, on its lists (Sales, Payments, Customers, Suppliers, Products, Stock, Deliveries,
  Expenses, Accounts, Alerts and reminders, Users, Locations, Approvals, Messages, Help): no element in the screen's
  content has an ellipsis or a line clamp, no text overflows its box, and nothing scrolls sideways.
- Bars: the phone's top bar title is one line, cut with "…", with a long title; the web's top bar title and an
  `AppDialog`'s title are one line too.
- Picture grids: with a long file name, at 1200px and 390px, the Media page's and the Media library's captions, and the
  Forms cards with a long title, have no ellipsis or clamp, no text out of its box, the long name is shown whole, and
  nothing scrolls sideways; on the phone, the Till's tiles with a long product name the same.

`tools/prototype-shots/decisions.test.js` runs them in the browser.
