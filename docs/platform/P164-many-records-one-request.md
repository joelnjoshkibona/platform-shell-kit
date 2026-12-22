# P164 · Many records, one request

Status: **decided** (kit 2.23.0). Amends P99, P152 and P161; owner 2026-12-22 ("All or nothing").

## Why

While an action waited for approval, a batch skipped every row with "ask for it on the record", and a file could not be imported at all. Thirty rows meant thirty requests.

## Decision

- **A batch or an import whose action waits for approval becomes one request**, on the action's own workflow. It is approved or rejected **as a whole**; an approver does not pick rows.
- **The approver sees what it covers**: how many, the first five by name, and all of them on a tap. For a file, also its name, and whether each row is new or changes a record.
- **Each record is checked again when it runs.** One that no longer applies is skipped, and listed with the reason. The others go through.

## Asking

- The button says **Request to …** (batch) or **Request to import 7 locations** (the wizard's last step). Deletes do not ask to type YES: nothing is deleted yet.
- **Rows the action cannot apply to are left out at once**, and the dialog says which and why. When none is left, there is nothing to ask for.
- **A record that already waits** for the same approval, alone or in another batch, is left out too, with that request's number.
- **All that match is fixed when it is asked for.** Records that match later are not in the request.
- **A file is checked first, as always**, so only what could be imported can be asked for. With a wrong row and "Import nothing", nothing is asked for.
- **A file that creates and changes, while both wait**, is asked for twice, one after the other: creating first, and once that is approved, changing. Each action keeps its own approvers. Nothing is imported before both are approved.
- **The request's location** is the one all its records share; else the organization, so its approvers are those at the top.
- An Owner's own batch or import runs at once.

## Once approved

- It runs in the background as the user who asked (P95), whatever its size, by the rules and rights of then. The request links to the job, and the job lists what was done and what was skipped, with why.
- A file asked for with "Import nothing" keeps that rule: a row that has become wrong by then stops the file, and the job says which.
- A row that would now need something the request did not cover (a new row that has become a change) does not go in, and says so.
- When the user who asked may no longer do it, or is not active any more, the request says "It was not run" with the reason.

## Rejected or canceled

- Nothing happens to any record. A file kept for the request is deleted.
- **The kept file waits as long as its request does.** A file that is not in a request goes after a day (P152).

## Tests (kit check)

`tools/prototype-shots/decisions.test.js` (P164), in the browser: nothing is done before approval; a rejected batch does nothing; an approved one runs and lists the record that no longer applied; a file goes in only once approved.
