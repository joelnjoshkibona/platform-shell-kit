# Releasing and running

## A release

1. Every phase ends with its pull request merged and its definition of done ticked.
2. The version is raised (the API, the web app, and the phone app's version name and integer version code).
3. The API is deployed with its migrations; the web app is built and deployed.
4. The phone app is built signed (the key lives outside the repository), its file is checked (SHA-256), and, for an app updated from a download page, `scripts/release.sh` creates the GitHub Release, writes `latest.json` from the notes (`--mandatory` sets the minimum), regenerates the page and waits until it serves the new version; phones update themselves (P79).
5. The release notes go in the guide's "Releases" page. They list the help pictures still out of date (`node tools/help/build.js --stale`); a picture never holds a release back, and none is retaken for it (P171), after a change to shared parts either.

A release that changes only the phone app's screens and PHP can go out as a **bundle update** instead of an APK (P138):
`scripts/release.sh --bundle "What changed"` builds with the version and code of the APK last published (recorded by that
release), refuses when the native side changed since (plugins, permissions, the PHP runtime, push, the splash: then release
an APK), and publishes the zip beside that APK; phones offer it on the Updates page, where users download it and finish
with a quick restart.
`--bundle-rollback` sends phones back to the APK's own files.

## Running it

- **Secrets** never go in the repository: `.env` files stay on the servers; only `.env.example` is committed.
- **Logs**: the API's logs and the phone app's log (exported by the user when something goes wrong). Requests, sign-ins and errors move to monthly files after 90 days (P156), and so do finished background jobs and scheduled task runs (P158): back those files up with the rest of the private storage.
- **Backups** of the database are the server's job, tested by restoring one.

> **Note**: Each product's guide writes down its own servers, addresses and steps in this chapter. The kit cannot know them.
