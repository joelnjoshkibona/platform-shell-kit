# P179: What a product sets once for its apps

Amends P173 (three views of one list). Owner, 2026-12-30.

## Why

A product built on the platform had to edit the platform's own files for three small things: the web address shown before an organization's address, a line under its name in the sidebar, and a list view that suits its records better than Fit. Every update then met those edits again. One of them, the address, was missed in two dialogs, which kept showing the platform's.

## The rule

A product may set any of these, once, in its own folder:

| Setting | Where it shows | Without it |
| --- | --- | --- |
| **Web address** (`claims.example.com`) | before an organization's address: create an organization, Settings and its confirmation, the organization switcher and picker | the address the app is opened at; on a phone, its server's |
| **Subtitle** ("Claims and policies") | one line under the product's name in the sidebar, on a wide screen and in the phone-width menu | no line |
| **List view** (`full`, `fit` or `cards`) | where every list starts on a screen of 640px and up, the platform's own lists included | Fit |

- **The user's own choice wins** for a list, then the list's own start (`useList({ view })`), then the product's, then Fit. A phone starts on Cards whatever the product sets.
- **The subtitle is short.** It stays on one line; a longer one is cut with its full text on hover. A collapsed sidebar shows neither the name nor the line. The header keeps its height, 56px.
- **The subtitle can be given per language**; one without the user's language falls back to English.
- **No web address is written in the words or in the code.** The words around it take it as a value.
- A view that does not exist is a mistake, and the product's checks say so.
- In the prototype the three are `domain`, `subtitle` and `listView` in `product.js`.
