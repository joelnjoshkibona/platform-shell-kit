# P165 · Help on the phone, and everything you can do

Status: **decided** (kit 2.24.0). Amends P98; owner 2026-12-22 ("Phone versions, built in").

## Why

The user guide (P98) was written and pictured for the web app. The phone app is its own app: of 44 tasks, about 18 are
done on the phone, with other buttons (sheets, the bottom bar); the rest are not on the phone at all. And a phone may have
no server to ask (data kept on the phone), or no signal. Nothing either told a reader everything the app can do: each
article explains one task.

## Decision

- **An article may have a section `## On the phone`**: the same task done in the phone app, its own steps, and its own
  pictures (`::: shot` inside the section is taken from the phone app, 390×844, light and dark). The web shows the
  section as part of the article.
- **The phone app shows only articles that have it**: the article's first paragraph, then its phone section, then See
  also (only articles the phone has). An article without one is not listed on the phone, never shown with web steps.
- **Built into the app**: the phone's articles and their pictures are in the app's files when it is built, so Help opens
  with no signal and with no server, in the app's language (English when a language has no article).
- **Where**: Profile › **Help and guides**, and the foot of the menu. A list by module with a search, then the article
  page. The phone's header stays quiet: there is no "How do I…" button on its screens.
- **Everything you can do**: one article, first in Help, whose list is built from the articles themselves (a line
  `::: everything`): every article by module, each with its first sentence. On the phone it lists only what the phone
  can do. So it never falls behind: a new article is in it by being written.
- **Who writes it**: the help writer (P159) writes the phone section when a step adds or changes a phone screen.

## Tests (kit check)

`tools/prototype-shots/decisions.test.js` (P165), on the phone prototype: Help opens from Profile and from the menu, the
search finds an article, an article shows its phone steps and See also, and Everything you can do is first.
