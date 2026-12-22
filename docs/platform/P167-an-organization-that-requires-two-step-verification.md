# P167 · An organization that requires two-step verification

Status: **decided** (kit 2.26.0). Amends P2 (sign-in), P42 (Settings › Security), P103 (the organization's own
settings) and P146 (Sign in with Google); owner 2026-12-22 ("yes, build the two-step requirement at sign-in"; answers
"Start off" and "Set it up now").

## Why

P2 said an organization can require two-step verification, and Settings › Security has had the switch since P42, but
nothing said what happens to a user who does not have it yet. Every user has two-step in its weakest form, a code by
email; an organization that holds money or personal records wants each user's own authenticator app, which works
without email and cannot be read by someone who has the mailbox. A switch that nobody enforces is worse than none: the
Owner believes the organization is protected, and it is not. And a check made only by the web app is skipped by any
other client, the phone app included.

## Decision

### The switch

- **A new organization starts with Require two-step verification off.** Its Owner switches it on in **Settings ›
  Security** when the organization is ready: when its users have been told, and have had time to install an app.
- Under the switch: **"Users without it are asked to set it up before they can continue."** and, while some still lack
  it, **"N users still need to."** (users who have joined; an invited user is counted once they join).
- **Switching it on signs nobody out.** Each user meets the step the next time they open the organization: their next
  page load on the web, or their next request from the phone.
- Switching it off is immediate too, and nothing else changes: the users who set up an app keep it.

### Who is stopped

- **A user who signed in with a password and has no authenticator app.** The emailed code is still how they signed in;
  it does not satisfy the requirement.
- **Signing in with Google counts as two-step (P146)** and is never stopped, with or without an app.
- **API keys and View as are never stopped**: an API key is not a user signing in, and View as only shows what another
  user would see, without changing anything.
- **In an organization that does not require it, nothing changes**: the emailed code still works, and the step never
  shows.
- The requirement is the organization's: a user who belongs to two organizations, one requiring it and one not, works in
  the second without an app and meets the step only when they open the first.

### The step

Right after the user enters the organization (from the organization picker, a link, or the last one they used), and
before anything else of it, the app shows **one full page (web) or full screen (phone)**, outside the shell: no menu, no
top bar's search, no bottom bar.

1. **Set up two-step verification**: the organization's name and why ("Kilima Retail asks every user to use an
   authenticator app."). On the **web**, a QR code to scan with the app on a phone, and under it the setup key with
   **Copy** for typing it in. On the **phone**, as P166 draws the phone's setup: the key with **Copy** and **Open in
   authenticator app** (an `otpauth://` link), and a QR only when asked for ("Another device? Show a QR code").
2. **The 6-digit code** the app shows, and **Turn on**. A wrong code says so and empties the boxes.
3. **Your recovery codes**, shown once, with **Copy** and **Download** (web) or **Copy** and **Share** (phone), and
   **I have saved them**, which goes on into the organization.

From the step the user can only **Sign out** or, when they belong to other organizations, **Open another organization**
(the organization picker). Nothing else of the organization is reachable until the step is done.

### The server

- **The server enforces it, not only the screens.** While the step is owed (the organization requires it, the user
  signed in with a password and has no confirmed authenticator app), every request for the organization's data is
  refused with **403** and the code **`two_step_required`**.
- **Allowed while it is owed**: signing in and out, the user's profile and its two-step setup routes (start, confirm, the
  recovery codes), and the organization picker's routes (the list of the user's organizations, choosing one).
- A client that gets `two_step_required` shows the step: the web app and the phone app open it at once, whatever
  screen asked. So a phone app, an old version, or any other client cannot skip it.

### Stopping the app

While the organization requires it, **Stop using the app is not offered**, on the web as on the phone (P166 for the
phone): the page says the organization requires it and that an Owner can change this in Settings. New recovery codes
stay offered.

## The words

Require two-step verification, Users without it are asked to set it up before they can continue, N users still need
to, Set up two-step verification, Copy, Open in authenticator app, Another device? Show a QR code, Turn on, Your
recovery codes, Download, Share, I have saved them, Sign out, Open another organization. "User", never person, people or
member; "organization"; "two-step verification" in full where it is named, "two-step" after.

## In the prototype

- `prototype` (web): **Screens › Admin › Two-step required (P167)** opens the step (`tworeq` in `AuthView`,
  `parts_shell.js`, with the sign-in pages): the QR and the key with Copy, the code boxes and Turn on, then the recovery
  codes with Copy, Download and I have saved them, which opens Kilima Retail's dashboard; Sign out and Open another
  organization at the foot. Choosing an organization that requires it, while the prototype's user has no app, also
  opens it (the prototype's switch under the organization picker; signing in with Google is never stopped).
  **Settings › Security** says
  "Users without it are asked to set it up before they can continue. 2 users still need to." A new organization starts
  with the switch off.
- `prototype-phone`: the picker's group **"Two-step required (P167)"**: the key, the code and the recovery codes, each a
  full screen with the colored top of the sign-in screens and no bottom bar or menu (`TwoStepRequired` in
  `78d_two_step_required.js`, built from the sign-in screens' `AuthShell` and P166's pieces), with Sign out and Open
  another organization (a sheet of the user's organizations) at the foot. **Settings › Security** has the same two lines
  under the switch.

## Tests (kit check)

`tools/prototype-shots/decisions.test.js` (P167): on the web, the step opened from the Screens list has the QR, the key
with Copy, the code boxes and Turn on, and no sidebar or top bar; a code moves it to the recovery codes, and I have
saved them opens the dashboard; Sign out and Open another organization are its only ways out; choosing an organization
that requires it, without an app, opens the step, and one that does not opens the dashboard; Settings › Security says
"users still need to"; a new organization starts with the switch off. On the phone, the step opened from the picker has
Copy and Open in authenticator app (an `otpauth://` link), no bottom bar and no menu button, Sign out and Open another
organization, then the code and the recovery codes, and Settings says "users still need to". No page errors.
