# P97 · The system screens

Status: **decided** (kit 1.14.0). From the owner's review of the system modules, 2026-11-07 ("logs, queue, scheduled tasks, trash, notifications, permissions are important aspects to have in the system"), and the proposal `docs/proposals/P94-P98.md`. The backends come from SYSTEM_SHELL: `app/Project/Logs` (activity, error, login and request logs), `app/Project/Queue`, `app/Project/ScheduledTasks`, `Modules/Core/Trash`, `Modules/Core/Notifications`.

## Decision

- Six core screens, drawn in the prototype (`parts_system.js`) as kit list pages with details sheets (P24, P26, P39, P40), in every product:
  - **Logs**, with tabs Activity, Sign-ins, Errors and Requests in `?tab=`. Activity entries link to their records (P85). Errors are grouped with a count, first and last seen, and the call stack. Export runs as a background job (P95). Logs are kept 90 days and then archived (P156), and passwords, tokens and form answers are never written to them.
  - **Queue**: KPIs (failed, running, waiting, done today), jobs by status with failed first, progress, tries and who started them; Retry failed, Retry, Cancel, Delete (`Queue.retry`).
  - **Scheduled tasks**: each cron task described in words with its command, how often, the last run (worked or failed, when, how long), the next run; Run now and pause or resume (`ScheduledTasks.manage`); recent runs in a sheet. Runs over 90 days old are in Logs, Archives (P158).
  - **Trash** (amended by P184: what comes back, how long it stays, records kept aside): deleted records by module, who and when, what was deleted with them, the days left (a warning under a week); Restore (`Trash.restore`); Delete for good and Empty trash behind the YES gate (`Trash.purge`). Records go for good after 30 days (a scheduled task).
  - **Notifications**, with tabs in `?tab=`:
    - Inbox;
    - My settings (channels per kind, quiet hours, P36);
    - Rules (`Notifications.manage`, P160): which event tells whom by which channel, switched on or off for this organization only; sign-in and account messages are always on;
    - Announcements (`Announcements.send`, P160): one message to everyone or to chosen roles, with channels, now or scheduled. This replaces Broadcasts. The tab shows only when the Announcements module is on.
  - **Permissions**: every permission in words with its name and module, the number of roles and users; a sheet listing the roles (links) and the users who have it through their main role.
- Routes: `logs`, `queue`, `scheduled-tasks` (not `tasks`, which products use for their own modules), `trash`, `notifications`, `permissions`.
- The System menu: Monitoring (Logs, Queue, Scheduled tasks), Messaging (Notifications), Content (Media, Trash). The Broadcasts and Notification settings items are gone, folded into Notifications.

## Amended (2.31.0, 2026-12-24): a notification reaches one user

The bell showed every role the same lines and a fixed count, and the Inbox showed others.

- A line carries **who it was sent to** (a user, or everyone), **what it is about** (module and record, or a page) and, when needed, **the permission it takes to read it**.
- The bell (the newest five, then All notifications) and the Inbox show **one list**: the lines sent to this user about what they may still see. A user who loses access to a record no longer sees its lines.
- **The unread count is counted from that list**; with nothing unread the bell has no dot.
- A line opens its record (or its page) and is then read.
- While viewing as a user the list is that user's, and nothing is marked as read.

A product names the record, and the permission when it is not the record's own, wherever it sends a notification.

## Why

These screens were placeholders, yet every running product needs them: to see what happened, to recover from a failed job or a deleted record, and to control who is told about what.

## Tests (kit check)

- The bell's count and dot, and the Inbox's, are the unread lines of the user's own list; one read in the Inbox lowers both.
- A role without `Users.list` or `Queue.list` does not see the lines about users and jobs.
- Viewing as a user shows none of the administrator's lines and marks nothing as read.

## Extension point

`SYS` in `parts_system.js` holds the demo data. A product's own scheduled tasks, job kinds, trash modules and notification rules appear in the same screens from the API.
