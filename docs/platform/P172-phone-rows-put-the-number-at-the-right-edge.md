# P172 · No arrow on a list row; on a phone the number sits under the name, at the right

**Amended by P173 (kit 2.40.0)**: "no arrow" and "a number is never broken" stay; the stacked phone row is replaced by cards.

Status: **decided** (kit 2.38.0; point 7 in 2.39.0). Amends P40 (the chevron), P50 (where a row's actions sit), P112 (the stacked row) and
P170 (the identity's floor). Owner, 2026-12-27, reviewing a product on a phone: a two-word name was broken over two lines
beside an empty stretch of row; then "remove the > from the list", and amounts at the right, under the name. Four layouts
were tried on real lists, with numbers up to 100 billion. Tried first in a product's copy of `ListRows`, and ported here.

## Why

- **A name wrapped though there was room.** A folded status with no hero beside it takes a right-hand column, but the row
  left it out when it decided whether it was tight. A phone row passed for a wide one, never stacked, and the name got what
  was left: 58px of a 390px screen.
- **Names were measured too small**: at 14px, while a title is drawn at 16px. So P112 kept rows side by side that did not fit.
- **The arrow said nothing.** The whole row opens the record; the arrow and its gap took 32px of every row, on a phone from the name.
- **The number did not line up.** Stacked, it followed a status pill of any width, so amounts could not be compared down the list.

## Decision

1. **No arrow at the end of a row, at any width.** The whole row opens the record, by tap, click and Enter; it keeps its link
   role, hover and press. A row's actions keep their place: their own column, or level with the title on a tight row (P50).
2. **On a phone (a card under 480px) every list with a hero has the same row**, whether or not its titles would fit beside
   the number; so does any wider card that is tight:
   - line 1: the title with its badges, at full width, and the actions at the right;
   - line 2, when the list has a status: the pill at the left, **the hero at the right edge**; then the meta line;
   - a list with no status: the meta line at the left and **the hero at its right**, level with its last line.
   The lines under the title reach the card's edge, under the actions, so the numbers line up. The header shows the identity's
   heading only.
3. **A list with a status and no hero** is measured as in P112: the pill sits beside the title while the widest title fits,
   else under it. It also goes under it when that lets the row's actions sit level with the title (P50) instead of on a line of
   their own.
4. **What the row counts.** A folded status with no hero counts in what the title has beside it, both when columns fold and
   when the row decides it is tight. Titles are measured at the size they are drawn (16px; a mono title 13px).
5. **The identity's floor is up to half of the card** (it was 40%), or its longest name when that is less (P170).
6. **A very large number takes room only from its own row**: beside the meta line, the other rows keep their longer meta
   line. The number is never cut, rounded or shortened; up to 150px it stays on one line (100,000,000,000 does).
7. **A number is never broken over two lines** (2.39.0): 100,000,000,000 lost its last digit to a second line on wider cards,
   and reads as another amount. A hero or a right-aligned column is at least as wide as its longest unbroken text on the page
   (up to 300px), and that counts when columns fold: another column folds first, or the card becomes tight and the number goes
   under the title. A currency before the number may still wrap at its space. On a tight row with no status, the line with the
   number starts below the row's actions, so a tap on the number never lands on a button.

Wide cards are unchanged but for the arrow, the floor and the width of their numbers.

## Considered

- **The number at the right, level with the title** (with or without a rule between them): as good on a list with no status or
  actions; on the others it squeezed the names again, and rows grew by a third.
- **The number on a line of its own under a rule**: everything shows, but each row is a line taller.

## Extension point

None: it is `ListRows` behavior. Modules declare columns as before (P40, P87).

## Not covered

The phone app's own rows (P163): they are a different component, and keep their look.

## Tests (kit check)

`tools/prototype-shots/decisions.test.js`, P172: no row ends with an arrow at 1280px or 390px and a tap still opens the
record; on a phone, a list with a hero shows it at the same right edge on every row, under the title; no title takes two
lines beside a status while the full row would hold it. `P172number`: at every width from 320 to 1100px, with and without a
status and actions, no number is broken, passes the card's edge or lies under a button.
