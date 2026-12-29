# P178: The languages a product offers

Amends P145 (the web app speaks the user's language). Owner, 2026-12-29.

## Why

P145 offers every language the platform has words for. A product whose own words exist only in English opened in Swahili for a user whose browser is set to Swahili, with the platform's words in Swahili and the product's in English. The product had no way to say it is an English product for now.

## The rule

A product may list the languages it offers. The first is its **main language**.

| Place | What follows the list |
| --- | --- |
| The language menu (web) and Language (phone) | only the listed languages, in the listed order; no menu when there is one |
| The language an app starts in | the user's choice, then the browser's or phone's, each only when it is listed; else the main language |
| The organization's language setting | only the listed languages |
| The server | accepts, answers, emails and exports in a listed language; for any other, in the main one |
| Words entered per language (a status's names) | one field for English, and one for each other listed language |

- **No list:** every language the platform has is offered and English is the main one, as before.
- **A language taken off:** a user who had chosen it sees the main language, with no error. Their choice is kept, so it counts again if the language comes back.
- **Its words stay.** Taking a language off the list deletes nothing.
- **English fills in** any message a language lacks, also when English is not listed.
- A name on the list that has no words is a mistake, and the product's checks say so.
- The web app, the phone app and the server each say it in the product's own folder; the three lists are the same.
