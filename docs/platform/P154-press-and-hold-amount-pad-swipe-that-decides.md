# P154 · Press and hold, the amount pad, a swipe that decides

Status: **decided** (kit 2.9.0). Amends P120's SwipeRow. The owner, 2026-12-15, from a product's phone prototype: a
step that moves money is confirmed by a hold, money is typed on a pad, and a swipe that decides opens the decision
instead of making it. Which swipes decide is said per side: an action keeps running when let go.

## Press and hold (`HoldBtn`)

For a step that moves money or cannot be put back: pay, approve an expense, mark a budget paid.

| | |
| --- | --- |
| Look | the footer's main button, full width, an icon (Fingerprint by default) and a label that says what it does ("Hold to pay TZS 30,000") |
| Hold | a darker bar fills the button from the left in 0.9 s; then the step is done, with a short vibration |
| Let go early | nothing happens; the bar empties and a toast says "Keep holding to confirm" |
| Keyboard | Enter or Space confirms at once: the hold guards a thumb, not a keyboard |
| Screen reader | its name ends ", press and hold"; an activation that is a click with no press before it confirms at once. **To be tried with TalkBack on a device** before a product relies on it |
| Not | a step that can be put back: that keeps P120's Undo toast. A hold replaces the step's yes-or-no dialog, never both |

## The amount pad (`AmountPad`, `AmountField`)

| | |
| --- | --- |
| Pad | keys 1 to 9, 000, 0 and delete, 48px high in three columns; above them the figure, grouped as it is typed, with the currency |
| Amounts | whole amounts in the product's currency (no cents key yet); at most twelve digits; a leading zero is dropped |
| Keyboard | a keyboard's digits and Backspace type on the pad, unless a text field has the focus |
| `max` | above it the pad says "At most …" and the sheet's main button stays off |
| `AmountField` | a form's money field: the grouped amount (or the currency and 0, muted), a calculator icon, a lock when disabled. A tap opens the pad in a sheet over the whole phone (also from a sheet), with **Use this amount** |
| Amount sheet | the kit's sheet for an amount (pay supplier, change a payment) puts the pad where the field was; All and Half stay under it; `hold` makes its button a `HoldBtn` |

## A swipe that decides (`SwipeRow`)

A side is `{ label, icon, tone?, decides? }`. `tone` is primary (default), success or destructive.

| Side | Letting go past 96px | Example |
| --- | --- | --- |
| an action | runs it: the row slides out, then `swipe(side)`; Undo when it can be put back (P120) | archive, mark read |
| a decision (`decides: true`) | the row springs back and `decide(side)` opens the decision's sheet, saying which side was swiped; nothing is written | approve, decline, pay |

- **What must be a decision**: approve, decline, pay, and anything that moves money or cannot be put back.
- The sheet decides: its own buttons, and a `HoldBtn` when the step moves money.
- P120 stays: a vertical drag cancels; the swipe arms at 96px with a short vibration; a long press asks for the row's menu. Once the finger has moved, the row keeps it until it is let go, so a swipe that starts near the edge still works. A drag is never a tap.
- Every side is also in the row's menu or on the record's page: nothing depends on a gesture.

## The prototype

`prototype-phone`:
- **Expenses**: the owner swipes a waiting expense. Right is Approve and left is Decline. Either one opens the expense's sheet, with a line saying what approving does. Approving is a hold. **Add an expense** takes its amount on the pad.
- **Supplier**: Pay supplier is the pad, with a hold to pay.
- **Messages**: archiving keeps running on release.
- **Design system** shows all three.

The states menu has **Swiped to decide**, **Pay, press and hold** and **Amount pad**. Screenshots:
- `swipe-armed`, `swipe-decide` and `swipe-decide-dark`;
- `hold-pay`, half held;
- `amount-pad`.
