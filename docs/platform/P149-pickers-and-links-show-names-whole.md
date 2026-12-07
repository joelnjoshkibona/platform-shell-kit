# P149 — Pickers and links show names whole

**Amends** P85 (related records are links) and the API select. **Owner**, 2026-12-07, from a product built on the kit
whose item names are long ("Tractor 75HP 4WD with … implements, 3-disc plough …"), and after a before/after review on
Bootbox's own forms at 390 and 1280 px.

## Why

- **The API select** cuts the chosen value on its button and each option's label and sub line short, so two items
  that differ only at the end look the same when choosing and after choosing: a cut-off choice is a wrong choice
  waiting to happen.
- **A related link inside a sentence** ("Rehema Mrema, 1 Dec 2026", "… Groups:") is drawn as one inline box, so a long
  name wraps as a block and pushes the words after it onto a line of their own.

## The decision

1. **A single-pick API select shows names whole.** The chosen value on its button, and each option's label and sub
   line in its list, wrap instead of being cut short; the button grows to fit. A multiple pick's chips are unchanged.
   This is the default, not an option.
2. **A record link flows as text.** `RecordLink` is an inline link with its icon inline, so a long name wraps word by
   word and the punctuation after it stays with its last word.
3. **Its tap area stays 32 px tall,** the height the link has today as a box. It keeps it through vertical padding with
   a matching negative margin, so the text does not move and the tap target does not shrink to the text's height on a
   phone.

## What changes in the kit

The API select's and the record link's specs, the prototype's pickers and links, and Bootbox's `ApiSelect`,
`ApiSelectPanel` and `RelatedLink`.
