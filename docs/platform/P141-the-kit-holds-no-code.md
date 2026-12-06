# P141 — The kit holds no code; Bootbox holds no copy of the kit

Status: decided 2026-12-06 (the owner), from an audit that found the phone app's code in two places (the kit's
`templates/mobile`, 103 files, 23 of them identical to Bootbox's) and the kit's frontend rules and component library
copied into Bootbox and drifted (376, 290 and 76 lines apart). Amends P93 and P94.

## Decision

1. **The kit says what the platform is and why; Bootbox is the code.** The kit holds the glossary, the decisions, the
   prototypes and screenshots, the frontend rules, the component specs, the build guide, the user guide and the
   planning templates for a product's repository. It holds no product code: `templates/mobile` and `templates/shared`
   are removed, and Bootbox's phone app is the only source of the phone app's code.
2. **Bootbox, and every product, holds no copy of a kit document.** They link to the kit at the version their
   `kit.json` pins. Where Bootbox must differ from the kit, the kit changes first (a new P), or the difference is
   listed under "Owed to the kit"; a copy is never edited to differ.
3. **Data that code tests against is a fixture inside the part that uses it** (for example the accent vectors), named
   with the kit version it came from.

## Why

Two owners of the same code, or of the same rules, drift apart silently: the audit found three versions of the
component library and Bootbox's agent guide naming a kit version 23 releases old. With one owner for each kind of
thing, "Bootbox disagrees with the kit" always has one meaning: a bug in Bootbox, or a P not yet built.
