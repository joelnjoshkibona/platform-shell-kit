# P152 — Import: a module declares its fields, a wizard maps the file

**Amends** P24 (Import "only when the backend has them") and P95 (an import's job page).
**Owner**, 2026-12-10, from an audit of the platform's only import: it checked each row and created no one, had no
screen, and said every row was imported. Imports the owner had used in other systems let each module say what it
takes (required and optional fields), give a template, and map a file's own columns to those fields.

## Why

P24 shows Import "only when the backend has them" and P95 makes an import a job, but nothing says what an import
takes, how a file's columns become a record's fields, or what happens to a row that names a branch by a typo, matches
a record that exists, or is wrong. Every module would answer again, and a user would learn each one's rules.

## The decision

1. **A module opts in with an `import` block** in its API `module.json`. It lists the importable fields: each one's
   key, label (a key of the module's words) and whether it is required; for a reference, what a cell may name it by
   (Users: email or name; Locations: name or code), its module coming from `references`; for a workflow status or a
   choice, its values. It also lists the **match fields**, unique in the module, that find an existing record (Users:
   email, phone; Products: code). Each row goes through the module's own create or edit service, so the same rules,
   events and history apply as to a form. No block: no Import.
2. **Import is in the list's More menu** (P173, above Export) behind `<Module>.import`. Opened from a scoped list (a
   location's Tasks tab), the scope's fields are fixed as a form opened with settings fixes them (P100): every row
   gets them and their columns are not offered. Every row passes the create form's location and permission checks;
   a row for a branch the user does not hold is an error that names the branch.
3. **Upload**: CSV (UTF-8, comma or semicolon) or Excel's first sheet, up to 10,000 rows and 10 MB. The limit is a
   setting (`import_rows_limit`). A bigger file is refused here, with its count. **Template** downloads as Excel: the
   fields' labels as headers, required ones marked, one example row, and a second sheet listing each reference's
   and choice's values.
4. **Map**: each column header is matched to a field by its label in either language or its key, case and spaces
   ignored; a select per column fixes the rest, "Don't import" included. A required field left unmapped blocks Next.
   The last mapping is kept per user and module, so a file with the same headers maps itself.
5. **Values**: each distinct value that does not resolve (a reference or a choice) is listed once with its row count
   ("Arusa: 14 rows"), and the user picks what it means or leaves it. A name that matches two records is never
   guessed: it is listed here. What is left becomes a row error that names the choices ('The role "Cashier" does not
   exist. Roles: Owner, Admin, …').
6. **Check** (a dry run, nothing written): how many rows are new, how many match an existing record, how many are
   wrong, with the wrong ones row by row. Two choices, said in the job's "what was asked":
   - **If it exists**: skip it, or update it (only with a match field; an update writes the mapped columns, never a
     blank cell over a value);
   - **If a row is wrong**: import nothing, or skip it.
7. **Import starts a job** (P95). Its page shows the rows imported, updated, skipped (they existed) and wrong, each
   with why, and **Download these rows**: the skipped and wrong rows in the file's own columns plus a **Why** column,
   ready to fix and import again. "Import nothing" that finds a wrong row imports nothing and says so (the
   prototype's JOB-0039).

## What changes in the kit

MODULES (the `import` block), FRONTEND_RULES and COMPONENTS (the toolbar's Import, the wizard), the build guide's
imports section, the prototype (the wizard's four steps on Users, the job page's Download these rows). In Bootbox:
the block, its check, the wizard, and the example Tasks module importing.
