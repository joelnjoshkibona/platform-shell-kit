# P151 — A field shows its error on its control

**Amends** FRONTEND_RULES' form rules ("error under that in `text-xs text-destructive`") and the API select's `error`.
**Owner**, 2026-12-07, from a product built on the kit where Save is always pressable and pressing it marks every
missing or wrong field: some marked fields stayed grey, with "Required." under a control that kept its normal border.
Confirmed on Bootbox's own New location form: both the Name and Code messages show, and both boxes stay grey.

## Why

Only the controls that draw their own error state turned red (the API select through its `error`, the PIN input, the
file picker, rich text, document lines); the text input, the select, the date picker, the time field and the text area
did not. There is no kit field (label, control, help, error), so every form writes the stack by hand (73 error lines in
29 files in Bootbox) and every product solves the error state again.

## The decision

1. **Every control draws `aria-invalid`.** A control marked `aria-invalid="true"` draws the destructive border, and its
   focus ring in the destructive color: the text input, the select's button, the date picker, the time field, the text
   area, the API select and the rest. The API select's `error` sets `aria-invalid` instead of its own class, so every
   control looks the same.
2. **A kit field.** `Field` holds a label (with the required star), the control (its slot), the help text and the error,
   `gap-1.5` apart. With an error it marks its control `aria-invalid` and links the message with `aria-describedby`;
   both go when the error does. Forms use it instead of writing the stack.
3. **No `role="alert"` on the message.** When Save marks every missing field, an alert on each would make a screen
   reader read them all at once. A refused submit already focuses the first field with an error and shakes it
   (FRONTEND_RULES, `motionInvalid`): the focused control reads its own error through `aria-describedby`, and every
   other field reads its own when reached.
4. **One rule line**, beside "Label above, help text under, error under that": a field with an error draws its control
   with the destructive border and `aria-invalid`, described by the message.

## What changes in the kit

FRONTEND_RULES (through a D number), the controls' specs, a Field spec and API, the prototype's form controls; in
Bootbox, the controls' styles, `Field`, and its forms moved onto it.
