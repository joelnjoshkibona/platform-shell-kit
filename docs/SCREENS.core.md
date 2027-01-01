# Core screens (platform)

Every screen in the prototype, where it lives in the real app, what gates it, and which phase builds it. Screenshots are in `screenshots/` (`{name}__{desktop|phone}-{light|dark}.png`); the full list with titles is `index.json`. Open `prototype/index.html` in a browser to click through everything (the bottom-left **Screens** pill jumps between screens; it is prototype-only).

> App paths are the agreed shape: the organization in the path (`/{org}`), tabs in `?tab=`, never nested routes for tabs (FRONTEND_RULES → Details pages). Filters, sort, page and tab live in the URL.

## Screen map

| Screen | App path | Prototype component | Permission | Phase (example build plan) |
| --- | --- | --- | --- | --- |
| Sign in | `/login` | AuthView (parts_shell.js) | `—` | 1 |
| Two-step verification | `/login/2fa` | AuthView | `—` | 1 |
| Two-step required (P167) | `/{org}/two-step` | AuthView | `—` | 1 |
| Set a new password (P168) | `/new-password?token=` | AuthView | `—` | 1 |
| Choose organization | `/orgs` | AuthView | `—` | 1 |
| Dashboard | `/{org}` | DashboardPage (parts_list.js) | `— (home)` | 1 |
| Users | `/{org}/users` | UsersPage | `Users.list` | 2 |
| User page | `/{org}/users/{uuid}` | UserPage | `Users.list (Send a reset link: Users.forceResetPassword, P168)` | 2 |
| Roles list | `/{org}/roles` | RolesPage (parts_shell.js) | `Roles.list` | 2 |
| Role details (Editor) | `/{org}/roles/{id}?tab=` | RolePage | `Roles.list (edit: Roles.manage)` | 2 |
| Locations list | `/{org}/locations` | LocationsPage (parts_loc.js) | `Locations.list` | 2 |
| Location details (Arusha) | `/{org}/locations/{uuid}?tab=` | LocationPage | `Locations.list (edit: Locations.manage, assign: Locations.assign)` | 2 |
| Approvals inbox | `/{org}/approvals` | ApprovalsPage (parts_appr.js) | `Requests.list` | 6 |
| Approval workflows | `/{org}/approval-workflows` | RequestTypesPage | `RequestTypes.list` | 6 |
| Delegations | `/{org}/delegations` | DelegationsPage | `Delegations.list` | 6 |
| Media library | `/{org}/media` | MediaPage (parts_comp.js) | `Media.list` | 2 |
| Settings | `/{org}/settings` | SettingsPage (parts_shell.js) | `Settings.manage` | 2 |
| Menu management | `/{org}/menus` | MenusPage (parts_shell.js) | `Menus.manage` | 2 |
| Design system (tokens, components, rules) | `/design (dev builds only)` | DesignPage (parts_shell.js) | `—` | 0 |

## Core screens (platform) and their states

### Sign in  ·  `/login`

Email, phone or username + password. Show/hide password, remember device, errors under fields.

- **Sign in** — [desktop-light](screenshots/login__desktop-light.png), [desktop-dark](screenshots/login__desktop-dark.png), [phone-light](screenshots/login__phone-light.png), [phone-dark](screenshots/login__phone-dark.png)

### Two-step verification  ·  `/login/2fa`

TOTP 6-digit code boxes; "Trust this device for 30 days"; recovery code link.

- **Two-step verification** — [desktop-light](screenshots/twofa__desktop-light.png), [desktop-dark](screenshots/twofa__desktop-dark.png), [phone-light](screenshots/twofa__phone-light.png), [phone-dark](screenshots/twofa__phone-dark.png)

### Two-step required  ·  `/{org}/two-step`

P167: an organization that requires two-step verification stops a user who signed in with a password and has no authenticator app, right after entering it and before anything else: the QR and the key with Copy, the 6-digit code and Turn on, then the recovery codes (Copy, Download, I have saved them), then on into the organization. Only Sign out and Open another organization lead away; the server refuses the organization's data with 403 `two_step_required` until it is done.

- **Two-step required: set up before going on (P167)** — [desktop-light](screenshots/tworeq__desktop-light.png), [desktop-dark](screenshots/tworeq__desktop-dark.png), [phone-light](screenshots/tworeq__phone-light.png), [phone-dark](screenshots/tworeq__phone-dark.png)
- **Two-step required: the recovery codes (P167)** — [desktop-light](screenshots/tworeq--codes__desktop-light.png), [phone-dark](screenshots/tworeq--codes__phone-dark.png)

### Set a new password  ·  `/new-password?token=`

P168: the page the link an administrator sent opens, public and outside the shell: the new password with its rules met as typed, the same again, Set the new password, then sign in. A used, expired or broken link says which and "Ask your administrator for a new link."

- **Set a new password (P168)** — [desktop-light](screenshots/newpw__desktop-light.png), [desktop-dark](screenshots/newpw__desktop-dark.png), [phone-light](screenshots/newpw__phone-light.png), [phone-dark](screenshots/newpw__phone-dark.png)
- **Set a new password: the link was already used (P168)** — [desktop-light](screenshots/newpw--used__desktop-light.png), [phone-dark](screenshots/newpw--used__phone-dark.png)
- **Set a new password: the link has expired (P168)** — [desktop-light](screenshots/newpw--expired__desktop-light.png), [phone-dark](screenshots/newpw--expired__phone-dark.png)
- **Set a new password: the link does not work (P168)** — [desktop-light](screenshots/newpw--invalid__desktop-light.png), [phone-dark](screenshots/newpw--invalid__phone-dark.png)

### Choose organization  ·  `/orgs`

Choose organization after sign-in; shows role per org; create organization.

- **Choose organization** — [desktop-light](screenshots/orgpick__desktop-light.png), [desktop-dark](screenshots/orgpick__desktop-dark.png), [phone-light](screenshots/orgpick__phone-light.png), [phone-dark](screenshots/orgpick__phone-dark.png)

### Dashboard  ·  `/{org}`

KPI strip, charts, recent activity. Top-bar search is GLOBAL here (D30).

- **Dashboard** — [desktop-light](screenshots/dashboard__desktop-light.png), [desktop-dark](screenshots/dashboard__desktop-dark.png), [phone-light](screenshots/dashboard__phone-light.png), [phone-dark](screenshots/dashboard__phone-dark.png)
- **Global search results** — [desktop-light](screenshots/dashboard--global-search__desktop-light.png), [phone-dark](screenshots/dashboard--global-search__phone-dark.png)

### Users  ·  `/{org}/users`

Users list, invite dialog (main role + locations), direct grants (amber tags), View as. A row opens the user's page; a user waiting for a new password has the status beside the name (P168).

- **Users** — [desktop-light](screenshots/users__desktop-light.png), [desktop-dark](screenshots/users__desktop-dark.png), [phone-light](screenshots/users__phone-light.png), [phone-dark](screenshots/users__phone-dark.png)
- **Users: a user waiting for a new password (P168)** — [desktop-light](screenshots/users--reset-waiting__desktop-light.png), [phone-dark](screenshots/users--reset-waiting__phone-dark.png)

### User page  ·  `/{org}/users/{uuid}`

Name, main role and status; Profile and Access; View as; More actions with Send a reset link (P168) right before Remove from the organization, each asking first, and Request to … while the Owner made it wait (P161).

- **User page** — [desktop-light](screenshots/user__desktop-light.png), [desktop-dark](screenshots/user__desktop-dark.png), [phone-light](screenshots/user__phone-light.png), [phone-dark](screenshots/user__phone-dark.png)
- **More actions: Send a reset link before Remove (P168)** — [desktop-light](screenshots/user--more__desktop-light.png), [desktop-dark](screenshots/user--more__desktop-dark.png)
- **Send a reset link: the confirm (P168)** — [desktop-light](screenshots/user--reset-confirm__desktop-light.png), [desktop-dark](screenshots/user--reset-confirm__desktop-dark.png), [phone-light](screenshots/user--reset-confirm__phone-light.png), [phone-dark](screenshots/user--reset-confirm__phone-dark.png)
- **Waiting for a new password, Send the link again (P168)** — [desktop-light](screenshots/user--reset-sent__desktop-light.png), [desktop-dark](screenshots/user--reset-sent__desktop-dark.png), [phone-dark](screenshots/user--reset-sent__phone-dark.png)
- **The Owner, as an Admin: disabled with why (P168)** — [desktop-light](screenshots/user--reset-owner__desktop-light.png), [desktop-dark](screenshots/user--reset-owner__desktop-dark.png)
- **No email: disabled with why (P168)** — [desktop-light](screenshots/user--reset-noemail__desktop-light.png)
- **Request to send a reset link, approval on (P168, P161)** — [desktop-light](screenshots/user--reset-ask__desktop-light.png), [phone-dark](screenshots/user--reset-ask__phone-dark.png)

### Roles list  ·  `/{org}/roles`

List page (D39): KPIs, All/Main/Custom tabs, toolbar, coverage bar, holders.

- **Roles list** — [desktop-light](screenshots/roles__desktop-light.png), [desktop-dark](screenshots/roles__desktop-dark.png), [phone-light](screenshots/roles__phone-light.png), [phone-dark](screenshots/roles__phone-dark.png)
- **Role details overview** — [desktop-light](screenshots/roles--zone-manager-overview__desktop-light.png), [phone-dark](screenshots/roles--zone-manager-overview__phone-dark.png)

### Role details (Editor)  ·  `/{org}/roles/{id}?tab=`

Overview / Permissions / Menus / Users / History; staged edits + save bar + leave guard (D42); Preview this role (D37).

- **Role details (Editor)** — [desktop-light](screenshots/role__desktop-light.png), [desktop-dark](screenshots/role__desktop-dark.png), [phone-light](screenshots/role__phone-light.png), [phone-dark](screenshots/role__phone-dark.png)
- **Role details overview** — [desktop-light](screenshots/roles--zone-manager-overview__desktop-light.png), [phone-dark](screenshots/roles--zone-manager-overview__phone-dark.png)
- **Staged permission edits + save bar (D42)** — [desktop-light](screenshots/role--save-bar__desktop-light.png), [phone-dark](screenshots/role--save-bar__phone-dark.png)
- **Leave without saving dialog** — [desktop-light](screenshots/role--leave-guard__desktop-light.png), [phone-dark](screenshots/role--leave-guard__phone-dark.png)

### Locations list  ·  `/{org}/locations`

Tree table with expand/collapse, filters incl. API-select location filter with "and below" (D38).

- **Locations list** — [desktop-light](screenshots/locations__desktop-light.png), [desktop-dark](screenshots/locations__desktop-dark.png), [phone-light](screenshots/locations__phone-light.png), [phone-dark](screenshots/locations__phone-dark.png)

### Location details (Arusha)  ·  `/{org}/locations/{uuid}?tab=`

Overview / Details / Users / Forms / History; drafts on edit (D33); delete check + YES gate. The Users tab is a scoped list card (P39): own search, All / Here / From above, filters, sort, Export, Copy link, Assign user; its view is in the link (`?tab=users&q=…&f[from][op]=in…`).

- **Location details (Arusha)** — [desktop-light](screenshots/location__desktop-light.png), [desktop-dark](screenshots/location__desktop-dark.png), [phone-light](screenshots/location__phone-light.png), [phone-dark](screenshots/location__phone-dark.png)
- **Location users tab** — [desktop-light](screenshots/location--users__desktop-light.png), [phone-dark](screenshots/location--users__phone-dark.png)
- **Location users tab, scoped list card (P39)** — [desktop-light](screenshots/location--users-scoped__desktop-light.png), [phone-dark](screenshots/location--users-scoped__phone-dark.png)
- **Location details tab** — [desktop-light](screenshots/location--details__desktop-light.png), [phone-dark](screenshots/location--details__phone-dark.png)

### Approvals inbox  ·  `/{org}/approvals`

Inbox: Waiting for me / My requests / All (or My locations).

- **Approvals inbox** — [desktop-light](screenshots/approvals__desktop-light.png), [desktop-dark](screenshots/approvals__desktop-dark.png), [phone-light](screenshots/approvals__phone-light.png), [phone-dark](screenshots/approvals__phone-dark.png)
- **Request details (two-step publish)** — [desktop-light](screenshots/request--details__desktop-light.png), [desktop-dark](screenshots/request--details__desktop-dark.png), [phone-light](screenshots/request--details__phone-light.png), [phone-dark](screenshots/request--details__phone-dark.png)
- **Request notifications tab (D43)** — [desktop-light](screenshots/request--notifications__desktop-light.png), [phone-dark](screenshots/request--notifications__phone-dark.png)
- **Short step, Owner completes (D40)** — [desktop-light](screenshots/request--short-step__desktop-light.png), [phone-dark](screenshots/request--short-step__phone-dark.png)

### Approval workflows  ·  `/{org}/approval-workflows`

Every action by module with a switch (P161) + editor sheet: steps, approvers, capacity rule (D40), notifications (D43).

- **Approval workflows** — [desktop-light](screenshots/request-types__desktop-light.png), [desktop-dark](screenshots/request-types__desktop-dark.png), [phone-light](screenshots/request-types__phone-light.png), [phone-dark](screenshots/request-types__phone-dark.png)
- **Workflow editor with notifications + capacity error (D40, D43)** — [desktop-light](screenshots/request-types--editor__desktop-light.png), [phone-dark](screenshots/request-types--editor__phone-dark.png)

### Delegations  ·  `/{org}/delegations`

Delegate approvals for a date range, optionally per workflow.

- **Delegations** — [desktop-light](screenshots/delegations__desktop-light.png), [desktop-dark](screenshots/delegations__desktop-dark.png), [phone-light](screenshots/delegations__phone-light.png), [phone-dark](screenshots/delegations__phone-dark.png)

### Media library  ·  `/{org}/media`

Media library; the same library opens from the FilePicker.

- **Media library** — [desktop-light](screenshots/media__desktop-light.png), [desktop-dark](screenshots/media__desktop-dark.png), [phone-light](screenshots/media__phone-light.png), [phone-dark](screenshots/media__phone-dark.png)

### Settings  ·  `/{org}/settings`

One page of tabs (P42), `?tab=` in the link: General (identity, branding, brand color: preset or any color, derived and contrast-checked, light and dark preview; P41, P46) · product tabs (the example's: Results, chart view defaults) · Statuses (workflow labels, Swahili, tone and order; P47) · Notifications (quiet hours, D44) · Security (Require two-step verification, off for a new organization, with how many users still need to, P167; timeout).

- **Settings** — [desktop-light](screenshots/settings__desktop-light.png), [desktop-dark](screenshots/settings__desktop-dark.png), [phone-light](screenshots/settings__phone-light.png), [phone-dark](screenshots/settings__phone-dark.png)
- **Brand color: custom, adjusted for readability (P46)** — [desktop-light](screenshots/settings--custom-accent__desktop-light.png), [desktop-dark](screenshots/settings--custom-accent__desktop-dark.png), [phone-light](screenshots/settings--custom-accent__phone-light.png)
- **Security: Require two-step verification, and how many users still need to (P167)** — [desktop-light](screenshots/settings--security__desktop-light.png), [phone-dark](screenshots/settings--security__phone-dark.png)

### Menu management  ·  `/{org}/menus`

Information-only parent/child tree, drag to reorder, gear opens settings popup (display mode, animation).

- **Menu management** — [desktop-light](screenshots/menus__desktop-light.png), [desktop-dark](screenshots/menus__desktop-dark.png), [phone-light](screenshots/menus__phone-light.png), [phone-dark](screenshots/menus__phone-dark.png)

### Design system (tokens, components, rules)  ·  `/design (dev builds only)`

Tokens, type, components inventory, layout rules. Build it in web/ as the living style guide and parity check.

- **Design system (tokens, components, rules)** — [desktop-light](screenshots/design__desktop-light.png), [desktop-dark](screenshots/design__desktop-dark.png), [phone-light](screenshots/design__phone-light.png), [phone-dark](screenshots/design__phone-dark.png)

### Shared overlays

- **Personal notification settings (D43)** — [desktop-light](screenshots/user-menu--notification-settings__desktop-light.png), [phone-dark](screenshots/user-menu--notification-settings__phone-dark.png)

## System screens (P97)

Designed from SYSTEM_SHELL's backend (`app/Project/Logs`, `Queue`, `ScheduledTasks`; `Modules/Core/Trash`, `Notifications`). Each is a list page (P24, P40) with a details sheet.

| Screen | Route | What it shows | Permissions | Screenshots |
| --- | --- | --- | --- | --- |
| Logs | `/logs?tab=activity\|signins\|errors\|requests` | Activity (who did what, RecordLinks to the records), sign-ins (failed ones flagged), errors grouped with counts and the call stack in a sheet, slow or failed requests; Export (P95) | `Logs.list` | `logs__*` |
| Queue | `/queue` | KPIs; jobs by status (failed first) with progress, tries, who started them; a job sheet with the error; Retry failed, Retry, Cancel, Delete | `Queue.list`, `Queue.retry` | `queue__*` |
| Scheduled tasks | `/scheduled-tasks` | Every cron task in words with its command, how often, last run (worked or failed, when, how long), next run; Run now; a sheet with recent runs and pause or resume | `ScheduledTasks.list`, `ScheduledTasks.manage` | `scheduled-tasks__*` |
| Trash | `/trash` | Deleted records by module, who deleted them, days left (warning under a week), what went with them; Restore; Delete for good and Empty trash behind the YES gate | `Trash.list`, `Trash.restore`, `Trash.purge` | `trash__*` |
| Notifications | `/notifications?tab=inbox\|settings\|rules\|announcements` | Inbox; my channels per kind and quiet hours; admin rules (who is told about what by which channel); announcements (Broadcasts folded in) with Send an announcement (who by role, channels, now or scheduled) | `Notifications.list`, `Notifications.manage`, `Notifications.announce` | `notifications__*` |
| Permissions | `/permissions` | Every permission in words with its name and module, how many roles and users have it; a sheet with the roles (RecordLinks) and users | `Permissions.list` | `permissions__*` |

## Background work (P95)

| Screen | Route | What it shows | Screenshots |
| --- | --- | --- | --- |
| My exports and reports | `/my-jobs` (avatar menu) | The user's runs by status (Running, Ready, Failed), with the progress, the rows and the days kept; Download on a ready row | `my-jobs__*` |
| Job page | `/jobs/JOB-0041` | What was asked; progress; the result with Download and the first rows; errors in plain words; expired; Run again, Cancel | `job__*` |

## Record dialogs (P101)

| Screen | Route | What it shows | Screenshots |
| --- | --- | --- | --- |
| Another record's tab | a dialog over any page, `?open=locations/ARU-01/users` | Header: module, record name, its tabs, ⤢ Full screen; the tab's content (scrolls); footer: Close · Open full page. Stacks, with a trail (desktop) or a back arrow (phone) | `rec-dialog*` (kit check) |

## Help and guides (P98)

| Screen | Route | What it shows | Screenshots |
| --- | --- | --- | --- |
| Help and guides | `/help` | Search; the articles by module, each with its first sentence | `help__*` |
| An article | `/help/{id}` | Breadcrumb; module; title; who can do this; the steps with marked pictures (①②③ and a legend; the phone picture on a phone); See also | `help-article__*` |
| How do I… | a sheet from the top bar, on every screen | The articles for this screen, and All help and guides | — |

## Reports (P96)

| Screen | Route | What it shows | Screenshots |
| --- | --- | --- | --- |
| Reports | `/reports` | The reports the user can open, with their module, saved views and rows | `reports__*` |
| Report | `/reports/{id}` | A list page: the saved view picker, Save when the view has changed, and Chart and table, which opens one panel (P185) with the chart builder (Highcharts), the table's grouping, totals and columns, and the saved views; the chart at full width with a line that says what it shows; the list card with Filters (simple and advanced), Sort, Refresh, Export (Excel, CSV, PDF as a job; the chart as PNG, SVG, PDF or data); quick tabs; search; chips; the grouping chip and the aggregate strip; the table with a fixed header, pinned columns and totals row, paged | | `report__*` |

## Not in the menu

The menu links only designed pages (P160). Countries is reference data that pickers read; phone releases are published with a command and read by the app's update check. Neither has a page.

## Prototype-only (do not build)

- The bottom-left **Screens** pill and its Desktop/Phone frame toggle.
- The **Prototype states** sheet on the respondent screen (scenario jumps, simulate violations, timer jumps).
- Demo data (Kilima Retail, Kilima Wholesale, Pwani Agro). Reuse it as seeders for local development and visual tests so screenshots match.
