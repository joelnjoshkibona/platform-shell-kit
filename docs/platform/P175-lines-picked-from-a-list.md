# P175 · Lines picked from the product's own list, and many records in one save

Status: **decided** (kit 2.42.0). Amends P115 (documents with lines); owner 2026-12-28. Proposed by a product that sells from
batches, tried on its orders and quotations and ported here.

## Why

P115's line form starts with an item picker: a name, a SKU or a barcode. That is enough when the name says what is sold.
Where it does not, the user chooses by other facts: which batch, when it expires, how many are left, at what price. A picker
row has no room for those, so each product would write its own line editor, which P115 exists to prevent.

The same product also records twenty received items from one paper, and types every field of each. That is not a document
with lines (nothing is shared but the save), and opening a dialog for each item makes it slower than the paper.

## Decision

### Picked first (`picker`)

`DocLines` takes a `picker`. **Add a line** then calls it instead of opening the line form:

1. The product shows its own list in a dialog (`openDialog`): its columns, its search, and why a row cannot be chosen. It is
   given `taken`, the items already on the document.
2. The user chooses one; the list calls `pick(id)`.
3. The one line form opens, with that item fixed and its facts above the fields (`itemOf(id).facts`, pairs of label and value,
   and the limit from `limitOf`). A quantity over the limit is refused there. **Back to the list** returns to step 1.

Everything after is P115: the line is a row that never holds inputs, Edit opens the same form, Delete asks once, and the whole
document is one form, one draft, one save. The server still checks the limit on save.

### What a line may hold

| Prop | What it does |
| --- | --- |
| `discountAmount` | The discount is an amount of money, from 0 to the line's own amount. The line keeps `discAmount: true`, and the server works it out the same way: amount ÷ (quantity × price) is the share taken off |
| `units` | The units a quantity may be counted in; the line keeps `unit`. It names what was counted and never changes the quantity |
| `lineFields` | The product's own fields: `from(item, line)` starts them, `vals(x)` gives what the line keeps, `key(item, x)` says which item the line is once they are filled, `same(a, b)` refuses one already on the document with the words in `taken`. Drawn in the slots `line-top`, `line-bottom` and `line-view` |
| `addOff` | Add waits until other fields are filled (a customer, when prices depend on it) |
| `words` | The product's own words in the line form: `title`, `price`, `discount`, `unit`, `back`, `add`, `save`, `added`, `updated`, `tooMany(max)` |

A document that sets none of these is unchanged.

### Many records in one save (`EntryRows`)

When each row is **a new record** and every field is typed for every one, the fields stay on the page: `EntryRows` draws a
numbered box per row, with Remove and **Add another item**; the first field of a new row takes the focus. All rows are saved or
none, and each error sits with its row. The form around it is an ordinary form: one draft, one save, usually a page (P174).

**It is never used for a document's lines.** The test: if the rows belong to the thing being saved, use `DocLines`; if each row
is a thing of its own, use `EntryRows`.

### The phone

Unchanged. Its catalog and quantity sheet (P115) already choose the item first; a product gives its own list in the catalog's
place. Batches with a limit use the sheet's `maxBy`.

## Tests (kit check)

- With a `picker`, Add opens the product's list, and choosing opens the line form with the item fixed; Back to the list returns.
- A quantity over the limit is refused, and so is a discount above the line's amount; a discount of money is taken off once.
- The product's own field is kept on the line and shows in View.
- `EntryRows`: a row is added with the focus in it, removed, and the last one stays.
