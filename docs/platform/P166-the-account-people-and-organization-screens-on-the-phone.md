# P166 · The account, people and organization screens on the phone

Status: **decided** (kit 2.25.0). Amends P97, P161 and P163; owner 2026-12-22 ("build the phone screens for those 11 tasks").

## Why

A user could do eleven everyday tasks in the web app and not in the phone app: change their details and password, set
up two-step verification, look after their trusted devices, open a user and remove them, ask a colleague to approve for
them, follow their own request, and, for Owners and Admins, change the notification rules, the statuses and the
locations. The phone sent them to a computer. Most users of a product's organizations work on a phone, so the phone
does these tasks itself, with its own screens and the web's words and rules.

## Decision

The phone app has its own screens for these tasks, built from its own pieces (P163): pages pushed with Back, bottom
sheets with the button in a footer that stays, the dark record card at the top of a record's page, rows with a chevron,
tabs, the round + button on a list, a dialog before a step that cannot be put back, and a toast after it. Nothing is a
web page shown on the phone.

### Your account (Profile)

- **Account**: **Your details**, **Password**, **Delegations** and **My requests**.
- **Your details** (a sheet): name, username, email and phone. A new email or phone gets a **6-digit code sent to it**,
  and nothing changes until it is typed; a new username, email or phone asks for the password first; the old email or
  phone is told. A new name saves at once.
- **Password** (a sheet): the current one, the new one, the new one again, with the rules under it. Once changed, the
  user's other phones and browsers are signed out, and a toast says so.
- **Security**: Lock the app (P65), **Two-step verification** and **Trusted devices**, each a page.

### Two-step verification

- The page says it is **on** and **how**: **Code by email** (every user has it) or **Authenticator app**.
- **Use an authenticator app** sets it up **on the same phone**: the setup key with **Copy**, and **Open in authenticator
  app**, an `otpauth://` link that opens the phone's authenticator app with the account filled in. A QR code is for
  another device only, so it shows only when asked for ("Another device? Show a QR code"): a phone cannot scan its own
  screen.
- Then the **6-digit code** the app shows, and **Turn on**. Then the **recovery codes**, shown once, with **Copy** and
  **Share** and "I have saved them".
- While the app is used: **New recovery codes** and **Stop using the app**, each asking for the password first. Sign-in
  goes back to a code by email.
- When the organization **requires two-step verification** (Settings), Stop using the app is not offered, and the page
  says why and who can change it.

### Trusted devices

The phones and browsers that skip the code for 30 days: each with its name, what it is, where and when it was last used
and its address; **This phone** is marked. **Forget** one; **Forget all others** keeps this phone. Each asks first.

### A user's page (Users)

A row of Users opens the user's page: the record card (name, email, main role, how they pass two-step, last active, and
**Active** or **Invited**), Call and Email when there is a phone number, **Main role** (a sheet; the Owner's is not
changed here), sign-in facts, **their locations** (each opens the location), **Recent activity**, **Resend invitation**
for an invited user, and **Remove from the organization** at the foot. Its dialog says what happens: they can no longer
sign in, their locations and roles here go, and what they did stays in the history under their name. The Owner cannot be
removed, nor can users remove themselves, and the foot says so.

### Approvals on the phone (P161, P135)

- **The same "Request to …"**: while the Owner made an action wait, its button says **Request to remove**, **Request to
  save**, **Request to create** or **Request to delete**; its dialog or sheet says it waits for approval and who
  decides; once sent, a toast says "Request sent: <approver> decides", and the record shows that a change waits for
  approval. The Owner's own actions run at once.
- **Waiting for you** has two tabs: **For you** (what waits for you, and a delegation asked of you as a card with
  **Decline** and **Accept**) and **My requests**. Its header opens Delegations.
- **A request's page**: the record card (what, status, when, who asked), the **approval steps** (approved with when,
  waiting now, not yet), **What changes**, the note, what happens when approved, and for the one who asked, **Send a
  reminder now** and **Cancel request**.
- **Delegations** (Profile, and the Waiting page's header): yours, each with its state (**Asked**, **Accepted**,
  **Declined**, **Ended**) and **End**; those asked of you, with Decline and Accept; **Ask a colleague** opens a sheet:
  who, from, until and a note. The colleague answers in their own Waiting for you.

### The organization (Settings, for Owners and Admins)

- Settings has an **Organization** group: **Notification rules**, **Statuses** and **Locations**; Locations is in the
  menu too.
- **Notification rules**: each rule, what happens, who is told and by which channels, with its switch. Tapping one opens
  a sheet that shows who gets it and its channels, with the same switch: as on the web (P97), an organization switches a
  rule on or off and does not change who gets it or its channels, and each user picks their own channels. Sign-in and
  account messages are always on (P160). Switching a rule is for this organization only.
- **Statuses**: each workflow's, grouped by what they describe, each as its colored pill and its code. Tapping one opens
  a sheet to rename it, give its Kiswahili name and choose its color; the code is fixed (P47). Reset to defaults asks
  first. The pills everywhere in the app read these names and colors.
- **Locations**: the list (the organization first), the **+ button** for New location, and a location's page with the
  record card, details, users here, the locations inside it, **Edit** (the location form in a sheet: name, code, type,
  inside, status, phone, address, checked before it is saved or asked for) and **Delete** (refused while users or
  locations are in it, naming them).

## The words

Your details, Password, Two-step verification, Code by email, Authenticator app, Use an authenticator app, Copy, Open in
authenticator app, Turn on, Your recovery codes, I have saved them, New recovery codes, Stop using the app, Trusted
devices, This phone, Forget, Forget all others, Remove from the organization, Resend invitation, Main role, Delegations,
Ask a colleague, Asked, Accepted, Declined, Ended, End, For you, My requests, Approval steps, Send a reminder now, Cancel
request, Request to remove, Request to save, Request to create, Request to delete, Notification rules, Statuses, Reset to
defaults, Locations, New location. "User", never person or member; "organization"; "location".

## Not on the phone, and why

- **Approval workflows** (switching an action's approval on, its steps and approvers): the Owner sets an organization up
  once, at a computer; the phone shows what the workflows decide.
- **Roles and permissions** (a role's permissions, a user's overrides at a location): a long grid of permissions that
  needs a wide screen to read; the phone changes the main role only.
- **Inviting many users, importing and batch actions on Users**: a file and a list of rows are a computer's work (P152,
  P99). Inviting one user stays on the phone.
- **Reordering statuses**: the order is set once; a phone's drag among long lists is easy to get wrong.
- **A location's map, photo and notes**, and its child tabs beyond users: read on the web; the phone keeps the fields a
  user changes on the spot.
- **Announcements** and the **system screens** (Logs, Queue, Scheduled tasks, Trash, Permissions): looked after at a
  computer (P97).

## In the prototype

`prototype-phone`: Profile (`70_profile.js`) has the Account and Security rows; `71_account.js` draws Your details,
Password, Two-step verification and Trusted devices; `75_people.js` a user's page, Waiting for you with My requests, a
request's page and Delegations; `78b_org.js` Notification rules, Statuses and Locations. The picker signs in as Omari,
an Admin, whose actions wait while the Owner made them wait, and its group "Account, people, organization (P166)" opens
each state, with the two approvals to switch on.

## Tests (kit check)

`tools/prototype-shots/decisions.test.js` (P166), on the phone prototype, each page opened from its row: two-step has
Copy and Open in authenticator app (an `otpauth://` link) and no QR until asked, and no Stop while it is required; Trusted
devices marks This phone and has Forget all others; a new email asks for a code; a user's page has Remove from the
organization, which says Request to remove while it waits, asks in a dialog that says so and sends a request; Delegations
has Ask a colleague and Waiting for you a delegation asked of you with Accept; a request has its steps, Send a reminder
now and Cancel request; notification rules have their switches and a sheet with the channels; a status is renamed; a
location's form says Request to save while it waits, sends a request and changes nothing; the Owner's own Delete runs at
once; no page errors.
