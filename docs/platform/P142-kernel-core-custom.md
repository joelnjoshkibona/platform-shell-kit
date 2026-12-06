# P142 — Kernel, Core and Custom: what each tier means

Status: decided 2026-12-06 (the owner): "Kernel are the modules that no one will ever say they do not need. Core can be
needed or not. Custom can import Core, but Core, unless very, very important, cannot import Custom." Amends P80 and
P82, which named the three tiers without saying what puts a module in one, and the optional modules of Bootbox.

## Decision

1. **Kernel** is what no product can do without: sign-in, access and the organization, and the services every module
   uses. **Core** is a feature of its own that a product has or leaves out. **Custom** is the product's own.
2. **The test for Kernel**: sign-in, access or the organization stops working without the module, or every module
   uses it. Anything else the platform offers is Core.
3. **Where Bootbox's modules sit:**

| Tier | Modules |
| --- | --- |
| Kernel: sign-in, access, the organization | Auth, Organizations, Users, UserLocations, Roles, Permissions, Locations, LocationTypes, LocationClosures, Countries, Settings |
| Kernel: services every module uses | Logs, Trash, Drafts, ScheduledTasks, Queue, ActionRuns, Statuses, WorkflowStatuses, Notifications (with NotificationActions, NotificationMappings, NotificationSubscriptions, UserDeviceTokens), Media, Menus, Help, Translations (development only) |
| Core: one feature each | Approvals (RequestTypes, RequestTypeSteps, Requests, RequestItems, RequestApprovals, ApprovalDelegations, ActingAs), Reports, Announcements, Phone releases (PhoneReleases, PhoneReleaseChangelogEntries), Offline (Sync), API keys (ApiKeys), View as (ViewAs), Invitations (UserInvitations), Tanzania wards (Wards), Calendar, Dashboard |

4. **Every Core feature has a switch**, and Bootbox tests each with it on and off. A switched-off feature keeps its
   tables and loses its routes, menu links, search, schedule, seeder and screens. Tanzania wards is off by default:
   when on, it adds the ward to a location's form through a declaration (P143), so Locations does not know wards.
5. **Imports go one way.** Kernel and the platform's plumbing never import Core; Core never imports Custom. Where
   Kernel needs to know something about a Core module (may this file be deleted, does this module send notifications),
   the Core module declares it. A convention test fails on an import the wrong way.
6. **A module owns its files, strictly (P80)**: its tests, its configuration, its wording and its help articles live
   in its folder. Only what serves no single module stays outside it (shared test helpers, the framework's own files).

## Why

The tiers were named but not defined, so the folders said nothing a reader could rely on: Users, Roles and Locations
sat in Core although the platform's plumbing imports them and nothing works without them, while Sync and API keys sat
in Kernel although nothing depends on them. Logs, Trash, Drafts and Scheduled tasks are not features a product picks:
32 files use the history trait, every module's deleted records reach Trash, 19 forms keep drafts and every module's
scheduled jobs are recorded. Ward data (3,967 wards of one country, the largest file in Bootbox) is useful to products
in that country only, so it is a feature, not a part of every location.
