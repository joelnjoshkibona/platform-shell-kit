# Bootbox component library

> Generated from the prototype Design system page (specs) and components_api.json (API). Do not edit by hand; change the source and rebuild. Read with FRONTEND_RULES.md.

Use these components; never hand-roll a control that exists here. Missing one? Add it to the library first (spec + API + demo), then use it.

## Index

- **Actions**: Button
- **Forms**: Field, Input, Number input, Select, Checkbox · Switch · Radio, Pin input (OTP), Document lines, Entry rows, Locked field, File picker · Media library, API select, Rich text, Date picker, Accent picker
- **Display**: Badge · Status pill, Meter, Motion pieces, Card · KPI tile, App icon and splash, Product loader
- **Navigation**: Tabs, Sidebar item, Record link, Core module page, Top-bar search, Organization switcher
- **Overlays**: DropdownMenu, Dialog · Sheet, AppDialog · Record dialog
- **Feedback**: Tooltip · Toast, Empty · Skeleton · No access, Drafts, Job progress · Job page, View as banner
- **Data**: List rows, Charts, List toolbar · Filters, Document flow · trail, List card, Batch mode, Import wizard, Report table · Chart builder, Approval steps
- **Help**: Help · How do I…
- **Phone**: Phone foundations, Lock screen, Session ended, Permission ask, Action sheet, Scan view, Printer picker, Freshness stamp, Bottom bar, No connection, App updates, Back key hint, Swipe row (P120), Hold button (P154), Amount field · Amount pad (P154)

## Actions

### Button

`src/components/ui/button (shadcn-vue)`

| Spec | Value |
| --- | --- |
| Heights | default 36 · sm 32 · lg 40 · icon 36×36 · icon-sm 32×32 |
| Padding | default 16px x · sm 12px x · lg 32px x |
| Font | 14px / 500 (sm: 12px) |
| Radius | rounded-md |
| Icon gap | 8px |
| Variants | default, secondary, outline, ghost, destructive, link |
| Used in | Everywhere. One primary (default) button per view. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'secondary' \| 'outline' \| 'ghost' \| 'destructive' \| 'link'` | `'default'` | Visual weight. One default (primary) button per area. |
| `size` | `'default' \| 'sm' \| 'lg' \| 'icon' \| 'icon-sm'` | `'default'` | icon sizes need an aria-label |
| `type` | `'button' \| 'submit'` | `'button'` | Always explicit inside a <form> |
| `disabled` | `boolean` | `false` |  |

**Emits:** `click` (MouseEvent)

**Slots:** `#default` Icon first, then text

- Do: Icon + visible text for every primary action
- Do: Cancel on the left (outline), primary on the right
- Don't: Icon-only primary actions
- Don't: Two default-variant buttons side by side
- Don't: Omit type inside a form (it submits)

## Forms

### Field

`src/components/ui/field/Field.vue`

| Spec | Value |
| --- | --- |
| Stack | label above, the control, help under it, the error under that; gap-1.5 |
| Required | a CSS star on the label |
| Error | text-xs destructive; the control is marked aria-invalid and described by the message (aria-describedby); no role=alert: a refused submit focuses the first field with an error, which reads its own |
| Variants | plain · required · with help · with an error |
| Used in | Every form field (P151) |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `string` | – |  |
| `required` | `boolean` | `false` | A CSS star on the label |
| `help` | `string` | – | Under the control |
| `error` | `string` | – | Under the help; marks the control aria-invalid and describes it with the message |
| `id` | `string` | `a new id` | Ties the message to the control (aria-describedby) |

**Slots:** `#default` The control: Input, Select, Textarea, DatePicker, TimeField, ApiSelect, …

- Do: Use it for every form field: label above, the control, help, the error (P151)
- Do: Let a refused submit focus the first field with an error; the field reads its own message
- Don't: role="alert" on the message: a submit that marks every field would read them all at once
- Don't: Write the label, help and error stack by hand

### Input

`src/components/ui/input`

| Spec | Value |
| --- | --- |
| Height | 36px (auth screens 40px) |
| Padding | 12px x, 4px y; 32px left with a leading icon |
| Font | 14px |
| Border | 1px input token, focus ring 1px ring token; aria-invalid: destructive border and ring (P151) |
| Radius | rounded-md |
| Variants | with leading icon, with trailing button, line-input (builder titles) |
| Used in | Settings, search, sign-in, builder. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `string \| number` | – | v-model |
| `type` | `'text' \| 'email' \| 'tel' \| 'number' \| 'password' \| 'search'` | `'text'` | Never date/time/file |
| `id` | `string` | – | Pair with <Label for> |

**Emits:** `update:modelValue` (string)

- Do: Inside a Field (label, help, error) (P151)
- Do: Required = CSS asterisk on the Label
- Don't: type=date|time|file (use DatePicker, TimeField, FilePicker)
- Don't: A quantity, a price or an amount (use NumberInput, P176)

### Number input

`src/components/ui/number-input`

| Spec | Value |
| --- | --- |
| For | a quantity, a price or an amount a user types |
| Commas | thousands are grouped while typing; one typed or pasted with commas is read right; the value has none |
| Decimals | 3 by default; 2 for money, 0 for whole numbers |
| Refused | refuse(v) says why a finished number cannot be right (a scanned barcode); the one before stays and the words show under the field |
| Width | full, or fit: as wide as its number, from 64px |
| Height | 36px; in a stepper (bare) 44px on a phone |
| Variants | plain, fit, bare in a stepper |
| Used in | Document lines, lots, any quantity or price. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `string \| number` | – | v-model; plain digits, never commas |
| `decimals` | `number` | `3` | 2 for money, 0 for whole numbers |
| `refuse` | `(v: string) => string` | – | Why a finished number cannot be right; the one before stays (P176) |
| `fit` | `boolean` | `false` | As wide as its number, from 64px |
| `bare` | `boolean` | `false` | No border of its own, inside a stepper |
| `disabled` | `boolean` | `false` |  |

**Emits:** `update:modelValue` (string), `commit` (string), `refused` (string)

- Do: Use it for every quantity, price and amount a user types
- Do: Show the words of refused under the field (P151)
- Don't: An Input with inputmode=decimal for a quantity or money: 12,500 is then refused
- Don't: A phone number, a code or a year: those are text

### Select

`src/components/ui/select (wrapped as Select)`

| Spec | Value |
| --- | --- |
| Trigger | 36px (sm 32px), 12px x padding, chevron 16px at 50% opacity |
| Content | portal, min-width 12rem, max-height 18rem, 4px padding, collisionPadding 8 |
| Item | 6px y · 8px left · 32px right (check) |
| Radius | rounded-md |
| Variants | default, sm, with icons, grouped |
| Used in | Question type, permissions, filters, roles. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `string \| number` | – | v-model |
| `options` | `{ value, label, icon?, disabled?, group? }[]` | – | Static options only; server data uses ApiSelect |
| `placeholder` | `string` | `'Select'` |  |
| `size` | `'default' \| 'sm'` | `'default'` |  |
| `align` | `'start' \| 'end'` | `'start'` | Popover alignment |
| `disabled` | `boolean` | `false` |  |

**Emits:** `update:modelValue` (value)

- Do: Portal + collision padding 8 (D9)
- Do: Size it with class (class="w-28") on its root wrapper; in a web port whose root renders no element (reka SelectRoot), add a wrapper div so class and style land, and pass other attributes to the trigger
- Don't: Native <select> or NativeSelect
- Don't: More than ~15 static options (use ApiSelect)

### Checkbox · Switch · Radio

`src/components/ui/checkbox, switch, radio-group`

| Spec | Value |
| --- | --- |
| Checkbox | 16×16, rounded-sm, 1px primary border, check 12px stroke 3 |
| Switch | 36×20 track, 16px thumb, moves 16px |
| Radio | 16×16 circle, 8px dot |
| Hit area | wrap in a label row ≥ 36px tall (44px on respondent forms) |
| Variants | checked, unchecked, indeterminate (tree parents), disabled |
| Used in | Permissions, settings, grant dialog, respondent answers. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | `false` | Checkbox/Switch v-model |
| `disabled` | `boolean` | `false` |  |

**Emits:** `update:modelValue` (boolean)

- Do: Switch for settings that apply immediately
- Do: Checkbox for choices submitted with a form
- Don't: Switch inside a form that needs Save

### Pin input (OTP)

`src/components/ui/input-otp`

| Spec | Value |
| --- | --- |
| Box | 48×48 (44 wide on phones), 18px / 600 tabular, rounded-md |
| Focus | accent border + 2px ring at 30% |
| Behavior | auto-advance, backspace goes back, paste fills all, submit on 6th digit |
| Variants | respondent email code (form accent), admin 2FA (primary) |
| Used in | Respondent verification, two-step sign-in. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `string` | – | 6 digits |
| `length` | `number` | `6` |  |

**Emits:** `complete` (string)

- Do: Paste fills all boxes
- Do: inputmode=numeric
- Don't: Store OTPs in drafts

### Document lines

`src/components/app/documents/DocLines.vue (+ useDocLines totals)`

| Spec | Value |
| --- | --- |
| Kinds | sale (price, discount, VAT, total) · purchase (cost, VAT) · stock (quantities only) |
| List | read-only rows: columns when it fits, a card per line when not (measured on the component); no inputs in the list |
| Row actions | the row opens View; View, Edit and Delete buttons on each row (Edit and Delete hidden when read-only) |
| Modal | View shows the line and its total, with Edit and Delete; Add and Edit share one form: item (ApiSelect: name, SKU or barcode; Add only), quantity, unit price, discount, VAT, live total; the same item again adds to its line |
| Delete | a short confirm dialog; no YES gate, the line is an unsaved change of the document |
| Price | from the product's price source (priceOf), overriding needs a permission; a changed price is marked |
| Lots | lots: true puts lot picking in the line's form, filled oldest first (FIFO), changeable |
| Totals | subtotal, discount, VAT, total under the list; currency prop for the label |
| Amounts (P177) | a whole amount shows no decimals, any other two: on the lines, in the line's view and form and in the totals; on a narrow list the name wraps beside its amount |
| VAT included | pricesIncludeVat: the price entered includes VAT; the list shows excl. and incl. VAT, VAT = total × rate / (100 + rate) per line, rounded to 2 decimals; totals read subtotal excl. VAT, VAT, total incl. VAT |
| VAT beside | vatBeside: each line shows its amount before VAT and its own VAT; totals read total before VAT, VAT, total |
| No VAT | noVat: no VAT column, row or field, for a business that charges none |
| Picked first (P175) | picker: the product's own list first, then the line's form with the item fixed and its facts; Back to the list |
| Discount as money (P175) | discountAmount: the discount is an amount, up to the line's own |
| Own fields (P175) | lineFields with the slots line-top, line-bottom and line-view; units; words |
| Variants | sale · sale with prices incl. VAT · VAT beside · no VAT · purchase · stock · stock with lots · read-only · picked first, discount as money |
| Used in | Any document with lines: offers, orders, invoices, purchase orders, goods receipts, deliveries, stock transfers |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `Line[]` | `[]` | v-model: { id, item, qty, price?, list?, disc?, vat?, lots?: { lot, qty }[] } |
| `kind` | `'sale' \| 'purchase' \| 'stock'` | `'sale'` | Which columns and totals |
| `readonly` | `boolean` | `false` | The list with View only: no Add, Edit or Delete (details pages, past draft) |
| `itemModule` | `string` | `'items'` | ApiSelect module for the item picker in Add (the product registers its source) |
| `itemOf` | `(id) => { name, sku, unit, units? }` | – | Label for a line (the record carries it in the app); units is the unit for any quantity but 1 |
| `priceOf` | `(id) => { price, list } \| null` | `null` | The product's price resolution (sale type, location, date) |
| `canOverridePrice` | `boolean` | `true` | false locks the unit price (sale kind) |
| `pricesIncludeVat` | `boolean` | `false` | The unit price includes VAT (sale and purchase): the list shows excl. and incl. VAT, VAT is taken out of each line total (total × rate / (100 + rate), 2 decimals), totals read subtotal excl. VAT, VAT, total incl. VAT (P115, 1.39.0) |
| `vatBeside` | `boolean` | `false` | Prices before VAT: each line shows its amount before VAT and its own VAT beside it, rounded per line; totals read total before VAT, VAT, total (P115, 2.32.0) |
| `noVat` | `boolean` | `false` | The business charges no VAT: no VAT column, row or field, and a saved line has VAT 0 (P115, 2.32.0) |
| `lots` | `boolean` | `false` | A Lots section in the line form, FIFO-filled (stock kind) |
| `lotsOf` | `(itemId) => Lot[]` | `() => []` | Lots the line may take from: { id, code, qty, at } |
| `limitOf` | `(line) => { max, label } \| null` | `null` | A hint under the item (e.g. ordered 4 · 1 delivered); qty over max is an error |
| `errors` | `Record<lineId, string>` | `{}` | Field errors per line from the API (422) |
| `error` | `string` | – | An error for the lines as a whole |
| `totals` | `boolean` | `true` | Show the totals block |
| `currency` | `string` | `''` | Label on the total and the price field (e.g. 'USD'); empty shows numbers only |
| `emptyText` | `string` | – |  |
| `addLabel` | `string` | `'Add a line'` | Label of the Add button and the line form's title |
| `picker` | `(o: { taken, pick }) => void` | – | The product shows its own list and calls pick(itemId); the line's form then opens with that item fixed (P175) |
| `discountAmount` | `boolean` | `false` | The discount is an amount of money, not a percent; the line keeps discAmount: true (P175) |
| `units` | `{ value, label, plural? }[]` | – | The units a quantity may be counted in, kept as line.unit (P175) |
| `addOff` | `boolean` | `false` | Add waits: other fields must be filled first (P175) |
| `lineFields` | `{ from, key, vals, same, taken? }` | – | The product's own fields on a line, drawn in the slots (P175) |
| `words` | `{ title, price, discount, unit, back, add, save, added, updated, tooMany }` | `{}` | The product's own words in the line's form (P175) |
| `refuseQty` | `(v: string) => string` | – | Why a typed quantity cannot be right, such as a scanned barcode; the one before stays (P176) |

**Emits:** `update:modelValue` (Line[]), `open-item` (item id)

**Slots:** `#line-top` { x, error }: the product's own fields, above the quantity, `#line-bottom` { x }: its own fields, under the discount, `#line-view` { line }: what they show in View

- Do: Show the lines as a list: columns when it fits, a card per line when not (measure the component, not the screen)
- Do: Give every row View, Edit and Delete; the row itself opens View
- Do: Make every change in a modal: Add and Edit share one line form; Delete asks once
- Do: Mark a price that differs from the resolved one
- Do: Fill lots oldest first (FIFO) in the line form and let the user change them
- Do: Show subtotal, discount, VAT and total under the list; stock kind shows lines and units
- Do: Keep header and lines in one form with one draft and one save
- Do: Set pricesIncludeVat when the price users quote is the price the customer pays
- Do: Set noVat when the business the document is sent from charges no VAT
- Do: Use picker when what is sold is chosen by more than its name (a batch, its expiry, what is left), never a second line editor (P175)
- Don't: Put inputs in the list rows
- Don't: Use a <table> or native number spinners
- Don't: Ask for YES to delete a line (it is an unsaved change of the document)
- Don't: Let lines change after the document leaves draft
- Don't: Add VAT on top of a price that already includes it, or show a VAT-inclusive price under an "excl. VAT" label

### Entry rows

`src/components/app/documents/EntryRows.vue`

| Spec | Value |
| --- | --- |
| For | many new records in one save, when every field is typed for every record |
| Not for | the lines of a document: that is DocLines |
| Row | a box with its number, its fields in two columns (one on a phone) and Remove; the first field takes the focus when a row is added |
| Limits | min 1, max 100 |
| Errors | per row, by its id |
| Variants | one row · several · with an error |
| Used in | Receiving goods, prices for several items |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `Row[]` | `[]` | v-model: { id, …your fields } |
| `blank` | `() => fields` | – | A new row's fields |
| `noun` | `string` | `'item'` | Names the rows: Item 1, Add another item |
| `min` | `number` | `1` | Rows that cannot be removed |
| `max` | `number` | `100` | Add stops here |
| `errors` | `Record<rowId, string \| object>` | `{}` | Per row; a text shows under it, an object goes to the slot |

**Emits:** `update:modelValue` (Row[])

**Slots:** `#default` { row, index, error }: the row's fields

- Do: Use it when each row is a new record and every field is typed for every row
- Do: Save all rows or none, and give each error to its row
- Don't: Use it for the lines of a document: that is DocLines (P115)

### Locked field

`app LockedField`

| Spec | Value |
| --- | --- |
| Use | a parent value set by the page you came from (create from a scoped tab) |
| Look | muted box, value + optional sub line, lock icon; not focusable, not editable |
| Label | same label as the field it replaces |
| Variants | with sub line · without |
| Used in | Create from a details tab (for example New sale, Take payment, Receive stock, Move money) |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `string` | `–` | Same label as the field it replaces |
| `value` | `string` | `–` | The parent's display name |
| `sub` | `string` | `–` | Optional second line (code, number) |

- Do: Show the parent a form was opened for, instead of its select
- Do: Keep it read-only; the form sends the parent id
- Don't: An editable select that happens to be prefilled
- Don't: Hiding the parent completely: users must see what the record belongs to

### File picker · Media library

`app FilePicker, MediaLibraryDialog`

| Spec | Value |
| --- | --- |
| Sources | Upload (drop, browse, paste, camera on phones) or Media library |
| Local (P150) | local: the file stays in the page (v-model is the File), no Media library: an import, a file the form sends itself |
| Endings (P150) | extensions: only those endings (.csv), listed in the limits line, others refused when dropped or pasted, no camera |
| Limits | types, max size and max files shown before choosing |
| Row | thumb 40px, name, type · size, progress bar 6px, Cancel / Retry + reason |
| Value | media ids; uploads land in Media at once |
| Library | searchable grid, type chips, single or multi select |
| Captions (P170) | a picture grid is a list: the name and the sub line under a picture wrap, a long word breaks; no truncate or line clamp (Media page, Media library) |
| Variants | single · multiple · image only · PDF only · local · file endings |
| Used in | Location photo, organization logo, Media page, imports |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `string \| string[]` | – | media_id or ids; with local, the File or Files |
| `multiple` | `boolean` | `false` |  |
| `local` | `boolean` | `false` | P150: the file stays in the page, v-model is the File, no Media library (an import, a file the form sends itself) |
| `extensions` | `string[]` | `[]` | P150: only these endings (['csv']): listed in the limits line, others refused when dropped or pasted, no camera |
| `accept` | `'any' \| 'image' \| 'pdf'` | `'any'` |  |
| `maxSize` | `number (MB)` | `10` |  |
| `maxFiles` | `number` | `5` | multiple only |
| `label` | `string` | – |  |
| `required` | `boolean` | `false` |  |
| `help` | `string` | – |  |

**Emits:** `update:modelValue` (string | string[])

- Do: Uploads go to Media first (POST /media/create)
- Do: Show limits before choosing
- Do: Per-file reason on failure
- Do: One component for every file a form takes: local when the form reads the file or sends it itself (P150)
- Don't: <input type=file> outside this component
- Don't: Send File objects with the record form, except from a local picker (P150)

### API select

`app ApiSelect + useSelectLabels store`

| Spec | Value |
| --- | --- |
| Paging | page numbers for small tables, cursor (after=) for big or busy ones; 20 per page; has_more, no totals |
| Load more | invisible marker 120px before the end triggers the next page; "Loading more…" row; Retry on failure |
| Search | from 2 letters, 300ms after typing stops; new search cancels the old request; exact → starts with → contains |
| Selected label | a) record sends { id, label, sub } · b) one batched ids[] lookup per module per tick · c) shared label store |
| Pinned | current choices first under "Selected", left out of later pages |
| Stale | archived = grayed + (archived); restricted = lock + "Restricted record"; deleted = "Deleted record"; warning under the field; never cleared silently |
| Cache | same module + filters + search reopens instantly, refreshes in the background (60s) |
| Phone | bottom sheet with Done |
| As a dialog (P157) | the default (a product may choose the list instead): the middle of the screen (the bottom on phones) with Clear and Save; several choices are one change, made by Save; the footer counts them and Show selected lists them alone, so it never grows; closing it any other way changes nothing |
| Long names (P149) | a single pick wraps its chosen value and its options' labels and sub lines; the button grows; a multiple pick's chips are unchanged, and the names behind +N wrap in its tooltip |
| Variants | single · multiple · cursor · as a dialog · with labels from the record · stale values |
| Used in | Location parent and ward, invite locations, delegations, new request |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `string \| string[]` | – | v-model (ids) |
| `module` | `string` | – | GET /select/{module} |
| `multiple` | `boolean` | `false` | Chips in the trigger, +N with a tooltip |
| `selectedOptions` | `{ value, label, sub?, status? }[]` | `[]` | Layer a: labels the record already carried; no lookup request |
| `exclude` | `id[]` | `[]` | exclude[] |
| `filters` | `Record<string, any>` | `{}` | filter[key]=value |
| `perPage` | `number` | `20` |  |
| `label` | `string` | – |  |
| `placeholder` | `string` | `'Select'` |  |
| `required` | `boolean` | `false` |  |
| `help` | `string` | – |  |
| `error` | `string` | – | Marks the control aria-invalid (P151) and shows the message under it |
| `disabled` | `boolean` | `false` |  |
| `presentation` | `'popover' \| 'dialog'` | `apiSelectDefaults.presentation` | P157: the dialog by default; a product that wants the list sets apiSelectDefaults.presentation = 'popover' once, before the app mounts; one picker can differ with its own |
| `create` | `boolean \| string` | `true` | P169: the create row at the foot of the panel, for whoever holds the create form's perm; false switches it off; a form's name ('suppliers.create') opens another form |
| `createLock` | `Record<string, unknown>` | `–` | P169: the fields a record made from this picker is fixed to, so it fits the filters (status, location, the parent it follows); stated, never guessed. Filters without it: no create row |

**Emits:** `update:modelValue` (id | id[]), `create` (query string)

**Slots:** `#option` Custom option row (optional)

- Do: Load the next page when the end marker scrolls into view (IntersectionObserver), with a 'Loading more…' row and Retry
- Do: Use page= for small tables and an opaque after= cursor for big or busy ones; trust has_more, never totals
- Do: Search from 2 letters, 300ms debounce; cancel the previous request
- Do: Labels: record sends { id, label, sub } → batched ids[] lookup per module per tick → shared label store
- Do: Pin current choices under 'Selected' on page 1 and exclude them from later pages
- Do: Keep archived, restricted or deleted values, flagged, with a warning under the field
- Do: Let a single pick wrap its chosen value and its options' labels and sub lines, never cut them short (P149)
- Do: As a dialog (P157): several choices are one change, made by Save; Clear waits for Save too; closing it any other way changes nothing
- Do: In the dialog, count the choices ("20 selected") and offer Show selected; never list their names in the footer (P157)
- Do: Create from the picker (P169): '+ New {noun}', or '+ Create "{text}"' with text typed, a fixed row above Clear and Save; the last arrow stop
- Do: Open the module's create form on top with openForm(…, { after: 'pick' }), the text in its nameField, the createLock fields locked; only the field that asked picks the new record, by the form it opened
- Don't: Load a whole table into a static Select
- Don't: Clear a value silently because it is no longer listed
- Don't: One lookup request per picker
- Don't: Mix the list and the dialog from screen to screen: the product chooses one, and an exception has a reason (P157)
- Don't: Offer the create row for users, while viewing as someone, or inside a form that was opened from a picker (P169)
- Don't: Pick 'the latest record' after a create, or refresh or reset the form underneath (P169)

### Rich text

`app RichText (Tiptap)`

| Spec | Value |
| --- | --- |
| Toolbar | B I U · H2 H3 quote · lists · link · clear; 32px buttons, sticky, scrolls on phones |
| Shortcuts | "- " list, "1. " numbered, "> " quote, "## " heading, Ctrl+K link |
| Paste | cleaned to the allowlist |
| Output | HTML, sanitised again on the server |
| Limit | counter turns red past the limit |
| Variants | with limit · without |
| Used in | Location directions, invitation footer |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `string (HTML)` | – | v-model |
| `label` | `string` | – |  |
| `max` | `number` | – | Character limit with counter |
| `placeholder` | `string` | – |  |
| `required` | `boolean` | `false` |  |
| `help` | `string` | – |  |
| `photos` | `{ id, words, src? }[]` | – | The record's photos: adds Photo in the text, a link #photo-<id> |
| `addPhoto` | `() => Promise<photo \| null>` | – | Takes or chooses a new one, from the same list |

**Emits:** `update:modelValue` (string)

- Do: Same allowlist client and server (HtmlSanitizerService)
- Do: Images only through FilePicker
- Do: With photos, show a link while writing and the photo in its place when reading; a link whose photo is gone shows nothing
- Don't: v-html of unsanitised input

### Date picker

`app DatePicker (Popover + Calendar)`

| Spec | Value |
| --- | --- |
| Trigger | looks like an input with a calendar icon and clear X |
| Header | inside the card: ‹ · Month ▾ · Year ▾ · ›; switchers swap the day grid for a 3×4 month or year grid in the same width |
| Calendar | Monday first, today bold, selected filled, 32px cells (40px in the phone modal) |
| Keys | arrows move a day/week, PageUp/PageDown a month, Enter picks, Esc backs out |
| Surface | popover 288px on desktop; bottom-sheet modal on phones |
| Footer | Today · Clear |
| Variants | single · range (two pickers) · min/max |
| Used in | Filters, schedules |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `string (YYYY-MM-DD)` | – | v-model |
| `label` | `string` | – | Modal title on phones and accessible name |
| `placeholder` | `string` | `'Pick a date'` |  |
| `min` | `string (YYYY-MM-DD)` | – | Earlier days disabled |
| `max` | `string (YYYY-MM-DD)` | – | Later days disabled |
| `size` | `'default' \| 'sm'` | `'default'` |  |
| `align` | `'start' \| 'end'` | `'start'` | Desktop popover alignment |

**Emits:** `update:modelValue` (string)

- Do: Month and year switchers live inside the card, in the calendar header
- Do: Popover on desktop, bottom-sheet modal on phones
- Do: Ranges = two pickers, From and To, with min/max linking them
- Don't: <input type=date>
- Don't: Month/year selects outside the calendar card

### Accent picker

`src/components/app/AccentPicker.vue`

| Spec | Value |
| --- | --- |
| Swatches | six presets + Custom, 36px round, radiogroup; selected = 2px foreground ring + check |
| Custom | hex field (mono, #RRGGBB) with live chip + 12 suggested colors; no native color picker |
| Derived | dark shade, button text and curtain pair come from the one color |
| Adjusted | warning-tint note with before → after chips when the light color had to darken |
| Preview | light and dark panels: button, link, focus ring, curtain, the six contrast ratios with their minimums |
| Variants | full (Settings) · compact (create organization) |
| Used in | Settings › Brand color, Create organization |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `string` | `product accent` | A preset key (teal, blue, violet, rose, amber, slate) or '#rrggbb' |
| `compact` | `boolean` | `false` | Swatches and hex field only, no preview (create organization) |

**Emits:** `update:modelValue` (string), `change` (string)

- Do: Save the value the owner picked; the API derives and stores the tokens and returns them
- Do: Show the adjusted note whenever the light color had to change
- Do: Keep the preview in both themes next to the picker
- Don't: Let anyone type a foreground or curtain color: they are always derived
- Don't: Use the accent for status, chart or background colors
- Don't: Use a native color input

## Display

### Badge · Status pill

`src/components/ui/badge + app StatusPill`

| Spec | Value |
| --- | --- |
| Badge | 12px / 600, 8px x · 2px y, rounded-md |
| Pill | 11px / 500, 8px x · 2px y, rounded-full, 6px dot |
| Color | state color at 15% fill, text in text token (never series color) |
| Variants | default, secondary, outline, destructive, warning, success; StatusPill (P47) reads label and tone from the workflow lookup |
| Used in | Form status, request status, invite status, roles, violations. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'secondary' \| 'outline' \| 'destructive' \| 'warning' \| 'success'` | `'default'` |  |
| `workflow` | `string` | – | StatusPill (P47): the workflow key, e.g. 'request', 'booking' |
| `code` | `string` | – | StatusPill (P47): the record's status code; label, Swahili and tone come from the workflow's lookup table |

**Slots:** `#default` One or two words

- Do: Status pill = dot + word; label and tone from the workflow lookup (P47)
- Do: warning token for 'approaching a limit'
- Do: Compare codes in code, show labels to users
- Don't: Color without a word
- Don't: Raw colored spans
- Don't: if (status.label === …): labels are editable

### Meter

`src/components/app/motion/Meter.vue`

| Spec | Value |
| --- | --- |
| Fill | every percentage bar: 0 → value on first view (600ms), old → new on a change; never on a re-render |
| Track | the bar's own element (rounded-full, a muted or tinted track); the Meter is the fill inside it, colored by its class |
| Axis | x by default; axis="y" grows a column from its baseline |
| Stagger | delay in 40ms steps, at most 12 |
| Live | instant for a live meter (a countdown): starts at its value |
| Reduced motion | the value at once |
| Variants | bar · column · live |
| Used in | KPI completion, location and role bars, job and upload progress, report bars (P116) |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `number` | `0` | 0–100; the fill's width (or height on axis y) |
| `axis` | `'x' \| 'y'` | `'x'` | y grows a column from its baseline |
| `duration` | `number` | `600` | ms |
| `delay` | `number` | `0` | ms, first draw only; stagger in 40ms steps, at most 12 |
| `ease` | `string` | `'var(--ease-standard)'` |  |
| `instant` | `boolean` | `false` | a live meter (a countdown) starts at its value |

- Do: Use it for every percentage bar: the track is your element, the Meter is the fill
- Do: Color it with a class (bg-primary, bg-c1…)
- Don't: Animate a bar's width yourself
- Don't: Replay it on a re-render or a changed filter

### Motion pieces

`src/components/app/motion/ (Num.vue, Collapse.vue, TabPanel.vue, motion.ts: useListMotion, useDrawIn, motionInvalid, motionShake, motionMs, chartMotion)`

| Spec | Value |
| --- | --- |
| Num | a number that tweens to its new value (400ms, tabular figures); count: from 0 on first view (700ms) |
| Collapse | one v-if child: height + fade in 180ms, out 135ms |
| TabPanel | a tab's content: 120ms fade when the tab changes, not on first render |
| Helpers | useListMotion (ListRows), useDrawIn, motionInvalid, motionShake, motionMs, chartMotion |
| Tokens | --dur-fast 120 · --dur-base 180 · --dur-slow 280 · --ease-standard · --ease-exit |
| Reduced motion | all off: values at once, nothing shakes, staggers or tweens |
| Variants | see the Motion tab |
| Used in | KPI tiles, counts, totals, collapsibles, details tabs (P116) |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `Num.value` | `number \| string` | – | the number shown; changes tween |
| `Num.format` | `(n) => string` | `null` | formats each frame |
| `Num.count` | `boolean` | `false` | count up from 0 on first view (KPI tiles) |
| `Collapse.duration` | `number` | `180` | ms to open; closing is 75% of it |
| `TabPanel.name` | `string` | – | the tab's value: the panel fades when it changes |
| `TabPanel.cls` | `string` | `'grid grid-cols-[minmax(0,1fr)] gap-4'` | the panel's layout classes |

**Slots:** `#default` Collapse: one v-if child; TabPanel: the tab's content

- Do: Use Num for any number that can change on the page (KPIs, counts, totals)
- Do: Call motionInvalid(form) after a submit the server refused
- Do: Use useDrawIn for a module's own drawing so it plays on first view, never behind the page curtain
- Don't: Write a keyframe or transition in a module: add the piece to the library first
- Don't: Animate on a changed query, on hover or in a loop
- Don't: Use durations or curves outside the tokens

### Card · KPI tile

`src/components/ui/card + app KpiTile`

| Spec | Value |
| --- | --- |
| Card | rounded-xl, 1px border, card fill, shadow-sm; padding 16px (sm: 20px) |
| KPI tile | 14px padding, label 12px/500, value 24px/600 tabular, icon chip 24×24 rounded-md |
| Long value | drawn smaller on one line in its tile (FitFigure, P176), never cut, broken or rounded |
| Gap | 8px between tiles, 12px between cards |
| Motion | rise-in 420ms, stagger 60ms, count-up 700ms |
| Variants | plain, with top accent strip (4px), KPI with sparkline or meter |
| Used in | All dashboards and lists. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `string` | – | KpiTile |
| `value` | `string \| number` | – | tabular figures |
| `icon` | `string` | – | Lucide name in a 24px chip |
| `hint` | `string` | – | One muted line, or pass a sparkline/progress in the slot |

**Slots:** `#default` Card body, `#footer` KpiTile: sparkline or progress bar

- Do: 2 columns on phones, 4 on desktop
- Do: kpi class for the rise-in stagger
- Do: Draw a figure that can grow long in FitFigure (P176)
- Don't: More than 4 KPIs in one strip

### App icon and splash

`AppIcon, AppSplash`

| Spec | Value |
| --- | --- |
| Icon | the product mark (BrandMark) on the default brand color; adaptive icon, mark at 46% of the tile, corner 22% |
| Splash | the closed boot curtain: --curtain background, the mark in a 15% tile, "Loading <product>…" |
| Sizes | 512 store · 192 · 96 · 48 launcher |
| Variants | icon, splash |
| Used in | The phone app only (P55). The splash, the first frame and the web view's first paint are one picture. |

### Product loader

`src/components/app/ProductLoader.vue`

| Spec | Value |
| --- | --- |
| Into and out of the app | PRODUCT.loader.page: an inline SVG on a square grid, at 56px in place of the ring and mark tile (P8, P180) |
| First load | PRODUCT.loader.boot (else page): the boot curtain and the phone splash (P55), up to 150px wide |
| Color | currentColor (the curtain text) and its opacities; cut-outs in var(--cut) (the curtain); nothing else, so P41/P46 contrast holds for any brand color |
| Motion | CSS inside the SVG only, since the boot curtain is plain HTML before the app runs; stopped under reduced motion |
| Not for | buttons, Refresh and inline saves: they keep LoaderCircle |
| Variants | page · boot · none set (the ring) |
| Used in | Page curtain, boot curtain and phone splash (P114) |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `kind` | `'page' \| 'boot'` | `'page'` | page = page change; boot = first load and phone splash (falls back to page) |
| `size` | `number` | `56` | Pixel width; a page loader is square |

- Do: Put it only on the curtain color: the boot curtain, the page curtain, the phone splash
- Do: Draw in currentColor and cut details out with var(--cut); carry motion as CSS inside the SVG
- Don't: Use it in buttons, Refresh or inline saves (they keep LoaderCircle)
- Don't: Add colors, images or script to the SVG

## Navigation

### Tabs

`src/components/ui/tabs (app DetailsTabs for records)`

| Spec | Value |
| --- | --- |
| Track | 36px, muted fill, 4px padding, rounded-lg |
| Trigger | 12px x, 4px y, 14px / 500, active = background + shadow |
| Count | 11px pill inside the trigger |
| Keys | ← → Home End move and open; only the open tab is in the Tab order (P101) |
| Overflow | scrolls sideways with faded edges; the open tab scrolls into view; More lists every tab |
| Variants | inline, full width (phone header row) |
| Used in | Builder tabs, results sub-tabs, roles detail, status filters. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `string` | – | v-model; details pages bind it to ?tab= |
| `items` | `{ value, label, count? }[]` | – |  |
| `full` | `boolean` | `false` | Stretch to full width |

**Emits:** `update:modelValue` (string)

- Do: ← → Home End move and open (P101); only the open tab is in the Tab order
- Do: Let the strip scroll and show More when the tabs don't fit (built in)
- Do: Quick-filter tabs sync with the Filters dialog
- Don't: Nested routes for tabs
- Don't: Curtain transition between tabs
- Don't: Wrap tabs onto two lines

### Sidebar item

`src/components/ui/sidebar + app SideNav`

| Spec | Value |
| --- | --- |
| Width | 240px expanded, 64px rail |
| Item | 36px tall, 10px x, 10px icon gap, icon 16px; sub-item 32px |
| Active | accent fill + 500 weight |
| Group label | 11px / 600 uppercase, 16px above |
| Variants | link, dropdown (accordion), panel (push), section, rail + flyout |
| Used in | Main navigation, configured in Menu Management. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `menus` | `Menu[] from GET /menus/list` | – | Database-driven |
| `collapsed` | `boolean` | `false` | 64px rail with flyouts |

- Do: One permission per child; parent shows if any child does (D8)
- Don't: Hard-coded menu items

### Record link

`src/components/app/RecordLink.vue`

| Spec | Value |
| --- | --- |
| Look | primary text, PanelTop 13px ("Open …"; PanelRightOpen "Preview …" for the sheet), underline on hover |
| Flow (P149) | an inline link, its icon inline and kept with the first word: a long name wraps word by word inside a sentence; a 32px tap area from padding with a matching negative margin |
| Click | plain: the record's details page in a record dialog, on Overview or the link's tab (P111); a module with no page: its preview in the side sheet with View full page · modifier or middle: new tab |
| Address | a real href #/{path}/{id}; View full page keeps ?tab= and stamps ?back= |
| No permission | plain text + lock, the reason in the tooltip |
| Empty / deleted / missing | – · label struck through + Deleted · No longer exists |
| Variants | link (dialog) · link (sheet, no page) · no permission · deleted · missing · empty |
| Used in | Location parent, approval request location; every foreign key on every page |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `module` | `ModuleKey` | – | A registered module key (defineModule); a typo fails the type check |
| `id` | `string` | – | The related record's uuid |
| `label` | `string` | `the registry's find()` | The label the API sent with the row ({ uuid, label, sub, deleted }) |
| `deleted` | `boolean` | `false` | Soft-deleted: label struck through, Deleted badge, read-only preview |
| `tab` | `string` | `'overview'` | The tab the record dialog opens on (P101, P111), and the one Open full page opens |

- Do: Use it for every value that points at another record: list cells, overview fields, child rows, activity lines (P85)
- Do: Let a plain click open the record's details page in the record dialog (P111); declare page in defineModule so it can
- Do: Let a modifier or middle click open the full page in a new tab
- Do: Show the reason when the user cannot open it
- Do: Let it flow as text: an inline link with its icon inline, keeping a 32px tap area (P149)
- Don't: Show a related record as plain text or a raw id
- Don't: Keep a hand-made map of routes for links; register the module with defineModule
- Don't: Open a summary that is not the module's own page (or, for a module with no page, its own preview)

### Core module page

`app DetailsPanelHeader, DetailsTabs, RelatedRecordLink, ActivityHistoryCard, DeleteRecordModal`

| Spec | Value |
| --- | --- |
| Header | breadcrumb · icon tile 44px · title 24px · code + type + status |
| Buttons | Refresh · Edit · primary action · More (⋮); delete lives in More |
| Tabs | Overview first, History last; state in ?tab= |
| Overview | icon + label + value grids in cards; Timeline card with created/updated and by whom |
| Related | link opens the target panel in a sheet with View full page |
| Delete | dependency check, then type YES |
| Variants | full page · embedded preview |
| Used in | Locations (reference), every core module |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `loading` | `boolean` | – | Header |
| `embedded` | `boolean` | `false` | Preview mode: View full page, no back |
| `tabs` | `{ key, label }[]` | – | Overview first, History last |
| `endpoint` | `string` | – | ActivityHistoryCard: /{module}/{uuid}/activity |
| `nameField` | `string` | `'name'` | DeleteRecordModal |

**Emits:** `refresh`, `update:activeTab` (string), `navigate` (RouteLocation)

**Slots:** `#icon`, `#title`, `#actions` Only Edit is promoted, `#more-menu` Delete and rare actions; menu hides when empty

- Do: Back = ?back= else list
- Do: Terminal-state banner explains missing actions
- Do: Delete = check, then type YES
- Don't: router.back()
- Don't: Raw ids for related records

### Top-bar search

`app HeaderSearch + SEARCH_SCOPE map + GET /search`

| Spec | Value |
| --- | --- |
| Box | max 384px, 36px, scope chip on the right (Forms, Users…) |
| List mode | filters the list in place; strip shows the match count + Search everywhere |
| Parent mode | details pages: top matches of the parent module |
| Global | Dashboard: groups of 5 with See all |
| Phone | icon → full-width bar; global results full screen |
| Keys | ↑ ↓ Enter Esc, Ctrl/⌘K |
| Variants | list · parent · global · phone |
| Used in | Top bar on every searchable page |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `phone` | `boolean` | `false` | Full-width bar variant |

- Do: Register each list route in SEARCH_SCOPE (mode list | parent | global)
- Do: List pages read the search from the route and report the match count
- Don't: A second search box inside a list page
- Don't: Global search outside the Dashboard (offer 'Search everywhere' instead)

### Organization switcher

`app OrgSwitcher`

| Spec | Value |
| --- | --- |
| Trigger | avatar 32px, name 14/600, role · address 12px |
| Popover | 288px, portalled, opens right of the rail when collapsed |
| Row | avatar, name, role · form count, check or ⌥n shortcut |
| Footer | Create organization |
| Variants | expanded · rail |
| Used in | Sidebar top |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `collapsed` | `boolean` | `false` | Rail: opens to the right |

- Do: Portalled popover (D9)
- Do: Alt+1…9 shortcuts
- Do: Switch plays the curtain and resets search
- Don't: Absolute positioning inside the sidebar

## Overlays

### DropdownMenu

`src/components/ui/dropdown-menu`

| Spec | Value |
| --- | --- |
| Content | portal, min-width 13rem, 4px padding, rounded-md, shadow-md, collisionPadding 8 |
| Item | 8px x · 6px y, 14px, icon 16px at 70% |
| Label | 14px / 600 |
| Motion | 120ms pop |
| Variants | items, checked items, destructive item, separator, label |
| Used in | Row actions (⋮), theme, user menu, create menu. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `items` | `{ id, label, icon?, destructive?, checked?, separator?, disabled?, hint? }[]` | – | App wrapper; raw shadcn parts allowed for custom content. hint: a muted line under an item that says why it is disabled (P168) |
| `align` | `'start' \| 'end'` | `'end'` |  |
| `label` | `string` | – | Optional heading |

**Emits:** `select` (item)

**Slots:** `#trigger` The button that opens it

- Do: Portalled; never absolute inside scroll containers (D9)
- Do: Destructive items last, after a separator
- Don't: Primary actions only reachable from a menu

### Dialog · Sheet

`src/components/app-dialog (AppDialog), ui/sheet`

| Spec | Value |
| --- | --- |
| Dialog | max-width 512px, 24px padding, 16px gap, rounded-xl (bottom sheet on phones), max-height 100dvh − 2rem, scrolls |
| Overlay | black 70% |
| Sheet | right: full width → 512px; left (nav): 300px; 220ms slide |
| Footer | buttons right-aligned; stacked reversed on phones |
| Variants | confirm, form, destructive confirm; sheet right/left |
| Used in | Publish, grant access, gear popup, response detail, the sidebar on a phone. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` | `false` | Owned by the modal host when opened with useModal() |
| `title` | `string` | – | Required |
| `description` | `string` | – | Falls back to an sr-only copy of the title |
| `size` | `'sm' \| 'md' \| 'lg' \| '3xl'` | `'md'` |  |
| `side` | `'right' \| 'left'` | `'right'` | Sheet |

**Emits:** `update:open` (boolean)

**Slots:** `#default` Body, `#footer` Cancel left, primary right

- Do: Open with useModal().openModal(Component, props)
- Do: Bottom sheet on phones
- Do: Escape closes only the top-most dialog or sheet, and only when no popover inside it consumed the key first
- Don't: Local ref(false) + static instance
- Don't: Dialog without a title/description

### AppDialog · Record dialog

`src/app/dialogs/AppDialog.vue, DialogStack.vue, openDialog.ts, openForm.ts, openRecord.ts, linkTo.ts, changes.ts, useDialogFooter.ts; src/components/app/RecordTabView.vue`

| Spec | Value |
| --- | --- |
| Sizes | sm 420 · md 560 · lg 760 · xl 1100 · full; from what it holds, never from depth |
| Header | module · title · ⤢ Full screen (remembered) · the record's tabs; a trail of the dialogs below |
| Footer | Close · Open full page (left) · status · actions (right, main furthest right, More) |
| Closing | only the footer, Esc or Back, top dialog first; no ×; outside clicks do nothing |
| Forms (P100) | openForm(module, { prefill, lock, hide, disable, title, after }); useDialogFooter; a changed form keeps its draft when it closes |
| As a page (P174) | defineForm({ opens: 'page', width, bare }): openForm goes to /invoices/create instead of the dialog, with the settings in the address; from a picker still a dialog |
| Link | ?open=locations/ARU-01/users keeps the stack; ?form=locations.create&lock[parent]=… keeps a form |
| Variants | record · confirm · form · info |
| Used in | Requests (Its users), Locations (parent) |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `kind` | `'confirm' \| 'form' \| 'record' \| 'info'` | `'form'` | A preset: size, full screen, footer |
| `title` | `string` | – |  |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `from kind` | From what it holds, never from how deep it is |
| `fullscreen` | `boolean` | `from kind` | Shows ⤢; the choice is remembered per kind of dialog |
| `fullPage` | `(d) => void` | – | Where Open full page goes; without it the button is hidden |
| `actions` | `{ label, run, primary?, danger?, keepOpen? }[]` | – | Right of the footer; main furthest right, one more beside it, the rest under More |
| `status` | `string` | – | Middle of the footer |
| `beforeClose` | `(d) => Promise<boolean \| void>` | – | Runs on every close; false keeps it open (P100: a form saves its draft here) |
| `confirmText` | `string` | – | A word to type before the main action works |

- Do: Open another record's tab with RecordLink tab= or openRecord(module, id, tab?)
- Do: Let dialogs stack; close the top one with Close, Esc or Back
- Do: Give each dialog the size its content needs
- Do: Open forms with openForm('locations.create', ctx), on top of whatever is open (P169) and give their buttons to the host with useDialogFooter
- Do: Declare opens: 'page' on a document with lines or a long form (P174); callers still use openForm
- Do: Save the draft before a changed form closes (keepDraftOnClose)
- Do: Build links to a form or a record with linkTo({ form, … }) or linkTo({ record, id, tab }): P100's ?form= and P101's ?open= (P169)
- Do: After a save, create, edit, delete or restore call announceChange({ module, id, change }); open lists, pages, record dialogs and pickers listen with onChange(module, handler) and refresh quietly (P169)
- Don't: Add a corner × or close on an outside click
- Don't: Shrink a dialog because it is deeper in the stack
- Don't: Build a dialog without AppDialog
- Don't: Draw buttons inside a form: the footer or the page's save bar has them
- Don't: Trust a locked or hidden field from the browser: the server checks it
- Don't: Ask the user to press Refresh after a dialog on top saved; overwrite an open form's values because its record changed (P169)

## Feedback

### Tooltip · Toast

`src/components/ui/tooltip, vue-sonner`

| Spec | Value |
| --- | --- |
| Tooltip | primary fill, 12px text, 12px x · 6px y, 300ms delay, portal |
| Toast | max-width 384px, 14px padding, title 14px/500, description 12px, icon 16px, 3.4s |
| Position | toasts bottom-center on phones, bottom-right from lg |
| Variants | default, danger (timer) |
| Used in | Icon buttons, confirmations after every action. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `content` | `string` | – | Tooltip text |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | Pick a side that stays on screen |

**Slots:** `#default` Trigger

- Do: Tooltip on every icon-only button
- Do: Toast: title + optional one-line description + icon
- Don't: Essential information only in a tooltip
- Don't: Toasts for errors that need action (use inline errors)

### Empty · Skeleton · No access

`app EmptyState, ui/skeleton, app NoAccessPage`

| Spec | Value |
| --- | --- |
| Empty | dashed border, 40–56px y padding, 48px icon circle, title 18px/600, one primary action |
| Skeleton | muted/70 fill, pulse, same radius as the real element |
| No access | lock circle, names the missing permission, Request access |
| Variants | empty list, filtered empty, loading, 403 |
| Used in | New organization, search with no results, org switching, hidden pages. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `icon` | `string` | – | size-6, muted 60% |
| `title` | `string` | – | Specific: 'No forms match.' |
| `action` | `{ label, onClick }` | – | Only when it is not already in the toolbar |

- Do: Lighter empty state inside details sub-lists (text only)
- Don't: 'No data.'
- Don't: A second New button

### Drafts

`composables/useFormDraft + app DraftBanner, DraftStatus, MyDraftsSheet`

| Spec | Value |
| --- | --- |
| Autosave | 4s after the last change, to the server |
| Footer | Saving… / Draft saved 12:41 / Unsaved changes + Save draft |
| Create | "You have 2 drafts" → picker: Resume, Delete |
| Edit | warning banner: unsaved changes from 2 hours ago · Discard · Restore |
| Never | secrets, one-shot dialogs, wizards |
| Variants | create · edit |
| Used in | New location, location details; every create/edit form |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `draft` | `FormDraft` | – | Return value of useFormDraft({ module, uuid?, getPayload, applyPayload, exclude }) |

- Do: arm() after the form is hydrated
- Do: flush() on every close that is not a save
- Do: discardOnSuccess() on save
- Do: DraftBanner at the top of the form, DraftStatus next to Cancel
- Don't: Drafts in wizards or one-shot dialogs
- Don't: Store passwords, tokens or OTPs

### Job progress · Job page

`src/components/app/JobProgress.vue, src/app/jobs/JobPage.vue`

| Spec | Value |
| --- | --- |
| Start | the button starts a job; toast "Export started · We'll let you know" |
| Progress | 8px bar with the percent; "You can leave this page" |
| Done | file card (name, rows, size, days kept) + Download + the first rows |
| Failed | plain-words summary, then one line per problem (Row 7 · …) |
| Actions | Run again on done, failed, expired; Cancel while running |
| Import (P152) | imported · updated · skipped · wrong; the rows that did not go in, each with why; Download these rows (the file's own columns + Why) |
| Variants | waiting · running · done · failed · expired · cancelled |
| Used in | My exports and reports, every export, report run and import |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `value` | `number` | `0` | Progress in percent while a job runs |
| `run` | `JobRun` | – | The run shown on the job page (params, status, result, errors) |

- Do: Start any export, report, import or big bulk action as a job and tell the user they can keep working (P95)
- Do: Show what was asked, the result with Download and the first rows, and errors in plain words
- Do: Offer Run again on done, failed and expired runs
- Do: For an import: count imported, updated, skipped and wrong, list the rows that did not go in with why, and give them back with Download these rows (P152)
- Don't: Block the page with a spinner while a file is built
- Don't: Download a large export in the request itself
- Don't: Show a stack trace to the user who started the job

### View as banner

`app ViewAsBanner, ViewAsDialog (user | role)`

| Spec | Value |
| --- | --- |
| Banner | warning tint, 36px, eye icon, who · role · location · read-only, Exit |
| Header | Exit view button stays visible while scrolling |
| Dialog | user list with role and primary location, start location select, audit note |
| Variants | — |
| Used in | Everywhere while viewing as |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `G.viewAs` | `{ kind: 'user' \| 'role', email, name, role, loc }` | – | Global state; 'role' uses a synthetic user that is never listed |

- Do: Two modes: a real user, or a role built from main role + custom role at a location
- Do: Roles page offers 'Preview this role'
- Do: Banner above the header + Exit view in the header
- Do: canEdit()/canManage() return false while active
- Do: Audit every session: who, what was viewed, location, duration
- Don't: Any write, email or OTP while viewing
- Don't: Show the synthetic preview user in lists, counts, pickers or approvers
- Don't: 'Act as' (signing in as someone with write access); not part of the platform (D37)

## Data

### List rows

`app ListRows, ViewPanel, ColumnsPanel (prototype/src/parts_listviews.js) inside ListCard (P40, P173)`

| Spec | Value |
| --- | --- |
| Views | Full table: every column, scrolls inside the card with the header, the name and the actions in sight. Fit table: the columns that fit, the rest behind +N more. Cards: one per record, 300px and up, side by side |
| Start | Cards under 640px, else Fit; useList({ view }) sets another start for one list, the product's listView for all (P179); the user's choice is remembered per list, for phones apart |
| Header | 12px / 500 muted, 36px, sticky; sortable headers clickable |
| Row | comfortable: 14px, 16px x · 8px y, 61px with the line under the name, 56px without. Compact: 13px, one line, 28px (31px with a badge); the line under the name is a column (on a phone in both). Every value has the table's size |
| Numbers | hero 600, right-aligned, tabular; never broken over two lines (P172) |
| +N more | after the line under the name (compact: an arrow before the name); opens under the row, label and value, 210 to 280px columns; many rows can be open |
| Card | 16px padding, 12px apart (phone 10px): icon, name and badges, line, actions; the status at the right of the name, or with a hero on a line of their own (status left, hero right); two labeled lines, then Show N more |
| Flag | a column with flag: true is a notice few rows have: a badge beside the name in every view, never a column, never behind +N more |
| Columns panel | tick to show, drag or arrows to order, the name first and locked, Reset; row height. Once ordered by the user, the last columns go behind +N more first |
| Nothing cut (P170) | no truncate, ellipsis or line clamp; a column goes behind +N more before its text would break; only a text over 420px wraps, and a long name |
| Variants | full · fit · cards · comfortable · compact · a row open · batch · empty |
| Used in | Every list that shows rows: Users, Roles, Locations, Approvals, product modules. Not Logs or Queue (report tables). |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `columns` | `ListColumn[]` | – | key, label, text(row), priority (2 and up; the highest goes behind +N more first), identity? (exactly one), hero? (at most one), status?, fold: 'badge'? (a short code; on a card beside the name), flag? (a notice few rows have: beside the name in every view, never a column), sort? (a list.sorts value), variant?(row), mono?, right?, muted?, indent?(row) for trees (P173) |
| `rows` | `array` | – | From useList() |
| `list` | `useList() object` | – | Header sort, batch mode, the view; useList({ view }) sets where the list starts |
| `rowKey` | `(row) => string` | `r => r.id` |  |
| `baseMeta` | `(row) => string` | `() => ''` | The line under the name (unit, customer, job); in compact rows it is a column |
| `metaLabel` | `string` | `'Details'` | The label of the line under the name where it is a column (compact rows) |
| `clickable` | `boolean` | `true` | false for lists with no record page (Users): no link role |
| `rowClass` | `(row) => string` | `() => ''` | Extra classes per row (dimmed tree matches, inherited rows) |
| `empty` | `string` | `'Nothing matches.'` | Empty-state line when no slot is used |

**Emits:** `open` (row)

**Slots:** `##icon` 40px tile or avatar per row (#icon="{ row }"), `##cell-<key>` A column's cell, wherever it shows: { row, folded }; folded is true under the row and on a card, beside its label, `##actions` Row actions: the last column of a table, the top right of a card, `##card` A module's own card in the Cards view (#card="{ row }")

- Do: One identity column and at most one hero; both always show (P40)
- Do: Give every other column a priority: the highest number goes behind +N more first, and of equal ones the last (P173)
- Do: Make a notice few rows have a flag, not a column (P173)
- Do: Let every text wrap (P170)
- Do: Keep the row height comfortable; compact is the user's choice (P173)
- Do: Check a list in all three views, at 1280, 820 and 390px (P173)
- Don't: Put a value the work depends on only in a column: a user can hide it (P173)
- Don't: Sideways scroll of the page, or of a fit table (P173)
- Don't: The view, the columns or the open rows in the URL
- Don't: An arrow at the end of a row: the whole row opens the record (P172)
- Don't: truncate, an ellipsis or a line clamp anywhere in a ListCard (P170)
- Don't: A second list for phones: the Cards view is the same list (P173)

### Charts

`app ChartCard + views (Bars, Donut, Columns, Rating, Stacked, Heatmap)`

| Spec | Value |
| --- | --- |
| Bars | ≤ 20px thick, 4px rounded end, square at baseline, 700ms grow, 40ms stagger |
| Palette | c1 teal, c2 amber, c3 blue, c4 rose, c5 violet; max 5 then gray "Other" (validated) |
| Text | labels and values in text tokens, never series color |
| Hover | tooltip on every mark; table view always available |
| Variants | bars, donut, columns, 100% stacked, heatmap, rating summary, table |
| Used in | Results summary, sparklines in KPI tiles and form cards. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `view` | `'bars' \| 'donut' \| 'columns' \| 'rating' \| 'stacked' \| 'heatmap'` | – | Defaults per question type (D6) |
| `data` | `{ label, value }[]` | – |  |

**Emits:** `update:view` (string)

- Do: Palette c1–c5 then Other
- Do: Animate in once; respect reduced motion
- Don't: More than 5 colored series
- Don't: Color as the only label

### List toolbar · Filters

`app ListToolbar, FiltersDialog, RefreshButton + useServerTable/useListFilters/useListSort`

| Spec | Value |
| --- | --- |
| Order | Refresh · Filters (n) · Clear n · Sort … grid/list toggle (card grids only) · New |
| Bar | card, 6px padding, rounded-xl; buttons ghost sm |
| Filters | Simple = natural operator; Advanced = operator per field; one request on Apply |
| Chips | one chip per active filter + the search, each removable |
| Phone | icons with counts; dialog becomes a bottom sheet |
| Variants | with quick-filter tabs above · with layout toggle |
| Used in | Card grids: Forms (cards view), Media, Delegations (lists that show rows use List card, P39) |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `list` | `ServerTable & ListFilters & ListSort` | – | The whole composable object, not decomposed props |
| `filterFields[].type` | `'text' \| 'number' \| 'date' \| 'boolean' \| 'select' \| 'select_paginated'` | – | select = short fixed sets (≤ 10, e.g. status); select_paginated = anything that grows (locations, users, forms) and renders a multi API select with its module |

**Slots:** `#default` Right side: grid/list layout toggle for card grids only, Export, Import (only with the module's import block, P152), primary New

- Do: Order: Refresh · Filters (n) · Clear n · Sort
- Do: Filter fields come from the endpoint's filterFields
- Do: Search chip shows when the top-bar search is active
- Do: Location filters include the locations under the chosen ones by default (switch in the dialog); chips say 'and below'
- Don't: Per-page hand-rolled filter dialogs
- Don't: An Export without a backend route, or an Import without an import block
- Don't: Pill or static select filters for locations, users or forms
- Don't: A table/cards toggle: lists that show rows have one mode (P40)

### Document flow · trail

`src/components/app/documents/DocFlow.vue, DocTrail.vue`

| Spec | Value |
| --- | --- |
| Flow | the main road of statuses as steps; done, now, next; a side exit (cancelled, rejected, expired) shows as its status pill |
| Trail | the documents before and after this one, numbered, each a RecordLink; the current one is plain text |
| Where | top of the Overview tab of every document |
| Variants | in progress · ended early |
| Used in | Every document details page |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `workflow` | `string` | – | DocFlow: the P47 workflow key |
| `code` | `string` | – | DocFlow: the current status code |
| `path` | `string[]` | – | DocFlow: the main road of codes |
| `exits` | `string[]` | `[]` | DocFlow: codes that end it early |
| `items` | `{ module, id, label, sub?, current? }[]` | – | DocTrail: the chain, in order |

- Do: Read labels from the workflow lookup (P47), never hard-code them
- Do: Make every trail entry but the current one a RecordLink (P85)
- Don't: Make the flow clickable: actions live in the page header

### List card

`app ListCard + ListRows, ListShare + useList({ scope, query }), registerUrlList`

| Spec | Value |
| --- | --- |
| Rows | toolbar (filters, clear, sort, refresh / View, More, actions; one line, P173) · quick tabs (own scrollable row, only when declared) · search (own row) · chips · summary · header · rows · footer, in that order at every width (P40) |
| Card | one card for controls and rows; rounded-xl, border, shadow-sm |
| View | one panel (P173): Full table, Fit table or Cards, the columns to show and their order, the row height. Shown when the card holds ListRows; see List rows |
| More | by name: Select many rows, Import from a file, Export, Copy link to this view; only what the list has and the user may do |
| Search | own search box when scoped or on page-level tabs; otherwise the top bar (P22) shows as a chip |
| Scoped | parent filter, column and search removed; no Refresh (page header has it); create opens the form with the parent locked |
| Variants | list page · scoped details tab · page-level tab · with summary strip |
| Used in | Roles, Users, Approvals, Locations, Location › Users |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `list` | `useList() object` | – | The whole list object (rows, filters, sort, fields) |
| `tabs` | `{ value, label, count? }[]` | `–` | Quick tabs; counted within the scope |
| `quick` | `string` | `–` | v-model:quick — the active quick tab, kept in sync with the filters by the page |
| `search` | `string \| undefined` | `undefined` | v-model:search — pass a string for the list's own search box (scoped lists, page-level tabs); leave undefined to follow the top-bar search (P22) |
| `placeholder` | `string` | `'Search'` | Own search box placeholder |
| `refresh` | `boolean` | `true` | false inside details tabs: the page header refreshes |

**Emits:** `update:quick` (quick tab picked), `update:search` (own search typed)

**Slots:** `#actions` Right of the toolbar, after View and More: the primary create button. ListShare here adds Import, Export and Copy link to More, `#tools` Extra ghost buttons after Sort (e.g. expand all), `#summary` Optional strip under the chips (e.g. a ledger's before / in / out / after), `#default` ListRows with the module's columns, then the empty state (P40)

- Do: Use it for every list that shows rows, on list pages and in details tabs
- Do: A details tab that shows records = the module's own list with useList({ scope: () => ({ fieldKey: parentId }) }): parent filter, column and search are removed
- Do: Create from a scoped tab opens the normal form with the parent shown as LockedField
- Do: Rows in a tab open the record's preview (P26), not a page change
- Do: Export = CSV of exactly the rows shown, parent in the file name (exportList)
- Do: Register the list with registerUrlList(LS, q, active?) so search, sort, filters and ?tab= are in the link
- Do: Stack: toolbar · quick tabs (own scrollable row, only when declared) · search (own row) · chips · summary · header · rows · footer, at every width (P40)
- Do: Quick tabs above search: coarse to fine
- Don't: A second hand-built table for a tab
- Don't: A removable chip for the parent scope
- Don't: Refresh or a context line inside a details tab
- Don't: Card grids inside the list card (forms, media, delegations keep ListToolbar)
- Don't: Search and tabs sharing a row
- Don't: A second layout for phones: the folded row is the same component

### Batch mode

`src/components/app/list-card/useBatch.ts, BatchBar.vue (ListRows selectable)`

| Spec | Value |
| --- | --- |
| Off | no tick boxes; Select many rows in the More menu (or a long press on a phone) turns it on |
| Bar | Done · count · Tick this page · All N that match · Clear · actions (2 + More; phone: bottom bar) |
| Run | ≤100 at once with done/skipped and why; all that match or more = a job (P95); deletes need YES |
| Waits (P164) | asks: the action's key; while its approval is on the button says Request to …, and the batch is one request, decided as a whole |
| Clears | filters or search change clears the ticks (toast); Esc or Done ends |
| Variants | off · ticked rows · all that match · result |
| Used in | Users, Trash |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `list` | `ListState` | – | The list; useBatch adds list.batch |
| `actions` | `BatchAction[]` | – | { key, label, icon, danger?, typeYes?, can?(row), apply(row) }: the module's bulk actions |
| `usable` | `() => boolean` | – | Whether this user may use any bulk action here |

- Do: Keep tick boxes hidden until Batch is pressed
- Do: Send All that match as the filter
- Do: Show what was skipped and why
- Don't: Show tick boxes on a list by default
- Don't: Send thousands of ids
- Don't: Fail the whole batch for one row

### Import wizard

`src/components/app/import/ImportWizard.vue, openImport(spec); ListShare importSpec`

| Spec | Value |
| --- | --- |
| Opens | Import in the list's More menu, only with the module's import block and its import permission (Users.import); an AppDialog (lg) with Cancel · Back · Next |
| Upload | CSV (UTF-8, comma or semicolon) or Excel's first sheet; 10,000 rows and 10 MB (import_rows_limit), refused with the count; Template: the fields as headers, required marked, an example row, a sheet of choices |
| Map | a select per column (Don't import included); matched by label in either language or key, case and spaces ignored; a required field unmapped blocks Next; the last mapping is kept per user and module |
| Values | each reference or choice value that names no one record, once, with its row count; pick what it means or leave it; a name that matches two is listed, never guessed |
| Check | a dry run: new · already exist · wrong, the wrong rows one by one; If it exists: Skip it / Update it (only with a match field); If a row is wrong: Import nothing / Skip it |
| Scoped | from a scoped list the scope's fields are fixed (shown locked) and their columns not offered |
| Then | Import starts a job (P95): its page counts imported, updated, skipped, wrong and gives the rows back with a Why column |
| Waits (P164) | while creating (or changing) its records waits for approval, the last button says Request to import, and the file is one request; the job starts once it is approved |
| Variants | upload · map · values · check · refused file · scoped |
| Used in | Users, Location › Users |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `importSpec` | `ImportSpec` | – | On ListShare: the module's import block (fields, match, fixed); without it there is no Import |
| `spec.fields` | `{ key, label, required?, by?, choices? }[]` | – | What a file may fill; a reference says what a cell may name it by (by), a choice lists its values |
| `spec.match` | `string[]` | `[]` | The fields that find a record that exists; without one mapped, If it exists is not offered |
| `spec.fixed` | `{ [key]: { value, label } }` | – | From a scoped list: every row gets these and their columns are not offered (as P100 locks a form) |
| `dialog` | `AppDialog` | – | The dialog it is opened in; the wizard sets its footer (Back, Next, Import) |

- Do: Show Import only when the module declares an import block and the user holds its import permission (Users.import)
- Do: Refuse a file over the row or size limit at Upload, with its count
- Do: Match headers by label (either language) or key, ignoring case and spaces; remember the last mapping per user and module
- Do: List each unresolved value once with its row count; leave the choice to the user
- Do: Run the check as a dry run, then start the import as a job with the two choices in what was asked
- Do: Send each row through the module's own create or edit service
- Don't: Guess a name that matches two records
- Don't: Write a blank cell over a value when updating
- Don't: Offer a scoped list's fixed fields as columns
- Don't: Import in the request itself, or say rows were imported when none were

### Report table · Chart builder

`src/components/app/ReportTable.vue, ReportPanel.vue, ChartBuilder.vue, Chart.vue (inside ListCard)`

| Spec | Value |
| --- | --- |
| Page | a list page: the chart, then the table; Filters · Sort · Refresh … Export (the table's files, then the chart's); quick tabs, search, chips |
| Panel (P185) | behind Chart and table: Chart · Table · Saved views; beside the report, 340px, from 1024px and in view while the page scrolls; from the bottom, the page not dimmed, below |
| Table | scrolls both ways in its card; header, pinned columns and totals row stay put |
| Totals | row under the table for the rows shown · strip at the top for every filtered row (server) |
| Group, Columns | in the panel's Table part: group by one field (only the subtotals), a chip when on; show, order, pin, total per number column |
| Chart | Highcharts: column, bar, line, area, pie, scatter, number; X, measures, series, top N; a line above it says what it shows |
| Saved views | Save appears when anything a view keeps has changed; another user's view is never overwritten |
| Exports | table: Excel, CSV, PDF as a job · chart: PNG, SVG, PDF, data in the browser |
| Variants | paged · all rows · grouped · strip on |
| Used in | Reports |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `report` | `ReportDef` | – | The definition: fields, views, quick (the quick-tab field, or { key, values }) and sorts ([{ value, label, get }]); P109 |
| `view` | `ReportView` | – | Filters, columns, pins, groupBy, totals, chart |
| `rows` | `Row[]` | – | The page of rows (or all rows) |
| `aggregate` | `Record<string, number>` | – | Totals of every filtered row, from GET /reports/{id}/aggregate |

**Emits:** `update:view` (the user changed columns, pins, grouping, totals or the chart), `export` (format: xlsx · csv · pdf, starts a job (P95))

- Do: Keep the header row, pinned columns and totals row fixed while the table scrolls both ways
- Do: Take totals of every filtered row from the server
- Do: Use Highcharts only, loaded on report pages, with the kit's chart colors
- Do: Take the quick tabs and sorts from the report's definition (P109)
- Don't: Total only the page and call it the total
- Don't: Build table exports in the browser
- Don't: Add a second chart library
- Don't: Name a report's field in the viewer (P109)
- Don't: Put the chart's or the table's settings on the page, or in a dialog over it (P185)

### Approval steps

`app ApprovalSteps, ApprovalActions`

| Spec | Value |
| --- | --- |
| Step | 32px state circle (done teal, waiting amber, rejected red), name 14/500, rule 12px muted |
| Approvers | chips with initials + why (role at which location) |
| Escalation | amber chip when nobody holds the role at the location chain |
| Decision | tinted card: who, decision, delegated-by note, quoted comment |
| Compact | row dots, 20×6px each |
| Variants | full timeline · compact dots |
| Used in | Approvals inbox and request page |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `request` | `Request` | – | With steps, approvals and the resolved approvers |
| `compact` | `boolean` | `false` | List-row variant: dots only |

**Emits:** `approve` (comment), `reject` (reason (required))

- Do: Show who can act on the current step and why (role at which location)
- Do: Rejection needs a reason
- Do: Acting under a delegation is labelled
- Don't: Let a requester approve their own request

## Help

### Help · How do I…

`src/components/app/HelpArticle.vue, HowDoI.vue; src/modules/help/pages/HelpPage.vue, HelpArticlePage.vue`

| Spec | Value |
| --- | --- |
| Articles | Markdown in docs/help/articles/<lang>/, one per task, grouped by module |
| Pictures | tools/help/build.js draws ①②③ on the named elements; desktop light + phone dark; legend under each |
| In the app | Help and guides (sidebar foot) · How do I… (top bar, every screen) · #/help/<id> |
| Checks | a missing marker fails the build; a screen change carries its articles (check.sh) |
| Pictures out of date (P171) | shots/index.json records each picture's route, app, sources fingerprint, the article's steps and markers, and commit; --check lists stale and missing pictures, never fails on them; --shots --only-stale retakes them in a Help pictures pull request, --only <article>, --only <article>-<number> or --module <name> just those; a changed shared part lists none, one line says so; a missing one shows "The picture for this step is coming." |
| Variants | list · search · article · sheet |
| Used in | Help |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `article` | `HelpArticle` | – | From help.json: id, title, module, who, screens, related, html |
| `route` | `string` | `the current route` | How do I… lists the articles whose screens include it |

**Emits:** `open` (an article id)

- Do: Show the phone picture on a phone and the desktop picture on wider screens
- Do: Put a legend under each picture with the same numbers as the text
- Do: Offer How do I… in the top bar on every screen
- Don't: Draw markers by hand or edit help.json: write the article and run tools/help/build.js
- Don't: Point a marker at a position instead of a named element

## Phone

### Phone foundations

`phone/ui/src/app/ (--sa-*, lifecycle, network, backstack)`

| Spec | Value |
| --- | --- |
| Width | designed at 390; checked at 360, 390, 768 and 1280. The layout is the web shell’s: the phone shows its own header and sheets below 640px |
| Lists (P170) | the phone app’s list rows never cut text: the name, the sub line, badges and amounts wrap, a long word breaks; no truncate or line clamp in a row (a notification or a guide’s summary shows whole); nothing scrolls sideways. A picture grid’s caption (PhotoGrid, the Till’s tiles) wraps like a row. Bars keep one line: the top bar’s title, a sheet’s title, cut with “…” |
| Header (P56) | below 640px only the menu, the title, search and the avatar; Notifications, View as and the theme live in the avatar menu, with a dot on the avatar when something is unread |
| Safe areas (P62) | one contract: --sa-top / -bottom / -left / -right = the injected inset in px, env(safe-area-inset-*) behind it. Everything fixed to an edge adds its inset: header, bottom bar, sheets, toasts |
| Keyboard (P62) | the view shrinks (100dvh); the focused field is scrolled to about 30% from the top after 300 ms; the primary action sits in a BottomBar above the keyboard |
| Layers (P61) | content 0 · header 30 · dialogs and sheets 50 · toasts 60 · action sheet 96 · back hint 100 · scan 108 · update required 110 · session ended 111 · lock 112 · curtain 120. Back closes the top one first |
| Touch | phone pieces: 48px buttons, 52px rows, 56px keypad keys. The web shell’s controls keep the sizes they are drawn at |
| Motion | short fades and rises (120 ms); nothing depends on a gesture; no pull to refresh (an explicit Refresh and the refresh on return, P58); reduced motion removes the movement |
| Variants | header · safe areas · keyboard · layers |
| Used in | Every screen on a phone. |

- Do: Add the safe-area inset to everything fixed to an edge
- Do: Use 100dvh and a BottomBar so the action rides above the keyboard
- Do: Let Back close the top layer first (layers table above)
- Do: Keep the phone header to the menu, title, search and avatar
- Don't: Hide a feature behind a gesture only
- Don't: Add pull to refresh (use Refresh and refresh on return)
- Don't: Use position: fixed for something that must clear the keyboard without a BottomBar
- Don't: Send Cache-Control request headers from the web view (CORS preflight): bust with a query parameter

### Lock screen

`src/components/app/phone-app/LockScreen.vue`

| Spec | Value |
| --- | --- |
| When | the owner turned the lock on and the app was away longer than her setting (default 5 minutes), or it was killed |
| Look | full screen over everything (layer 112): the mark in a 56px tile, "<Product> is locked", one line of help |
| Fingerprint | primary 48px button; "Use PIN instead" below it |
| PIN | 4 dots and a 3×4 keypad, 48px keys; wrong PIN shakes once and clears; five wrong PINs sign out |
| Always | Sign out as a small link at the bottom; unlocking returns to the same screen with its state |
| Sign out | clears drafts and caches of this phone (P57) |
| Variants | fingerprint · PIN |
| Used in | The whole app, when the lock is on. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `mode` | `'bio' \| 'pin'` | `'bio'` | Which way it opens; the user can switch |
| `inline` | `boolean` | `false` | Prototype/demo only: draw inside a phone mock instead of over the page |

**Emits:** `unlock`

- Do: Return to the same screen with its state after unlocking
- Do: Offer Sign out on the lock screen itself
- Do: Wipe drafts and caches on sign out
- Don't: Lock while the system installer, a share sheet or a call is up (the app is only away)
- Don't: Keep the PIN anywhere but the secure store (hashed)
- Don't: Show business data behind a translucent lock

### Session ended

`src/components/app/phone-app/SessionExpired.vue`

| Spec | Value |
| --- | --- |
| When | the server answered 401: the session ended. Never for a lost signal (that is P59) |
| Look | full screen (layer 111): lock icon on a warning tint, "You were signed out", why, one 48px button |
| Promise | what was open (drafts) is kept on the phone for this account and comes back after signing in |
| After | Sign in again opens the sign-in screen; the user lands where they were |
| Variants | one state |
| Used in | Any screen, when the session ends. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `inline` | `boolean` | `false` | Prototype/demo only |

**Emits:** `signin`

- Do: Show it only for a 401 (the server ended the session)
- Do: Say that what was open is kept for this account
- Don't: Show it for no signal (P51, P59) or a failed request
- Don't: Clear drafts when it appears

### Permission ask

`src/components/app/phone-app/PermissionAsk.vue (PermissionCard)`

| Spec | Value |
| --- | --- |
| When | at the moment of need (Scan asks for the camera), never at start; the reason comes first |
| Card | 48px icon circle, title, why, a muted line "Without it …" saying what still works, then Allow and Not now (48px) |
| Asked | Allow opens Android’s own prompt; the app never blocks on it and a denial never throws |
| Denied for good | warning icon, "<Thing> is off for <Product>", "Android will not ask again", Open Settings; the feature offers its fallback (type the code, share as text) |
| Kinds | camera · Bluetooth · notifications (and Install unknown apps, with the updater) |
| Variants | ask · denied for good |
| Used in | Scan, photo, printing, notifications, the updater. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `kind` | `'camera' \| 'bluetooth' \| 'notifications'` | `'camera'` | Which permission |
| `state` | `'ask' \| 'forever'` | `'ask'` | forever = Android will not ask again |

**Emits:** `allow`, `later`, `settings`

- Do: Ask at the moment of need, with the reason first
- Do: Say what still works without it
- Do: Offer the fallback (type the code, share as text)
- Don't: Ask at start
- Don't: Block the screen on the answer or throw on a denial
- Don't: Ask again in the same session after Not now

### Action sheet

`src/components/app/phone-app/ActionSheet.vue`

| Spec | Value |
| --- | --- |
| Use | the actions a phone has that a desktop does not: call, WhatsApp, SMS, copy, share |
| Look | bottom sheet, rounded top 16px, handle, title and a sub line (the number), rows 52px with a 36px icon tile, hint on the right, Cancel last (outline, 44px) |
| Behavior | tap an action opens the other app (tel:, wa.me, sms:) and the app expects to come back (P58); Back and a tap outside close it |
| Safe area | bottom padding adds --sa-bottom |
| Where | a customer’s number anywhere it is shown, and Share on a receipt |
| Variants | call · WhatsApp · SMS · copy |
| Used in | Customers, receipts, suppliers. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `open` | `boolean` | `false` | v-model:open |
| `title` | `string` | – | The customer, user or thing (the customer’s name) |
| `sub` | `string` | – | A second line (the number) |
| `actions` | `{ id, icon, label, hint? }[]` | `[]` | Rows, in order |
| `inline` | `boolean` | `false` | Prototype/demo only |

**Emits:** `update:open` (boolean), `pick` ({ id })

- Do: Open tel:, wa.me and sms: links through the system, then expect to come back (P58)
- Do: Put Cancel last
- Do: Add --sa-bottom to the bottom padding
- Don't: More than six rows
- Don't: Put a destructive action here without confirmation

### Scan view

`src/components/app/phone-app/ScanView.vue`

| Spec | Value |
| --- | --- |
| Look | black, full screen (layer 108): close 40px round, title, light toggle; a 17rem × 9rem frame with four white corners and a primary line |
| Reading | reads by itself; a beep and a short vibration on each code; the same code twice in a second counts once |
| Several | stays open; the button says "Done · 3 scanned" |
| Always | Type the code instead (no permission, a worn label); denied camera goes to the Permission ask first |
| Back | closes the view and ends the scan; nothing is added |
| Variants | one · several |
| Used in | The till, receiving stock, counting. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `mode` | `'single' \| 'multi'` | `'single'` | multi stays open and counts |
| `count` | `number` | `0` | Codes read so far (multi) |
| `inline` | `boolean` | `false` | Prototype/demo only |

**Emits:** `close`, `type`, `done`

- Do: Ask for the camera first (Permission ask)
- Do: Always offer Type the code instead
- Do: Beep and vibrate once per code; count a repeat within a second once
- Don't: Keep the camera open in the background
- Don't: Size photos above 1280px before they cross the bridge (large base64 never arrives)

### Printer picker

`src/components/app/phone-app/PrinterPicker.vue (PrinterCard)`

| Spec | Value |
| --- | --- |
| Printers | only those paired in Android’s Bluetooth settings (no discovery); name and address; "Last used" badge |
| Choice | one radio row, 56px; Remember this printer (default on) keeps it for the next receipt |
| Actions | Test print (outline) and Use this printer (primary), 48px |
| Nothing paired | dashed empty state: "Pair it in Android’s Bluetooth settings first" and Open Bluetooth settings |
| Bluetooth off | same state, with Turn Bluetooth on |
| A failed print | says what to do (reconnect, switch the printer on) and retries once |
| Variants | list · none paired · Bluetooth off |
| Used in | Receipts, delivery notes. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `state` | `'list' \| 'none' \| 'off'` | `'list'` | list of paired printers, none paired, Bluetooth off |

**Emits:** `use` ({ id, remember }), `test`, `settings`

- Do: List only printers paired in Android
- Do: Remember the choice by default
- Do: Say what to do when it fails and retry once
- Don't: Connect to the first bonded device without asking
- Don't: Print without a connected printer

### Freshness stamp

`src/components/app/phone-app/StaleStamp.vue`

| Spec | Value |
| --- | --- |
| Fresh | a green dot and "Updated just now" after a return from the background or when the signal comes back, with Refresh |
| Offline | an amber dot and "Offline · showing data from 3 min ago": the page keeps its figures (P51 banner above it) |
| Refresh | 40px tap area; the page also refreshes by itself on return |
| Where | under the page header of pages that show figures (Home, lists) |
| Variants | fresh · offline |
| Used in | Home and list pages. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `ago` | `string` | `'just now'` | How old the data is |
| `offline` | `boolean` | `false` | Amber, "Offline · showing data from …" |

**Emits:** `refresh`

- Do: Refresh by itself on return from the background
- Do: Keep the figures on screen when offline
- Don't: Show empty lists or zero totals when a request got no answer (P51)

### Bottom bar

`src/components/app/phone-app/BottomBar.vue`

| Spec | Value |
| --- | --- |
| Use | the primary action of a form or the lines of a document: it stays on screen above the keyboard and the gesture bar |
| Look | sticky at the bottom, top border, blurred background, optional one-line note (the total), padding adds --sa-bottom |
| Buttons | 48px; Cancel left (outline), primary right (one primary) |
| Keyboard | the view shrinks, so the bar rides above the keyboard; it never hides the focused field |
| Variants | with a note · without |
| Used in | Forms, the lines of a document. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `note` | `string` | – | One line above the buttons (the total) |

**Slots:** `#default` The buttons: Cancel left, primary right

- Do: One primary 48px button
- Do: Add --sa-bottom to the padding
- Don't: Use position: fixed (it would not ride above the keyboard)
- Don't: Two primary buttons

### No connection

`src/components/app/states/ConnectionNotice.vue`

| Spec | Value |
| --- | --- |
| Page | a page that never got an answer: wifi-off icon in a 48px circle, "No connection", help, Try again; the page opens by itself when the signal is back |
| Banner | a page that had loaded: a muted note above its figures, "What you see may be out of date, and nothing can be saved until it is back", Try again |
| Source | the phone’s network state and any request that got no answer; a 401 or a 500 is not this |
| With it | the freshness stamp says how old the figures are; reads retry on return, writes are not queued |
| Variants | page · banner |
| Used in | Every page, in the app. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `variant` | `'page' \| 'banner'` | `'page'` | page = never loaded; banner = loaded, figures kept |

- Do: Drive it from the phone’s network state and calls that got no answer
- Do: Keep a loaded page’s figures on screen
- Don't: Show it for a 401 or a 500
- Don't: Queue writes behind it

### App updates

`src/components/app/phone-app/AppUpdateBanner.vue, AppUpdateRequired.vue`

| Spec | Value |
| --- | --- |
| Banner | below latest: a primary-tinted note above the page, "A new version of <Product> is ready", Later (hides it until the next version) and Update |
| Required | below minimum: full screen (layer 110), the mark in a 56px tile, "Update <Product> to keep going", one 48px Update now, both versions; nothing else is reachable and Back does nothing |
| Compare | the installed integer version code from the package; the server’s latest and minimum; never a cached answer (?_= and no-store) |
| Update | opens the download page; a resumable, SHA-256 checked download installs over the old app and keeps the session |
| Variants | banner · required |
| Used in | Home, any screen when required. |

- Do: Compare the installed integer version code
- Do: Ask with a fresh query; the server says no-store
- Don't: Let Back leave the required screen
- Don't: Trust a cached /app/version answer

### Back key hint

`src/components/app/phone-app/AppBackHint.vue`

| Spec | Value |
| --- | --- |
| Where | first screen: no layer open, no history behind, nothing above it in the module |
| Look | a dark pill, "Press back again to leave", 24px above the bottom, layer 100, for 2 seconds |
| Second press | inside 2 seconds sends the app to the background (not a kill) |
| Order | scan view, action sheet, dialog or sheet, menu or sidebar, picker, history, then this; forced screens swallow Back |
| Variants | one state |
| Used in | The first screen of the app. |

- Do: Close the top layer before showing it
- Don't: Show it on a forced screen

### Swipe row (P120)

`phone/ui/src/components/SwipeRow.vue`

| Spec | Value |
| --- | --- |
| Sides | one per side, { label, icon, tone, decides }: swiping right shows the left side |
| Arm | at 96px, with a short vibration; less springs back; a vertical drag cancels, so the list still scrolls; once moved, the row keeps the finger until it is let go |
| An action | runs when let go: the row slides out (archive, mark read), with Undo when it can be put back |
| A decision | decides: letting go springs back and opens the decision sheet, saying which side was swiped; nothing is written. Approve, decline, pay and anything that moves money or cannot be put back |
| Long press | 480 ms asks for the row's menu; every side is also there or on the record |
| Variants | action · decision (success or destructive tone) |
| Used in | Messages (archive), Expenses (approve and decline a waiting expense). |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `left` | `{ label, icon, tone?, decides? }` | `–` | Swiping right. tone: primary, success or destructive. decides (P154): letting go opens the decision, never writes |
| `right` | `{ label, icon, tone?, decides? }` | `–` | Swiping left |

**Emits:** `swipe` ('left' | 'right'), `decide` ('left' | 'right'), `open`, `menu`

**Slots:** `#default` The row

- Do: Put the same action in the long-press menu
- Do: Make approve, decline, pay and anything that moves money a decision (decides)
- Don't: Make a swipe the only way to an action
- Don't: Write anything when a decision side is let go

### Hold button (P154)

`phone/ui/src/components/HoldBtn.vue`

| Spec | Value |
| --- | --- |
| Use | a step that moves money or cannot be put back: pay, approve an expense, mark paid |
| Look | the footer's main button, full width, 48px high, an icon (Fingerprint) and what it does with the amount |
| Hold | a darker bar fills it from the left in 0.9 s, then it is done with a short vibration |
| Tap, or let go early | the step's yes-or-no dialog opens and its button confirms; sliding off changes nothing |
| Keyboard, screen reader | Enter, Space or an activation opens the same dialog. Tried with TalkBack on an emulator |
| Variants | primary · destructive |
| Used in | Pay supplier, approving an expense. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `label` | `string` | `–` | What it does, with the amount ("Hold to pay TZS 30,000") |
| `ask` | `{ title, text, action }` | `–` | Required: the yes-or-no dialog a tap, a key or a screen reader opens |
| `icon` | `string` | `Fingerprint` | Lucide name |
| `v` | `'primary' \| 'destructive'` | `primary` |  |
| `disabled` | `boolean` | `false` |  |

**Emits:** `done`

- Do: Use it for a step that moves money or cannot be put back
- Do: Say the amount in the label
- Do: Say in the dialog what will happen, with the amount
- Don't: Add a yes-or-no dialog after a full hold
- Don't: Use it for a step that can be put back: that takes Undo (P120)

### Amount field · Amount pad (P154)

`phone/ui/src/components/AmountField.vue, AmountPad.vue`

| Spec | Value |
| --- | --- |
| Field | the grouped amount (muted at 0), a calculator icon, a lock when disabled; a tap opens the pad in a sheet over the whole phone |
| Pad | keys 1 to 9, 000, 0 and delete, 48px in three columns; the figure grouped as typed, with the currency |
| Amounts | whole amounts in the product's currency; at most twelve digits; a keyboard's digits and Backspace work too |
| Max | above it the pad says "At most …" and the main button stays off |
| Sheet | Use this amount; the amount sheet (pay, change a payment) has the pad in place of the field |
| Variants | field · pad in a sheet |
| Used in | Add an expense, Pay supplier, Change the amount. |

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| `modelValue` | `number` | `0` | v-model: whole amounts in the product's currency |
| `label` | `string` | `–` | AmountField: the field's label and the sheet's title |
| `max` | `number` | `–` | Above it: "At most …", and the main button stays off |
| `disabled` | `boolean` | `false` | AmountField: shown with a lock |

**Emits:** `update:modelValue` (number)

- Do: Type every amount on the pad
- Do: Open the pad over the whole phone, also from a sheet
- Don't: Open the system keyboard for money
