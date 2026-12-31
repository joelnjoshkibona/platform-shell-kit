# P183 · A product chooses which main roles are offered

Status: **decided** (kit 2.54.0). Touches P13 (one main role) and P110 (the product registry).

## Why

A product adds main roles of its own (P110), such as Cashier and Storekeeper. The platform's Editor then means nothing in it,
yet it stayed in every role picker and was the role an invitation started with. The phone app kept its own list of the
platform's four, so a product's roles could not be given from a phone at all.

## Decision

| | |
| --- | --- |
| What a product says | which of **Editor** and **Viewer** it leaves out, and the main role **an invitation starts with**. Once, in one place |
| Always offered | Owner (to an owner) and Admin |
| Left out of | Invite, Change main role, the users import, the role preview of View as, the approvers of a workflow |
| A user who holds a role left out | keeps it, with its name and permissions. Their own Change main role still shows it, and the Users filter offers it while someone holds it |
| Saving | the server refuses to give a role left out, however it is asked; saving a user's own role again changes nothing |
| Where the role still shows | the Roles page, so its permissions can be read and changed while someone holds it |
| Invitation starts with | the product's choice; else Editor; with Editor left out, Viewer; with both left out, the product's first role |
| Both apps | ask the server which roles are offered, their names and the first one. Neither keeps a list of its own |

A product that says nothing sees no change.

## Extension point

The prototype's `parts_product.js`: `roles.editor.hidden: true` and `inviteRole: 'cashier'`. In the app, one module's
manifest: `"role_choices": { "hide": ["editor"], "invite": "cashier" }`. A role that does not exist, Owner or Admin among the
hidden, a hidden role as the invitation's, or two modules saying it, fails loudly.

## Tests

- `decisions.test.js` P183: with Editor hidden, Invite starts with the product's role and does not offer Editor; a user who
  is an Editor still shows as one and keeps it in their own picker; with nothing said, Invite starts with Editor.
