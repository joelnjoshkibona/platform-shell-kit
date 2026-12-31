# P182: A refused save says why

Touches P60 (uncertain writes) and P161 (a save that waits for approval). Owner, 2026-12-31, from a product whose server refuses a save for a reason of its own.

## Why

A product's server can refuse a save the user's permissions allow: the copy is read only, or the feature is outside the organization's package. The server said why, and many forms did not: "The role could not be created. Try again." The user tried again, for nothing.

## The rule

- **The server gives a reason**: `403 { reason, message }`. `reason` is a code, `message` is the sentence for the user, in the user's language. A 403 without a `reason` stays as it was.
- **The app shows the message itself**, in one place, for every save, delete and action: a toast, "Nothing was changed" and the message under it. A product and a form add nothing.
- **The form stays open** with everything typed, and does not say "Try again": the same save would be refused again.
- **What the user did not ask for stays quiet**: a draft saved while typing, a notification marked as read, the language, a sync. A refusal there shows nothing.
- **The same message shows once** while it is on screen, however many saves were refused.
- An export or a file that is refused shows the reason in its own message.
- The sign-in screens keep their own words: signing in is not a save.
- `two_step_required` (P167) keeps its own answer: the setup step opens.

The same on the web and the phone. A phone that keeps its records lists a refused change with its reason when it syncs, as before (P102).

## In the prototype

Nothing is drawn: the prototype has no server, and the toast is the shell's own.

## Tests (in the product)

- A save refused with a reason shows the message once, keeps the form open and says nothing else.
- A 403 without a reason, and a refused draft, show no such message.
