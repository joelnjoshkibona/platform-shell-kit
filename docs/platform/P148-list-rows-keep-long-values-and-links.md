# P148 — List rows keep long values and links

**Amends** P40 (priority columns) and P85 (related records are links). **Owner**, 2026-12-07, from a product built on
the kit whose names are long and differ only at the end ("Fertilizer NPK 17:17:17, 50 kg bag …", "Arusha Branch, Njiro Road Depot 2 …"), and
after a before/after review of the changes on Bootbox's own lists at 390 and 1280 px.

## Why

A list row cut three kinds of value short, and dropped a fourth:

- the identity is `truncate` on a wide card, so two names that differ only at the end look the same;
- a long first folded meta value does not fit the two-line cap, so it and every later column go into "+N more", and
  the column the module ranked most important after the identity hides behind a button on a phone;
- the "+N more" strip, whose job is to show the rest of a row, cuts each value short;
- a folded column shows `text()` only, so a related record that is a link in its own cell (P85) becomes plain text on
  the meta line, the title line and in the strip: on a phone, where most columns fold, most related names in a row
  stop being links.

A folded number has no header beside it ("3" alone means nothing), while the same text fills the column's own cell
under its header, so one text cannot read well in both places.

## The decision

1. **The first folded meta value is shown whole.** When the meta line is empty (no base meta and nothing before it),
   the first folded meta column joins it even past the two-line cap, and the line wraps. The columns after it are
   measured as before and may still go to "+N more". Always on: it only ever shows more.
2. **The "+N more" strip wraps its values** instead of cutting them short. Always on.
3. **`wrap` on a column** (`ListColumn.wrap: true`, off by default) means "this value is shown whole": the identity's
   title wraps on a wide card too; another column's own cell wraps; folded to the meta line, it always joins the line
   whole, wherever it falls in priority. A product whose names decide an action turns it on per column; short values
   (codes, numbers) keep the default.
4. **`foldText(row)` on a column**: the text of the column when it folds to the title line or the meta line, where no
   header names it ("Pending 3", "Paid TZS 600,000"). Its own cell and the "+N more" strip (which prints the label
   beside the value) keep `text`. What is measured to fold is what is drawn. For the common case of a label before a
   number or date, P40's `metaLabel` stays the one option; there is no second one.
5. **`foldSlot` on a column** (`ListColumn.foldSlot: true`, off by default): when the column folds, its `#cell-<key>`
   slot is drawn in the folded place (the title line, the meta line, the strip) instead of its text, with `folded`
   true. A column sets it when its cell reads well alone and inline: a related record's link (P85), or a pill that
   names itself. Folding is still measured on `text` (or `foldText`), so that text must read well alone.
   - **Why not by default:** a slot is written for its cell under a header. Drawn folded by default on Bootbox's
     lists, a two-step column became a bare "On", a sign-in IDs cell made desktop rows three to four lines tall, and
     an avatar stack split the meta line over three lines, while a last-active cell said "Now" where its text said
     "Active now".
   - **P85 stays whole:** a column whose cell slot holds a related record's link sets `foldSlot`, and a convention test
     fails where one does not, so a link never folds to plain text.

## What changes in the kit

`ListColumn` gains `wrap`, `foldText` and `foldSlot`; `ListRows` and `fold.ts` apply points 1 to 5; the prototype's list
rows (`parts_listcard.js`), the List rows spec and its API follow, with a long name in the Design system page's List rows demo. Bootbox
builds it in `ListRows`, sets `foldSlot` on its related-record columns, and adds the convention test.
