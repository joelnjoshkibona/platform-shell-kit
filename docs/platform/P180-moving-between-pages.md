# P180: Moving between pages, and one scrollbar

Amends P8 (page curtain), P173 (three views of one list) and P174 (a form that opens as a page). Owner, 2026-12-30, after trying it in a product with its own data.

## Why

- **The curtain slowed every page change.** Closing took 440ms, opening 600ms, and the next page started to load only once it had closed. The app's pages are already in the browser, so users waited for the animation and for nothing else.
- **A list page had two scrollbars.** The table's height was the window less a fixed amount, which was too little on most pages, so the page was a little too high as well. The wheel moved one or the other.
- **Names wrapped in a half empty column**, and record pages stopped at 1600px beside lists that did not.

## Moving between pages

| When | What the user sees |
| --- | --- |
| Every page change inside the app | The new page rises in: 10px, 220ms, the standard curve. The menu and the top bar do not move |
| The next page is not there after 120ms | The page being left stays, under a half transparent veil with "Opening {page}…". The veil covers the page only; the menu works, and another press goes there instead |
| First load, sign-in and out, another organization, View as | The curtain, as before: everything changes, not only the page |
| Sign-in steps, tabs inside a page | Nothing, as before |

- Navigation never waits for an animation.
- A page change that did not happen (a form that asked to stay) takes the veil away and moves nothing.
- Reduced motion: nothing moves, the veil still shows a wait.

Measured with 250ms of network delay: a page was complete after 1.1s with the curtain, and after 0.3 to 0.6s without; it could be used at once.

## One scrollbar

- On a screen of 640px and up, a **full table** that ends its page ends at the foot of the screen, with the paging under it always in sight. The rows scroll, the page does not.
- The height is **measured from the page**: what stands above (title, tabs, filters, chips) and under the list (paging). It follows when they change. No fixed `calc()`.
- At least 280px: on a very low window the page scrolls as well.
- A list with more than 140px of other content under it, or in a dialog, keeps its own height.
- Another page of rows starts at its first row. Fit, Cards and phones scroll with the page.

## Widths

- **A name takes its whole column** when the table has width to spare. A table wider than its card is unchanged: a name wraps at 420px.
- `page-detail` takes the whole width, as `page-wide` does; so do form pages of width `lg` and `xl`. `md` stays 760px and `page-narrow` 860px: long lines are hard to read.

## The menu

**One entry is marked: the closest.** `/partners/new` marked both "All partners" and "New partner", because its address begins with the list's. A name that needs two lines makes its entry higher.

## In the prototype

The Screens pill has **Slow page**, which holds a page back for 1.2s to show the veil.

## Not covered

The phone app: its own motion (P118) and lists (P163).
