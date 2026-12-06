# P144 — Code says why in words

Status: decided 2026-12-06 (the owner), from an audit of Bootbox that found 2,158 references to P decisions in 814 code
files, and 1,058 references to 120 D decisions in 536 files that are defined nowhere a reader can open: the decision log
of the products the platform core came from.

## Decision

1. **A comment states its reason in plain words**, complete without opening another document. It does not cite a P or a
   D number.
2. **Decision numbers live where tracing matters**: the kit's decisions and specs, the guides, commit messages and
   pull requests, and the convention tests that enforce a decision. A D number belongs to a product's own log: Bootbox
   does not cite one anywhere, and the kit cites one only as the historical source of a P.
3. **Plain names**: no project-plan words in names or comments ("Phase 2", `RolesPhase2Test`), and a name says what a
   thing is (a form's options service, not a "splash" service).
4. **Checked on every change**: a convention test fails on a decision number in a code file.

## Why

"(P27, P33, P35)" tells a reader nothing until they open another repository, and "D46" tells them nothing at all. The
reason in words survives a renumbering, a withdrawn decision and a product that has never seen the kit.
