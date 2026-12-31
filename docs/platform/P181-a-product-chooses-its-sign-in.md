# P181: A product chooses how its sign-in looks

Amends P48 (sign-in panel and brand mark) and P179 (what a product sets once). Owner, 2026-12-31: "We can choose any design and style it the way the particular product wants it."

## Why

Every product had the same sign-in: the brand panel on the left, the form on the right. A product with a strong logo of its own had no place for it, and a mark wider than it is high was too small to read in its square.

## The rule

A product sets these once, in its own folder. Without them nothing changes.

| Setting | Values | Without it |
| --- | --- | --- |
| **Form** (`signin.layout`) | `right`, `left` (beside the brand panel), `center` (no card) or `card` (centered on a see-through card) | `right` |
| **Ground** (`signin.ground`) | behind a centered form: `brand` (the brand color) or `plain` (the page's own background) | `brand` |
| **Line** (`signin.line`, `signin.lineAt`) | the product's own line drawing, `{ foot, fill }`: thin at the foot, or large behind everything; `off` hides it | none |
| **Wide logo** (`wideLogo`) | an inline SVG in `currentColor` with the whole name, in place of the mark and the name at sign-in | the mark and the name |
| **Mark size** (`logoScale`) | 1 to 1.5: how large the mark is drawn in its square | 1 |

- **The kit still owns the layouts, the colors and the motion.** A product picks one and gives its words and drawings.
- **Every sign-in screen follows it**: sign in, the two-step code, two-step setup, a forgotten and a new password, and choosing an organization.
- **On the brand color every token is the ground or its text color**, the pair P46 checks, so each screen is readable on any brand color. An error is told by its icon and words, not by red. In dark mode the ground is the deep curtain shade.
- **The thin line has its own room** above the foot note. It never crosses a word.
- **A centered form has no brand panel**, so the headline and its points are not shown. The short line (P179's subtitle) stands under the logo.
- **The password has a key icon** at its right, beside Show password, in every layout.
- On a phone `left` and `right` are the same: the form, with the wide logo at the top.

## In the prototype

The settings are in `product.js`. The Screens panel has **Brand and sign-in**, to try each one, and the colors and short lines a product lists in `looks`. What is tried is kept in that browser only.

## Tests (kit check)

- Without settings, sign-in is as before: the panel, the form on its right, the mark and the name.
- Each layout puts the form where it says; a centered form shows no panel.
- On the brand color the words of sign-in reach 4.5:1 in light and dark, for a light, a dark and a bright brand color.
- The password's key stands beside Show password and covers no typed character.
- The thin line does not overlap the form or the foot note.
- What is tried in the Screens panel is there after a reload.
