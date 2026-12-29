# P176 · Typing and showing large numbers

Status: **decided** (kit 2.45.0). Amends P115 (documents with lines); touches P151 and P172; owner 2026-12-29. Proposed by a
product whose quantities and amounts reach the millions, tried there and ported here.

## Why

- **A number typed with commas was refused.** People write 12,500. The line form of `DocLines` read it as no number at all and
  asked for "a quantity above 0", for the price too.
- **Without commas a zero too many is not seen.** 99999 and 9999 look alike.
- **A scanner types.** A barcode scanned while the quantity has the focus becomes a quantity of millions.
- **Long figures left their tile.** An amount of a hundred thousand million was wider than a KPI tile on a phone, and a chart's
  money axis wrote it as 100000M.

## Decision

### Typing (`NumberInput`)

1. Thousands are grouped while typing, and the caret stays after the digit it was after. Focus selects the number, so typing replaces it.
2. The value is plain digits with a point (`12500.5`). Commas are never stored or sent.
3. `decimals`: 3 by default (weights and lengths), 2 for money, 0 for whole numbers.
4. `refuse(v)` is asked when the field is left. When it gives words, the number from before stays and `refused` carries the
   words, shown under the field like any other error (P151). The kit has no such rule of its own: a product with barcodes gives one.
5. **No limit is made up for a quantity.** What limits it is a rule of the business (what is in stock) and says so.
6. In a stepper it is `bare` and `fit`: as wide as its number, so nothing is cut.

**Two messages can meet on a quantity, and the first that applies is the one shown.** `refuse` is asked on leaving the field, because
such a number was never meant as a quantity: it is put back before anything else reads it. A limit (`limitOf`, with `tooMany` in
`words`, P175) is asked on Add, about a number the user did mean: that number stays in the field, to be corrected.

`DocLines` uses it for quantity, price, discount and lots, takes `refuseQty`, and shows quantities with commas. VAT % stays an `Input`.

### Showing

- **A KPI tile's figure stays on one line in its tile** (`FitFigure`): a long one is drawn smaller. It is never cut, broken over
  two lines or rounded, because a total is read to the last digit. It is sized for its final value, so it does not change size
  while it counts up.
- **A money axis** writes k, M and B.

### The phone

Money on the phone app stays on the amount pad and quantities on the quantity sheet (P115, P154). **The sheet never joins the
digits around a point**: 2.5 became 25. An item sold in parts (`parts: true`: by weight or length) takes 2.5, up to 3 decimals; a
whole one takes the whole number before the point. The sheet shows commas as `NumberInput` does. A barcode cannot be scanned into
it: scanning on the phone opens the scan view (P64).

## Tests (kit check)

- A line typed with a quantity of 12,500 and a price of 1,250.50 is added with that total.
- A digit put in the middle of a number stays where it was typed.
- A refused number leaves the one before, and the words show under the field; the next right number clears them.
- On the phone, 2.5 typed for a whole item is 2 and for one sold in parts 2.5, never 25.
- A long figure stays inside its tile at 390px, whole and on one line.
