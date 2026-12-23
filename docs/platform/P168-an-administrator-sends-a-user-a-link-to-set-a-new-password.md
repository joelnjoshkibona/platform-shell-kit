# P168 · An administrator sends a user a link to set a new password

Status: **decided** (kit 2.29.0). Amends P97 (the users screens), P161 (approvals on any action) and P166 (a user's page
on the phone); owner 2026-12-23 ("Yes do so.", to "there's no button anywhere for an administrator to send someone a
reset link; should I add 'Send a reset link' to a user's page?").

## Why

A user who forgot their password resets it with a code (Forgot password). But an administrator sometimes has to act for
them: the password may be known to someone else, the user may have left a phone signed in somewhere, or a sign-in email
may say "It wasn't me". Bootbox's server can already do it (`Users.forceResetPassword`): it stops the old password, ends
every session and emails a link to set a new one. Nothing on any screen sent it, so an administrator could not use it,
and the link's own page was drawn nowhere.

## Decision

### Where

- **The web**: a user's page (a row of Users opens it) has the action **Send a reset link** in its More actions, right
  before **Remove from the organization**. It is not red: nothing is lost, the user only sets a new password. It asks first.
- **The phone**: a user's page (P166) has a **Send a reset link** button in its foot, above Remove from the organization.
- **Who**: whoever holds `Users.forceResetPassword`, the Owner and Admins by default. Everyone else does not see it.

### When it is not offered

- **On yourself**: not shown. You change your own password in your account (Password).
- **On a user whose main role is above yours** (an Admin on the Owner): shown disabled, with why ("Amina's main role,
  Owner, is above yours."). This is the rule Remove from the organization follows: nobody acts on a user above them.
- **On a user who has not joined yet**: shown disabled ("… has not joined yet. Resend the invitation instead.").
- **On a user with no email**: shown disabled ("… has no email to send the link to.").

A disabled action says why under its name: in the web's menu a muted line under the item (DropdownMenu `hint`), on the
phone a line under the button.

### The confirm

A dialog: **"Send Rehema a link to set a new password?"**, and what happens:

- Rehema is signed out on every device, and can't sign in until a new password is set from the email.
- The email goes to the user's address, named. The link works once, for 7 days.
- When a link was sent before: the link sent then stops working.
- When the user also signs in with Google: that stops too until the new password is set (said only when the user has
  Google linked; the prototypes do not know who has).

Buttons: **Cancel** and **Send the link**.

### What sending does (the server, as Bootbox has it)

- The user **waits for a new password**: their status is Pending, the old password stops working, and **every session
  ends**, on every phone and browser.
- An email carries a link to **`/new-password?token=…`**, valid **7 days**, that **works once**. A **newer link cancels
  the older one**.
- **The same happens when a user answers "It wasn't me"** in a sign-in email: they wait for a new password and get the
  link themselves.
- **Users who sign in with Google** get the link too. While they wait they cannot sign in at all, with Google or a
  password: the account waits, not the password.

### After

- A toast: **"Link sent"**, "Rehema can set a new password from the email."
- The user's page shows the status **Waiting for a new password**, with when the link was sent and until when it works.
- The action becomes **Send the link again** (it sends a new link and cancels the old one).
- **Users** shows the same status beside the user's name (web: a badge by the name; phone: the row's second line).
- Once the new password is set, the user is Active again and the status goes.

### Approval (P161)

Sending a reset link is an action like the others, so the Owner can make it wait for approval (Approval workflows,
"Send a user a link to set a new password"). Then the action says **Request to send a reset link**, its dialog says it
waits for approval and that nothing changes until then (the user signs in as now), and it sends a request. When the
request is approved, the link is sent then; a user who left meanwhile, or has no email now, is said so on the request. The
Owner's own actions run at once.

### The link's page: Set a new password

Public, outside the shell, like Forgot password:

- **Set a new password**, for the account's email: **New password** with the password rules met as they are typed,
  **New password again**, and **Set the new password**. Then the sign-in page, with a toast "Password set".
- A link that was **already used**, has **expired**, or **does not work** (incomplete, or replaced by a newer one) says
  which, and **"Ask your administrator for a new link."**, with **Go to sign in**.

## The words

Send a reset link, Send the link, Send the link again, Request to send a reset link, Link sent, Waiting for a new password,
Set a new password, New password, New password again, Set the new password, Ask your administrator for a new link.
"User", never person or member; "organization"; "reset link" on the button, "a link to set a new password" where it is
explained.

## In the prototype

- `prototype` (web): a row of **Users** opens the user's page (`UserPage`, `parts_shell.js`, `#/users/<username>`):
  the name with the main role and the status, Profile and Access, View as, and More actions with Send a reset link and
  Remove from the organization (each with its dialog, and Request to … while it waits). The link's page is `newpw` in
  `AuthView`, with the sign-in pages. **Screens › Send a reset link (P168)** opens each state: the confirm, Waiting for
  a new password, Users with the status, the Owner as an Admin (Kilima Wholesale, where Amina is an Admin), a user with no
  email (Zawadi Kileo, Kilima Wholesale), Request to send with approval on, and Set a new password ready, used, expired
  and not working. The approval action is `Users.forceResetPassword` in `parts_appr.js`.
- `prototype-phone`: the user's page (`75_users.js`) has the button above Remove, its dialog, the toast and the status;
  Users (`78_system.js`) shows it on the row. The picker's group **"Send a reset link (P168)"** opens each state, and
  "Sending a reset link" is among what the Owner made wait.

## Tests (kit check)

`tools/prototype-shots/decisions.test.js` (P168), on the web: a row of Users opens the user's page; on yourself neither
Send a reset link nor Remove is offered; on Rehema, Send a reset link sits right before Remove from the organization and
is not red; its dialog names what happens (signed out on every device, can't sign in, works once for 7 days, the email)
with Cancel and Send the link; sending shows the toast, the status Waiting for a new password and Send the link again,
and Users shows the status; it is disabled with its reason for the Owner when you are an Admin, for a user with no email
and for one who has not joined; with approval on it says Request to send a reset link and sends a request without
sending the link; Set a new password lives outside the shell, checks the rules and leads to sign in; a used, expired or
broken link says so and to ask the administrator. On the phone: not on yourself, disabled with why on the Owner for an
Admin, the dialog says what happens and sends, and the status and Send the link again show. No page errors.
