# P154 · Press and hold, the amount pad, a swipe that decides

Status: **decided** (kit 2.9.0, amended in 2.10.0). Amends P120's SwipeRow. The owner, 2026-12-15, from a product's phone prototype: a
step that moves money is confirmed by a hold, money is typed on a pad, and a swipe that decides opens the decision
instead of making it. Which swipes decide is said per side: an action keeps running when let go.

## Press and hold (`HoldBtn`)

For a step that moves money or cannot be put back: pay, approve an expense, mark a budget paid.

| | |
| --- | --- |
| Look | the footer's main button, full width, 48px high (a finger stays on it; other buttons keep 36px), an icon (Fingerprint by default) and a label that says what it does ("Hold to pay TZS 30,000") |
| Hold | a darker bar fills the button from the left in 0.9 s; then the step is done, with a short vibration |
| Tap, or let go early | the bar empties and the step's yes-or-no dialog opens, saying what will happen ("Pay TZS 30,000?", "Paid from Cash drawer."); its action button confirms |
| Slide off | nothing happens: the way out of a press |
| Keyboard, screen reader | Enter, Space or a screen reader's activation opens the same dialog; it never confirms by itself |
| The dialog | takes the focus, so a screen reader reads it; keeps Tab inside; gives the focus back when it closes. The amount pad takes no keys while it is open |
| The amount changes | a hold ends and its dialog closes when the label, the dialog's words or `disabled` change: what is confirmed is what the press began with |
| Not | a step that can be put back: that keeps P120's Undo toast. After a full hold no dialog follows |

**Amended 2026-12-15 (kit 2.10.0).** In 2.9.0 letting go early only said "Keep holding to confirm", so someone who uses
touch and cannot hold for 0.9 s had no way to confirm; Enter, Space and a screen reader confirmed at once. Now only a
full hold confirms by itself and everything else asks. The second way is not a button on a toast: a toast goes away.

**Tried with TalkBack on an Android emulator (2026-12-15)**, in an app built with it: a double-tap opens the dialog and the
cursor moves into it, Cancel and the action work, and a single touch or a long press confirms nothing. A double-tap that is
held reaches the button as a press, so held for 0.9 s it confirms, as a hold does. A double-tap arrives as a press of a
few milliseconds and not as a click alone, so 2.9.0's "a click with no press before it" would have ignored it. A
product tries it on a real phone before its first real payment.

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
- `hold-pay`, half held, and `hold-ask`, the dialog a tap opens;
- `amount-pad`.
