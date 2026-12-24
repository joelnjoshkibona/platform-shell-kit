# Platform shell kit

The words the platform uses, one meaning each. The kit, Bootbox and every product built on them use these words, and no others, for these things. A word listed under _Avoid_ is not used for that meaning anywhere, in text or in code (P139).

Spelling is American everywhere, in the text a reader sees and in code alike: organization, color, behavior.

## The platform

**Kit**:
The platform's decisions, glossary, prototypes and design rules: what the platform is and why. It holds no product code.

**Bootbox**:
The platform's code, built to the kit, from which every product is copied.
_Avoid_: Starter kit

**Product**:
A system built on the platform, started from a copy of Bootbox, with its own Custom modules.

**Part**:
One of a product's three projects: the API, the web app or the phone app, each complete on its own.

**Phone app**:
The app a user installs on a phone; one of a product's three parts.
_Avoid_: Mobile app, mobile

**Shell**:
Everything around a product's own screens: sign-in, sidebar, top bar, search, settings.

**Prototype**:
The clickable copy of the screens with demo data, which every built screen must match.

**P decision**:
A platform decision, numbered P1, P2, …, binding on every product.

**D decision**:
A product's own decision, numbered D1, D2, … in that product's log; never cited in the kit or Bootbox.

## Users and places

**Organization**:
The body that a set of records belongs to, and the top of its own location tree.
_Avoid_: Organisation, tenant, workspace

**User**:
A human who signs in and belongs to one or more organizations.
_Avoid_: Person, people, member, membership

**Location**:
A place in an organization's tree; a user assigned to one reaches its records and those of every location below it.

**Term**:
One of the platform's key nouns, organization or location, which a product may rename in its words file (a location called a depot).
_Avoid_: Label, alias

## Modules

**Module**:
One kind of thing a product manages, in one folder of the same name in each part.

**Manifest**:
A module's description of itself: what it is and what it offers to the rest of the platform.

**Service**:
One operation of a module (create a task, publish a form), in one class of its own.

**Action**:
Something a module does beyond create, edit and delete, with its own service, route, permission and button.

**Permission**:
A name such as `Tasks.create` that a role grants; the menu, the route and the button all check the same one.

**Kernel**:
The tier of modules no product can do without: sign-in, access and the organization, and the services every module uses (history, trash, drafts, notifications, files, scheduled and background work, help).

**Core**:
The tier of modules that are each a feature of their own, offered by the platform, which a product has or leaves out.

**Custom**:
The tier of modules a product writes for itself.

**Feature**:
One Core module, or a few that only make sense together, that a product has or leaves out as a whole.

**Switch**:
The setting that turns one feature on or off for a product.
_Avoid_: Flag, toggle

**Example module**:
A complete module written by hand to the kit, which shows how a module is built and which generated code is compared with.
_Avoid_: Golden, golden module

## Records

**Status**:
Whether a record is in use: Active, Pending or Inactive, fixed and the same in every organization.
_Avoid_: State

**Workflow status**:
A step in a module's own process, declared by the module, which each organization may relabel, recolor and reorder.

**Draft**:
What a form holds while a user types, kept on the server so it is not lost.

**Child tab**:
A tab on a record's page that lists the records belonging to it, using their own module's list.

**View as**:
Seeing the app as another user or a role would, without being able to change anything.

**Acting as**:
Using another user's permissions and locations, on top of one's own, under a delegation they gave.

## Changing the platform

**Declaration**:
A keyed entry that a core screen is built from (a column, field, section, action or menu item), which a product adds, hides, reorders or swaps by its key.

**Slot**:
A named place on a core screen where a product puts its own component.
