# P162 · The phone app shows its open-source licenses

Status: **decided** (kit 2.20.0). Found by a product's phone prototype; owner 2026-12-22.

## Why

The app is built with open-source packages and fonts. Their licenses (MIT, ISC, BSD, OFL, Apache) allow it on one condition: the copyright and license text go with every copy. An app on a user's phone is a copy, and it showed none.

## Decision

- **Profile › This phone › Open-source licenses** is the last row of the section. It opens a page that lists the software in the app by name, with its version and license. A tap opens the full text under the row.
- **The build makes the list**, never by hand, from what is really in the app: the interface's packages and fonts that ended up in the built files, and the PHP packages the app carries. Development tools are not in the app, so they are not in the list.
- The product's own packages, marked proprietary, are left out.
- **A package with no license text stops a release build**, naming it. The developer adds the text once, in one file, and the build uses it.
- The list is inside the app and opens with no signal. It is loaded only when the page opens, so the app starts as fast as before.
- The license texts stay in English, as they were written; the row and the page's own words are translated.

## The web app

Its built files already end with the license comments of the packages in them, and the server's packages are not given to users. It gets no page.

## Tests

- The built list holds a package that is in the app (Vue) with its text, and not one that only builds it (Vite).
- A package without a text fails a release build by name.
