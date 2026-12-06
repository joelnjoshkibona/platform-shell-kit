# P139 — One glossary, one word for each thing, American spelling

Status: decided 2026-12-06 (the owner), from an audit of the kit and Bootbox that found two spellings of the same word
(organisation 451 files, organization 345 in Bootbox), three words for an organization (organization, tenant,
workspace), two for a user (user, person) and two for the phone app (phone app, mobile). Replaces the build guide's
glossary chapter as the source of the platform's words.

## Decision

1. **`CONTEXT.md` at the kit's root is the glossary.** It holds the platform's own terms, one meaning each, and the
   words to avoid for each meaning. It holds no implementation detail. The build guide's glossary chapter points to it.
   A new term, or a changed meaning, is a change to `CONTEXT.md` in the kit first.
2. **One word for each thing, in text and in code.** A word listed under _Avoid_ is not used for that meaning anywhere:
   screens, messages, docs, comments, identifiers, file and folder names. In particular:
   - **Organization**, never tenant or workspace (`TenantRules` becomes `OrganizationRules`; "tenant data" becomes
     "an organization's data"). A tool's own term with another meaning stays (an npm workspace).
   - **User**, never person or people, for someone who signs in ("1 user", "the user taps Download").
   - **Phone app**, never mobile app or mobile. The phone app's folder is `phone/` (P140).
3. **American spelling everywhere**, in the text a reader sees and in code alike: organization, color, behavior,
   center, canceled, catalog, -ize. A word whose spelling is fixed by a tool or a standard (CSS `color`, Laravel
   `authorize`) already agrees.
4. **Two kinds of status, named apart.** A **status** (Active, Pending, Inactive) says whether a record is in use; it is
   fixed and the same in every organization, and code compares it by its code (`active`), never by a database id. A
   **workflow status** is a step in a module's own process (P47).
5. **Checked on every change.** A convention test in each part reads the _Avoid_ words from the glossary and fails when
   one appears with that meaning; a second fails on British spellings. A legitimate other meaning is allowed on its line
   with the marker `kit-terms: allow`.

## Why

The same thing under two names is found by half the searches and read by half the readers as something else. The
audit counted the cost: an English message keyed `organization_not_found` that says "Organisation not found.", a role
described as running "the workspace", and comments that call one organization a tenant in one file and an organization
in the next. American spelling was chosen over British although British was the more common in text: it is the only
spelling that can be the same in code and in text, since identifiers, tables and routes (`organization_id`,
`X-Organization`) and the tools' own words are American, so one search finds every mention.

## Not decided here

Where the words already used in Bootbox and the kit change: that is the work of the version that applies P139–P145
(P140, "Existing products").
