# P103 · An organization is the root of its location tree

Status: **decided** (kit 1.22.0). Amends P13 (where the main role is stored) and the core ERD, which drew `organizations` and `organization_users` tables that no product built. The owner, 2026-11-07, while building Bootbox: "User locations cannot work? Locations too is not enough?", then chose to keep locations.

## Decision

- **An organization is a root location**: a `locations` row with `parent_id` NULL. It carries the organization's `slug` (the `/{org}` path segment, unique) and its name. Branches, shops, offices and other places are ordinary locations under it.
- **`organization_id` on every organization's row is the root location's id**, the root included. One global scope (`OrganizationScope`) keeps organizations apart. The request's organization comes from the `X-Organization` header or the `{org}` route segment. Every request checks that the user belongs to that organization.
- **`user_locations` says who belongs to an organization.** A user belongs to an organization when they have a row anywhere in its tree. Their **one main role** (Owner, Admin, Editor, Viewer; `role_type = system`) is `role_id` on their **primary** row in that organization (`is_primary`, one per user per organization). **Custom roles** stay in `user_locations.roles` and apply at that location and below.
- **The organization's own settings** live in `settings` rows scoped to it: branding and accent (P41, P46), `require_2fa`, time zone and quiet hours. There are no columns for them on `locations`.
- **There is no `organizations` and no `organization_users` table.** "Is this an organization?" means "is this a root location?"

## Why

It is how the platform core already works (in every product built on it so far), and every flow is tested on it: sign-in, the organization picker, isolation between organizations, effective permissions, View as and menus. Separate tables would add no capability, only a second place to keep in step with who belongs to which organization.

## What changes

- `docs/architecture/CORE_ERD.md` and `erd_data.py`:
  - `ORGANIZATIONS` and `ORGANIZATION_USERS` are removed;
  - `locations.slug` and `user_locations.role_id` are drawn;
  - the relations name the root location as the organization.
- **P13**: the main role sits on the user's primary `user_locations` row.
