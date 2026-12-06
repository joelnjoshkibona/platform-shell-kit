# P145 — The web app speaks the user's language

Status: decided 2026-12-06 (the owner), from an audit that found the web app shipping Swahili wording and about 25
Swahili date formats while nothing in it ever changed the language, so it always showed English. Amends the
translation rules (English the default and the fallback).

## Decision

1. **The web app shows the user's language**, as the phone app does: the language in the user's profile, then the
   browser's, then English. The user changes it from the avatar menu.
2. **Languages are a product's setting**, not fixed to English and Swahili. A product adds a language by adding its
   wording files and naming it; dates and numbers follow the language through one place, not a check in each screen.
3. English stays the default and the fallback: a missing message shows English.

## Why

Wording that is shipped but never shown is cost without use, and a user who reads Swahili on the phone met English on
the web. Fixing the language list to two also blocked any product outside the two languages.
