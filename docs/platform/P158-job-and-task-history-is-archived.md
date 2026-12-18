# P158 · Job history and scheduled task runs are archived

Status: **decided** (kit 2.14.0). Amends P97 (Scheduled tasks: "each run is kept for 30 days") and P156, which archived only
the logs. The owner, 2026-12-18: these histories are archived like the logs, so nothing is deleted.

## What moves

| History | Screen | After 90 days |
| --- | --- | --- |
| Finished background jobs (done or failed) | Queue, History | Moves to an archive |
| Runs of scheduled tasks | Scheduled tasks, a task's runs | Moves to an archive |

- Jobs still waiting or running are never touched: only a finished job is history.
- The rules are P156's: one compressed file per history and month, in the same private storage; a month moves once all of it
  is over 90 days old; the same daily task does it; a row leaves the database only after it was read back from its file;
  archives are never deleted on their own.

## Reading them

- **Logs, Archives** lists these files with the logs' own: the log column says **Background jobs** or **Scheduled tasks**.
- The command that loads a month back takes them too, for 30 days, after which they go back out.
- Queue and Scheduled tasks say under their titles that what is over 90 days old is in Logs, Archives.
- A failed job that was archived can no longer be retried from Queue; loading its month back makes Retry possible again.
