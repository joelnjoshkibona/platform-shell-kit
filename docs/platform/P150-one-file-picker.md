# P150 — One file picker

**Amends** the file picker's spec, P131 (media columns) and FRONTEND_RULES' "no native pickers". **Owner**, 2026-12-07, from a product
built on the kit whose broadcast form takes an optional CSV of recipients: the file picker had no way to say "only
.csv", so it said "Any file type" and took any file.

## Why

A form takes a file in one of two ways: it uploads it to the Media library and keeps a link (a logo, an attachment), or
it reads the file itself or sends it with its own request (an import, a list of recipients, a photo a product's own
API takes as multipart). The file picker did the first. For the second, Bootbox kept a second component (`FileDrop`:
a drop zone and a Choose button, one file, no paste, no preview, no check on what is dropped) that no screen used, and
a product that needed it wrote its own source for the file picker instead.

The file picker's `accept` (any, image, pdf) and `kinds` (pdf, image, doc, sheet) cannot name a CSV, a TXT or any other
data file.

## The decision

1. **One component chooses a file: the file picker.** It drops, browses, pastes, takes a photo on a phone and shows a
   preview, wherever the file goes. Bootbox's `FileDrop` is removed.
2. **A local mode.** `local` keeps the chosen file in the page instead of uploading it: `v-model` is the `File` (or
   files), there is no Media library, and the form reads it or sends it with its own request. Everything else (limits,
   refusals, preview, the camera) is the same as an upload.
3. **`extensions`** names the file endings it takes (`['csv']`, a leading dot ignored). When set: the hidden input
   accepts only those, the limits line lists them (".csv"), a dropped or pasted file with another ending is refused
   with the existing "Not an allowed file. Allowed: .csv." message, and the camera button is hidden. It works in both
   modes.

## What changes in the kit

The file picker's spec and API, its prototype, and Bootbox's `FilePicker` (the local source built in, `extensions`);
`FileDrop` is deleted from Bootbox.
