# P163 · The phone's colored top, record header, Home and New

Status: **decided** (kit 2.21.0). Amends P56 (the header bar stays quiet; the color sits under it), P46 (where the accent goes) and P129 (a record's page); owner 2026-12-22, choosing these parts from a product's phone prototype.

## The colored top

- Home (behind the greeting), Profile (behind the name), the menu's head and the sign-in screens have a **deep shade of the accent** behind them, with a soft light of the accent in the corner. The first cards overlap its lower edge.
- The bar with the title, search and avatar stays plain. Lists, forms and every other page stay plain: the color says where one starts.
- **The color is always made from the accent**, the organization's when it has its own (P46), never a color of its own: `--top` is 36% accent into near-black, 20% in dark. White text on it reads at 4.5:1 or better for any accent. The app works the shade out once when the accent is set and keeps the finished color, so an older web view needs no `color-mix`.
- Signed out, the accent is the product's.
- **In the app, the strip under the phone's clock stays plain** on the sign-in screens and the menu, as it does above Home's title bar: Android draws the clock and the icons for the theme, dark in light, and they would be lost on the shade. The prototype draws its own white ones.

## A record's top (`RecordTop`)

- A record's page opens with one dark card in the same shade: a picture or initials, the name, or **the amount large** when the record is about money.
- Its status, at most three short facts as chips, and up to three quick buttons (Call, SMS, WhatsApp) when the record has them.
- The name is never cut short; it wraps.
- A module says what goes in it from the fields it already declares: `label`, the status, and `top: { amount, facts, actions }` on the phone side. With nothing said, it shows the name and the status.
- Actions that change the record stay in the bar at the bottom.

## Home

From the top, each part shown only when a module supplies something this user may see:

1. The greeting, the place and the user's role.
2. **Figures**, two in a row, with a trend when there is one to compare with ("12%" up or down, with an arrow as well as a color).
3. What is on this phone and waits to be sent (P102).
4. Up to **four round actions**.
5. **Waiting for you**: the three newest, and All with the count.
6. The modules' own cards (`homeCards`).

## New, in the bottom bar

- The middle of the bar is a raised round **+ New**. It opens a sheet with what this user may add, from the modules' `quickAdd`.
- With one thing to add it opens that form at once. With none, the bar has no middle button.

## Not taken

- Short messages moving from the bottom to under the header, and a full screen after every finished task: the kit keeps P118's done moment for the writes that matter.
- Names, marks and colors of the product it came from.

## Tests

- White text on the top reads at 4.5:1 or better for every preset accent and for the lightest and strongest colors, light and dark.
- Home with no figures, no actions and nothing waiting shows the greeting and no empty boxes.
- A user who may add one thing gets its form from New; one who may add nothing has no New.
