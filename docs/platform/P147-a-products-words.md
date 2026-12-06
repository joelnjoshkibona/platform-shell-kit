# P147 — A product's words

**Amends** P143 (its "a product's wording over the platform's" extension point) and P139 (the glossary's words are the
platform's defaults). **Owner**, 2026-12-06: a product for buses, schools or logistics calls a location a depot, a
campus or a hub, and its organization a company or a school; the developer names them once, and "Swahili translation
should be optional since that is the developer's job".

## Why

The shell says "Organization" and "Location" in about 125 messages across the web app, the phone app and the API's
emails and errors. Overriding each message one by one means rewriting them all for every product, in two languages.
Most of them only need the noun changed.

## The decision

1. **Terms.** The platform's key nouns are terms a product may rename: `organization` and `location`. Each term has
   three forms: one (`Location`), many (`Locations`) and with its article (`a location`). The platform declares only
   the terms it uses; a later decision may add one.
2. **Messages name a term instead of the word.** A platform message that means an organization or a location links the
   term, in the syntax of vue-i18n's linked messages, which the API reads the same way:
   `"Search @.lower:terms.locations"`, `"@:terms.location saved"`, `"Add @:terms.aLocation"`,
   `"@.capitalize:terms.aLocation is a place in your tree"`. A message that means something else ("Location is blocked
   for this site", the phone's position) keeps the plain word.
3. **One words file per part and language**, with the same shape everywhere, which a product writes and Bootbox never
   does: the web's and the phone's `src/product/words/{en,sw}.json`, the API's `lang/product/{en,sw}.json`.

   ```json
   {
     "terms": { "location": "Depot", "locations": "Depots", "aLocation": "a depot",
                "organization": "Company", "organizations": "Companies", "anOrganization": "a company" },
     "messages": { "locations.details.saved": "Depot saved" }
   }
   ```

   `terms` renames the nouns everywhere they are linked; `messages` replaces a whole message by its key, for a sentence
   whose grammar the new noun breaks (English "an", Swahili agreement: "Eneo limehifadhiwa" but "Depo imehifadhiwa").
   A product's message wins over the platform's; both are read at start, so nothing is copied. `new_product.py` asks
   for the terms once and writes them into every part the product has.
4. **Swahili is optional.** A product may leave out `sw.json`, or any key in it. Where it is missing, Swahili keeps the
   platform's own Swahili, term and message, never English. The rule that English and Swahili carry the same keys
   applies to the platform's messages, not to a product's words. A check lists what a product renamed in English and
   left in the platform's Swahili, as information, never as a failure.
5. **Checked.** In Bootbox, a convention test fails on an English platform message that says "location" or
   "organization" as a plain word, unless it is listed as meaning something else. In a product, a test fails on a
   `messages` key the platform does not have (a typing mistake), and on a term without all three forms.

## Not decided here

An organization's administrator renaming words in Settings (one product serving different kinds of business) is left
for when a product needs it; the terms above are where it would plug in.
