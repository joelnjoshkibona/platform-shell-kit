# P185 · The report first, its settings in one panel

Status: **decided** (kit 2.56.0). Amends P96 (reports and the chart builder).

## Why

A report opened on its settings. On a computer the chart builder took a third of the chart's width; on a phone the user
scrolled past the whole builder before seeing the chart, and past the chart before seeing a row. Shaping the table was
spread over two dialogs and three switches, and a dialog hid the very table it changed. Most visits only read.

## Decision

| | |
| --- | --- |
| What a report opens on | its chart at the full width, then its table. No settings on the page |
| What stays outside the panel | the saved view picker, Filters, Sort, Refresh, Export, quick tabs, search and chips: what a user changes on most visits |
| The button | **Chart and table**, with a gear, at the top right; on a phone the gear alone, with the same name for screen readers. It says whether the panel is open |
| The panel | three parts, one at a time: **Chart**, **Table**, **Saved views**. It opens on the part used last. Changes show at once; there is no Apply |
| From 1024px | beside the report, 340px wide, and it stays in view while the page scrolls |
| Below 1024px | from the bottom, a little over half the screen. The page behind it is **not dimmed** and still works; the chart or the table moves into the room above it, whichever the open part changes |
| Closing | the button again, the close button or Escape. Focus goes back to the button |
| Chart | show or hide it; type; X axis, dates by day, week or month; measures; split by; top N; values (P96) |
| Table | group by, only the subtotals; totals of this page, totals of every matching row, all rows on one page; the columns: shown, order, pinned, and each number column's total (P96) |
| The line above the chart | says what the chart shows, in words ("Average of unit price by week, split by category"), and opens the Chart part. It replaces the chart's own title |
| Grouping | shows as a chip beside the row count, **Grouped by branch**, with a button that removes it: grouped rows are never a surprise |
| A saved view keeps | filters, sort, columns, pins, grouping, totals, and the chart with whether it shows. Not the search |
| When the report differs from its view | a **Save** button appears beside the picker and opens Saved views: **Save the changes**, or **Undo**. In any of the things a view keeps, filters and sort too |
| Someone else's view | is never overwritten: only Undo, or save it under a name of its own |
| Saved views | open, rename, share or keep for me only, open the report with it, delete; the last one is never deleted; save what is on the screen as a new one |
| Export | one menu: the table's files (Excel, CSV, PDF), then the chart's (PNG, SVG, PDF, its data), without the chart's when it is hidden or is one number |
| The chart's height | 320px, and 210px on a phone |

The Group, Columns and Save view dialogs are gone. A product may put its own controls or figures above the chart; they
are not part of this.

## Extension point

None new. A view in `REPORTS[i].views` may also carry `filters`, `sort`, `dir`, `folded`, `aggs`, `footer`, `strip`,
`all` and `showChart`; what it leaves out is the report's default.

## Built in the prototype

`parts_reports.js`, `ReportPage`. Screens > Report settings in one panel (P185) opens the report on each part.

## Checked by

`decisions.test.js` P185: no settings on the page; the panel beside the report and in view after a scroll, and from the
bottom without dimming on a phone; Escape; each kind of change offers Save, and Undo takes it back; another user's view
offers no Save the changes; the grouping chip; the sentence; the chart's files in Export.
