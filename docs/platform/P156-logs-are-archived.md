# P156 · Logs are archived, never deleted

Status: **decided** (kit 2.12.0); extended by P158 (kit 2.14.0) to finished background jobs and scheduled task runs. Amends P97 and P155, which said logs are kept 90 days. The owner, 2026-12-16, on deleting
them: "Do not delete the logs then." A record's History reads the same entries as Logs, and what is deleted cannot come back.

## What stays and what moves

| Entries | After 90 days |
| --- | --- |
| Changes to records (who created, changed or deleted what), access changes, view-as sessions | Stay in the database for good |
| Requests, sign-ins, errors, the app's own technical lines | Move to an archive |

- History is therefore always whole. Each change names its record in an indexed column, so a long log does not slow it down.
- The technical lines are marked as such when they are written, so a change is never taken for one.

## The archive

- One compressed file per log and month (JSON, one entry per line, every column), in private storage: the server's own disk,
  or the cloud storage the product sets.
- A month moves once all of it is over 90 days old, so an entry stays in the database for 90 to 121 days.
- A daily scheduled task does it. It writes the file, reads it back and compares it with what it wrote; **only an entry read
  back from the file is taken out of the database**. A failure leaves the entries where they are and is tried again the next day.
- Archives are never deleted on their own. They hold addresses (IP) and devices, so they are as private as the logs.

## Reading an archive

- **Logs, Archives**: a list of the files, newest month first: the month, the log, how many entries, the size, and Download.
  It is open to those who can open Logs, the platform's developer account.
- A command loads a month back into the database, where the Logs screens, reports and a request's timeline show it again. It
  goes back out after 30 days; the file stays throughout.
- The Logs screens and the reports on sign-ins and user activity cover what is in the database. They say so nowhere but on
  Logs, under its title.
