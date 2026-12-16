# P155 · Errors that reach the developer

Status: **decided** (kit 2.11.0). Amends P72 and P113. The owner, 2026-12-16: the user keeps control of the log, and the
developer of each product decides whether errors are sent by the app, sent after the user agrees, or exported by hand.

## Who sends an error report

The developer sets one of three modes when the app is built. No screen and no server can change it.

| Mode | What happens after an error | What Profile shows |
| --- | --- | --- |
| `manual` (default) | Nothing is sent. After a crash the next start offers **Export the log**, and the user chooses where it goes (P72) | "Kept on this phone. Nothing is sent unless you share it." |
| `ask` | The first error asks once: **Send error reports?** with Send and Don't send. Nothing is sent before a yes; the error that raised the question goes with it. Don't send leaves the app as in `manual` | A switch, **Send error reports**, that changes the answer at any time |
| `automatic` | The report is sent without asking | A line that says so: "Error reports are sent to <product>." No switch |

- In every mode the user can open, export and share the whole log.
- Turning the switch off also deletes the reports still waiting on the phone.
- In `automatic` the line in Profile is never left out. A product that uses `ask` or `automatic` says so in its privacy policy
  and in the store's data form.

## Where a report goes

| The app's data | Where |
| --- | --- |
| On the server, or on the phone and synced | The product's own server |
| Only on the phone | The report address, when the product sets one; with none, the app behaves as `manual` whatever its mode |

A report waits on the phone while there is no connection and never holds up the app. It also works before sign-in. The server
shows it in **Logs, Errors** (P97), grouped with the others, marked as the phone app, kept 90 days and then archived (P156).

## What a report holds

| Holds | Never holds |
| --- | --- |
| The error's kind and message; up to 15 places in the code | Names, notes, amounts, phone numbers, coordinates, PINs, tokens (P72) |
| The app's version and build, the Android version, the phone's model, the screen's route pattern | The address with its record ids, what was typed, a request's or an answer's body |
| The request id, when a request failed | |
| The last 200 lines of the app log, which follow P72 | |

A message can quote a value, so text in quotes and runs of four or more digits are masked before it is kept or sent.

The same error in the same version is sent once a day with how many times it happened; at most 20 reports a day leave a
phone, and at most 50 wait on it, the oldest dropped first. A failure to send a report is logged and never reported itself.

## One line for each request

Each request to the server writes one line to the app log: the method, the route pattern, the status or "no connection",
the milliseconds and the request id.

    GET /tasks/{id} 200 340 ms, request 7f3c9a1e

- The phone makes the request id and sends it as `X-Request-ID`. The server keeps it when it is 8 to 64 letters, digits or
  hyphens, makes its own otherwise, and answers with the one it used. Its Logs find the request by it.
- An error page or toast for a failed request (5xx) shows it as **Reference**, so a user can read it out.
- Never the query, the body, names, numbers or amounts. A success that repeats (a screen that refreshes itself) follows
  P113's rule: the first few, then every tenth.

## Traces that can be read

- An error keeps up to 15 places (it kept 3), and an error or warning that the app's own code writes to the console is logged.
- The build makes source maps, never puts them in the app, and keeps them privately by version and build. A command turns a
  report's places into file and line.
