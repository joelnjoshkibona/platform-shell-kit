# P184 · Trash: what comes back, how long it stays, and records kept aside

Status: **decided** (kit 2.55.0). Amends P97 (the system screens: Trash).

## Why

Three products met the same edges of Trash. A restore ended in a short message, and the user then had to find the record
again to finish what the restore left to do. A record that could not come back said only "Try again". One number, 30
days, decided when every record goes for good, though a business record may have to stay until someone decides. And a
table another system also reads cannot carry a "deleted" mark: that system would still show and count the row.

## Decision

| | |
| --- | --- |
| After one record is restored | a small dialog: **"{record} is restored"**, what came back with it, and **"Do you want to open it?"** with **Open {what it is}** and **Stay in Trash**. Open leads to the record's own page |
| With no page of its own, or without the right to view it | the message as before ("Restored: {record}") |
| After a batch | the batch's result as before; no dialog |
| Trash knows no module's rules | nothing about one module is drawn in Trash. What is left to do with a restored record (link it again, check a figure) is an action on the record's own page |
| A record that cannot come back yet | stays in Trash, and the message gives the module's reason in its own words: **"Not restored: {record}"**, "It belongs to "Dodoma Branch", which is in the trash. Restore that first." Never only "Try again" |
| A declared parent in the trash | is such a reason, for every module, with nothing to write: the parent is restored first |
| How long a record is kept | 30 days, or what its module declares: a number of days, or **until deleted**. The row then says **Kept until deleted** in place of its days |
| Records kept until deleted | are left alone by Empty trash and by the nightly clean-up. Delete for good, one by one or as a batch, still removes them (`Trash.purge`, behind YES) |
| Empty trash | names what it empties ("every record that has days left") and says how many it left; it is not offered when nothing may be emptied |
| Records kept aside | a module whose table cannot carry the deleted mark declares it. Its record is then really deleted, and a copy of it, with every row that went with it, is kept in one table of the platform's, written in the same save. Trash lists both kinds together, with the same columns and actions: the user sees no difference |
| Restoring one kept aside | writes its rows back as they were, in one save. If something it needs is gone or a value it held is taken, nothing is written and the reason is given |
| Deleting one kept aside for good | removes the copy |
| Elsewhere | lists, pickers, search, reports and exports never see a record that is in Trash, of either kind |

A module that declares nothing sees one change: the dialog after a restore.

## Extension point

In the app, the module's manifest:

```json
"trash": { "keep_days": 90 }
"trash": { "keep_days": null }
"trash": { "keeps": "aside", "with": { "stock_count_lines": "stock_count_id" } }
```

`keep_days: null` is "until deleted". `keeps: "aside"` names the tables that go with the record and the column that
points at it; a module that needs more (rows two steps away, a figure to put back) gives a class of its own with two
methods, what leaves with the record and what is done when it is back. A manifest that names a table or a column that
does not exist fails loudly.

In the prototype: a row of `SYS.trash` with `left: null` is kept until deleted, and `blocked` holds the reason it cannot
come back yet.

## Built in the prototype

`parts_system.js`, the Trash page: "Stock count, Arusha, March" is kept until deleted; "Dodoma Branch: Front desk" cannot
come back while "Dodoma Branch" is in the trash; restoring a role, a location, a file or a form asks whether to open it.

## Checked by

`decisions.test.js` P184: the kept record says so and survives Empty trash; the child stays and says why; the dialog
after a restore, Open and Stay in Trash; Empty trash is not offered with nothing to empty.
