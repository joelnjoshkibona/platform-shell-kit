# P143 — Changing the platform without editing it

Status: decided 2026-12-06 (the owner): "We can add the extension points but let us ensure these modules are very,
very flexible to override, so that the user will never have a pain trying to work out how everything works." Amends
P83 (a product binds its own class) and the record pages of P101, from an audit of 72 changes a product asks for.

## Decision

1. **A product never edits a Kernel or Core file**, in any part, so it keeps taking Bootbox's changes as patches.
2. **Core screens are built from declarations.** Lists, forms, record pages and the shell's menus (the avatar menu,
   the top bar, the phone's Profile) are made of keyed entries: columns, fields, sections, actions, menu items. A
   product adds, hides, reorders or swaps an entry by its key, with the same calls on the web and on the phone:

   ```ts
   extendModule('Users', {
     list: { columns: { add: [employeeNumber], hide: ['last_seen'] }, sort: '-created_at' },
     form: { fields: { add: [employeeNumber], after: 'email' } },
     record: { sections: { add: [idCardSection] } },
   })
   ```

3. **Named slots where a declaration cannot reach**: each core screen offers a few named places for a product's own
   component (below the sign-in form, a record page's header). The slots of every screen are listed in the component
   specs.
4. **The smallest change first.** A product changes an entry; failing that, it replaces one page and keeps the rest of
   its module; only failing that, it replaces the whole module. Replacing a module removes it: its code does not load,
   and nothing in the platform imports it.
5. **Extension points the audit found missing**, which Bootbox builds:
   - sign-in methods and sign-in fields, ending in the platform's own session (a "Sign in with Google" button);
   - declared list columns, row actions and sorts; declared form fields and record sections, and a record page for
     Users;
   - shell menus as declarations;
   - a product's wording over the platform's: one English message changed without copying its file, and every
     message a translation key;
   - languages a product configures, beyond English and Swahili (P145);
   - notification channels and file storage a product supplies (a WhatsApp channel, S3).
6. **Proven by the example module.** Each of the 72 audited changes is a check in Bootbox's example product: it passes
   without editing a Kernel or Core file, or it is listed as a known gap. A new extension point comes with its check.

## Why

The audit found the rule realistic on the API (22 of 28 changes clean, mostly through a small subclass of a service)
and not on the screens: 6 of 25 on the web and 8 of 19 on the phone. Adding a column to the Users list, a field to a
location's form or a button to the sign-in screen meant copying the whole page or module, which then stops receiving
fixes. One vocabulary of declarations, the same on every screen, is learned once; a hook invented per screen would
have to be learned screen by screen, and each is a promise Bootbox keeps.
