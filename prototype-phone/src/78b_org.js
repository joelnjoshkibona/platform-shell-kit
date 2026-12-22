/* ============================================================ P166: the organization on the phone: notification rules, statuses, locations
   For Owners and Admins, from Settings and the menu. The words and rules are the web's: a rule is switched for this
   organization only, and sign-in and account messages are always on (P160); a workflow's statuses are renamed and
   recolored, their codes never change (P47); a location's Save and Delete say "Request to …" while the Owner makes them
   wait (P161). */

/* ---- notification rules */
const NRULES = reactive([
  { id: 'n1', event: 'An approval request is waiting', who: 'The step’s approvers', whoOpts: ['The step’s approvers'], ch: { email: true, sms: false, push: true }, on: true },
  { id: 'n2', event: 'A request was decided', who: 'The user who asked', whoOpts: ['The user who asked'], ch: { email: false, sms: false, push: true }, on: true },
  { id: 'n3', event: 'Stock is low', who: 'Owners and admins', whoOpts: ['Owners and admins', 'The Owner only', 'Everyone at the location'], ch: { email: false, sms: true, push: true }, on: true },
  { id: 'n4', event: 'A delivery is late', who: 'Owners and admins', whoOpts: ['Owners and admins', 'The Owner only'], ch: { email: true, sms: false, push: false }, on: true },
  { id: 'n5', event: 'An export or report finished', who: 'The user who started it', whoOpts: ['The user who started it'], ch: { email: false, sms: false, push: true }, on: true },
  { id: 'n6', event: 'A scheduled task failed', who: 'Owners and admins', whoOpts: ['Owners and admins', 'The Owner only'], ch: { email: true, sms: false, push: false }, on: false }
]);
const CHAN = [['email', 'Email', 'Mail'], ['sms', 'SMS', 'MessageSquare'], ['push', 'Push', 'Smartphone']];
const chanText = (r) => ['In app', ...CHAN.filter(c => r.ch[c[0]]).map(c => c[1])].join(', ');
const NotifRules = { components: { Header, Icon, Toggle, Sheet, Btn },
  setup() {
    const R = reactive({ id: '', who: '', ch: {} });
    const rule = computed(() => NRULES.find(r => r.id === R.id) || NRULES[0]);
    const open = (r) => { Object.assign(R, { id: r.id, who: r.who, ch: { ...r.ch } }); S.sheet = 'rule'; };
    const save = () => { const r = rule.value; r.who = R.who; r.ch = { ...R.ch }; S.sheet = null; toast('Saved for ' + ORG); };
    const flip = (r, v) => { r.on = v; toast((v ? 'On: ' : 'Off: ') + r.event.toLowerCase().replace(/^an? /, '')); };
    return { S, NRULES, R, rule, open, save, flip, chanText, CHAN, ORG };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Notification rules" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-3 p-3 pb-8" data-testid="notif-rules">
      <p class="px-1 text-sm text-muted-foreground">What {{ ORG }} sends when something happens, to whom and how. Switching one off is for {{ ORG }} only. Each user still picks their own channels in Alerts and reminders.</p>
      <div class="divide-y overflow-hidden rounded-xl border bg-card"><div v-for="r in NRULES" :key="r.id" class="flex items-center gap-3 pr-4" :data-rule="r.id">
        <button type="button" class="press flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 text-left" @click="open(r)"><span class="min-w-0 flex-1"><span :class="['block text-sm font-medium', r.on ? '' : 'text-muted-foreground']">{{ r.event }}</span><span class="block text-xs text-muted-foreground">Tells {{ r.who.charAt(0).toLowerCase() + r.who.slice(1) }} · {{ chanText(r) }}</span></span><Icon name="ChevronRight" :size="16" class="shrink-0 text-muted-foreground/60"/></button>
        <Toggle :model-value="r.on" :label="'Rule on: ' + r.event" @update:model-value="flip(r, $event)"/></div>
        <div class="flex items-center gap-3 px-4 py-3"><span class="min-w-0 flex-1"><span class="block text-sm font-medium">Sign-in and account messages</span><span class="block text-xs text-muted-foreground">Codes, new devices, a changed email: always on</span></span><Toggle :model-value="true" locked label="Sign-in and account messages: always on"/></div></div></div></div>
    <Sheet :open="S.sheet === 'rule'" :title="rule.event" sub="For this organization" @close="S.sheet = null"><div class="space-y-4 px-4 pb-4" data-testid="rule-sheet">
      <div><p class="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Who gets it</p><div class="space-y-2"><button v-for="w in rule.whoOpts" :key="w" type="button" :aria-pressed="R.who === w" :class="['press flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm', R.who === w ? 'border-primary bg-primary/10 font-medium' : '']" @click="R.who = w"><Icon :name="R.who === w ? 'CircleCheck' : 'Circle'" :size="18" :class="R.who === w ? 'text-primary' : 'text-muted-foreground'"/>{{ w }}</button></div></div>
      <div><p class="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">By</p><div class="divide-y overflow-hidden rounded-xl border">
        <div class="flex items-center gap-3 px-3.5 py-2.5"><Icon name="Bell" :size="17" class="text-muted-foreground"/><span class="min-w-0 flex-1 text-sm">In app <span class="text-xs text-muted-foreground">· always</span></span><Toggle :model-value="true" locked label="In app: always on"/></div>
        <div v-for="c in CHAN" :key="c[0]" class="flex items-center gap-3 px-3.5 py-2.5"><Icon :name="c[2]" :size="17" class="text-muted-foreground"/><span class="min-w-0 flex-1 text-sm">{{ c[1] }}</span><Toggle v-model="R.ch[c[0]]" :label="c[1]"/></div></div>
        <p class="mt-2 text-xs text-muted-foreground">SMS and push wait for the end of quiet hours.</p></div></div>
      <template #footer><Btn full @click="save">Save</Btn></template></Sheet></div>` };

/* ---- statuses (P47): each workflow's, by what they describe; a code is fixed, its name and color are the organization's */
const WF_TONE = { muted: ['Muted', 'muted'], info: ['Info', 'primary'], wait: ['Waiting', 'warning'], warn: ['Warning', 'warning'], live: ['Live', 'primary'], ok: ['Done', 'success'], bad: ['Problem', 'destructive'], off: ['Off', 'muted'] };
const WF = reactive([
  { key: 'sale', name: 'Sales', rows: [['paid', 'Paid', 'ok'], ['part', 'Part paid', 'warn'], ['unpaid', 'Unpaid', 'bad'], ['undone', 'Undone', 'muted']] },
  { key: 'delivery', name: 'Deliveries', rows: [['waiting', 'Waiting to check', 'info'], ['part', 'Part paid', 'warn'], ['overdue', 'Overdue', 'bad'], ['paid', 'Paid', 'ok'], ['rejected', 'Rejected', 'off']] },
  { key: 'request', name: 'Requests', rows: [['waiting', 'Waiting', 'wait'], ['approved', 'Approved', 'ok'], ['rejected', 'Rejected', 'bad'], ['cancelled', 'Cancelled', 'off']] }
].map(w => ({ ...w, rows: w.rows.map(([code, label, tone]) => ({ code, label, sw: '', tone, seed: [label, tone] })) })));
const statusOf = (wf, code) => { const w = WF.find(x => x.key === wf); const r = w && w.rows.find(x => x.code === code); return r ? { label: r.label, tone: WF_TONE[r.tone][1] } : { label: code, tone: 'muted' }; };
const Statuses = { components: { Header, Icon, Pill, Sheet, Btn, Field },
  setup() {
    const E = reactive({ wf: '', code: '', label: '', sw: '', tone: '', tried: false });
    const row = computed(() => { const w = WF.find(x => x.key === E.wf); return w ? w.rows.find(r => r.code === E.code) : null; });
    const open = (w, r) => { Object.assign(E, { wf: w.key, code: r.code, label: r.label, sw: r.sw, tone: r.tone, tried: false }); S.sheet = 'status'; };
    const save = () => { E.tried = true; if (!E.label.trim()) return; Object.assign(row.value, { label: E.label.trim(), sw: E.sw.trim(), tone: E.tone }); S.sheet = null; toast('Saved. Everyone sees it from their next page'); };
    const reset = () => { S.dialog = { title: 'Reset every status?', text: 'Names and colors go back to how they came. Codes never change.', action: 'Reset', cancel: 'Keep mine', ok: () => { WF.forEach(w => w.rows.forEach(r => { r.label = r.seed[0]; r.tone = r.seed[1]; r.sw = ''; })); toast('Defaults restored'); } }; };
    return { S, WF, WF_TONE, E, row, open, save, reset, INPUT };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Statuses" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-4 p-3 pb-8" data-testid="statuses">
      <p class="px-1 text-sm text-muted-foreground">Rename and recolor the steps of each workflow. Codes are fixed: the system runs on them.</p>
      <div v-for="w in WF" :key="w.key"><p class="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{{ w.name }}</p>
        <div class="divide-y overflow-hidden rounded-xl border bg-card"><button v-for="r in w.rows" :key="r.code" type="button" class="press flex min-h-[48px] w-full items-center gap-3 px-4 py-2.5 text-left" :data-status="w.key + '.' + r.code" @click="open(w, r)">
          <span class="min-w-0 flex-1"><Pill :tone="WF_TONE[r.tone][1]" dot>{{ r.label }}</Pill><span v-if="r.sw" class="ml-2 text-xs text-muted-foreground">{{ r.sw }}</span></span><code class="font-mono text-[11px] text-muted-foreground">{{ r.code }}</code><Icon name="ChevronRight" :size="16" class="text-muted-foreground/60"/></button></div></div>
      <Btn v="outline" full @click="reset"><Icon name="RotateCcw" :size="15"/>Reset to defaults</Btn></div></div>
    <Sheet :open="S.sheet === 'status'" title="Status" :sub="row ? 'Code ' + row.code + ' · fixed' : ''" @close="S.sheet = null"><div v-if="row" class="grid gap-3 px-4 pb-4" data-testid="status-sheet">
      <Field label="Name" :error="E.tried && !E.label.trim() ? 'Enter a name.' : ''"><input v-model="E.label" :class="INPUT" aria-label="Name"></Field>
      <Field label="Kiswahili" hint="Shown when the app is in Kiswahili. Empty shows the English name."><input v-model="E.sw" :class="INPUT"></Field>
      <div><p class="mb-1.5 text-sm font-medium">Color</p><div class="flex flex-wrap gap-2"><button v-for="(t, k) in WF_TONE" :key="k" type="button" :aria-pressed="E.tone === k" :class="['press rounded-lg p-1', E.tone === k ? 'ring-2 ring-primary' : '']" @click="E.tone = k"><Pill :tone="t[1]" dot>{{ t[0] }}</Pill></button></div></div>
      <div class="rounded-xl border bg-muted/40 p-3"><p class="text-xs text-muted-foreground">Looks like</p><div class="mt-1.5"><Pill :tone="WF_TONE[E.tone][1]" dot>{{ E.label || row.code }}</Pill></div></div></div>
      <template #footer><Btn full @click="save">Save</Btn></template></Sheet></div>` };

/* ---- locations: the organization is the top of its tree (P103); a user at a location reaches the ones below it */
const LTYPE = { org: ['Organization', 'Building2'], branch: ['Branch', 'Store'], warehouse: ['Warehouse', 'Warehouse'], office: ['Office', 'Briefcase'] };
const LOCATIONS = reactive([
  { id: 'l0', name: 'Office Shop', code: 'OS', type: 'org', parent: null, status: 'active', phone: '+255 22 211 0400', address: 'Samora Avenue, Plot 12, Dar es Salaam' },
  { id: 'l1', name: 'Kariakoo stall', code: 'KKO-01', type: 'branch', parent: 'l0', status: 'active', phone: '+255 22 218 3300', address: 'Msimbazi Street, Plot 31' },
  { id: 'l2', name: 'Back store', code: 'BS-01', type: 'warehouse', parent: 'l0', status: 'active', phone: '', address: 'Behind the shop, Samora Avenue' },
  { id: 'l3', name: 'Mlimani kiosk', code: 'MLC-01', type: 'branch', parent: 'l0', status: 'inactive', phone: '', address: 'Opens January 2027' }
]);
const locOf = (id) => LOCATIONS.find(l => l.id === id);
const usersAt = (id) => USERS.filter(u => u.locs.some(l => l[0] === id));
/* the location form, one sheet for New and Edit, checked before it is saved or asked for */
const LF = reactive({ id: null, name: '', code: '', type: 'branch', parent: 'l0', status: 'active', phone: '', address: '', tried: false });
function locForm(l) { Object.assign(LF, l ? { ...l, tried: false } : { id: null, name: '', code: '', type: 'branch', parent: 'l0', status: 'active', phone: '', address: '', tried: false }); S.sheet = 'locform'; }
const LocationSheets = { components: { Sheet, Btn, Icon, Field, Seg },
  setup() {
    const isNew = computed(() => !LF.id);
    const asks = computed(() => waits('location'));
    const root = computed(() => LF.id && !locOf(LF.id).parent);
    const errs = computed(() => { const dup = LOCATIONS.find(l => l.id !== LF.id && l.code.toLowerCase() === LF.code.trim().toLowerCase());
      return { name: !LF.name.trim() ? 'Enter a name.' : '', code: !LF.code.trim() ? 'Enter a code.' : dup ? 'That code is used by ' + dup.name + '.' : '' }; });
    const LABEL = { name: 'Name', code: 'Code', type: 'Type', parent: 'Inside', status: 'Status', phone: 'Phone', address: 'Address' };
    const shown = (k, v) => k === 'type' ? LTYPE[v][0] : k === 'parent' ? (locOf(v) || {}).name : k === 'status' ? (v === 'active' ? 'Active' : 'Inactive') : v;
    const save = () => { LF.tried = true; if (errs.value.name || errs.value.code) return;
      const data = { name: LF.name.trim(), code: LF.code.trim(), type: LF.type, parent: root.value ? null : LF.parent, status: LF.status, phone: LF.phone.trim(), address: LF.address.trim() };
      if (isNew.value) {
        if (asks.value) { sendRequest({ icon: 'MapPin', what: 'Create ' + data.name, kind: 'Create a location', effect: data.name + ' is created inside ' + locOf(data.parent).name + '.', changes: Object.keys(LABEL).filter(k => data[k]).map(k => [LABEL[k], '', shown(k, data[k])]) }); S.sheet = null; return; }
        const l = { id: 'l' + Date.now(), ...data }; LOCATIONS.push(l); S.sheet = null; toast(l.name + ' created'); S.locId = l.id; go('location'); return; }
      const now = locOf(LF.id); const changes = Object.keys(LABEL).filter(k => (now[k] || '') !== (data[k] || '')).map(k => [LABEL[k], shown(k, now[k]), shown(k, data[k])]);
      if (!changes.length) { S.sheet = null; return; }
      if (asks.value) { sendRequest({ icon: 'MapPin', what: 'Save ' + now.name, kind: 'Change a location', about: now.id, effect: 'The location is saved with the new values.', changes }); S.sheet = null; return; }
      Object.assign(now, data); S.sheet = null; toast('Saved'); };
    return { S, LF, isNew, asks, root, errs, save, LTYPE, LOCATIONS, INPUT, APPROVER };
  },
  template: `<Sheet :open="S.sheet === 'locform'" :title="isNew ? 'New location' : 'Edit ' + LF.name" :sub="isNew ? 'Inside the organization’s tree' : LF.code" tall @close="S.sheet = null"><div class="grid gap-3 px-4 pb-4" data-testid="location-form">
      <p v-if="asks" class="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 px-3.5 py-2.5 text-sm" data-testid="location-waits"><Icon name="Hourglass" :size="16" class="mt-0.5 shrink-0 text-warning"/><span>{{ isNew ? 'Creating' : 'Saving' }} a location waits for approval. {{ APPROVER }} decides; {{ isNew ? 'it is not created' : 'the location stays as it is' }} until then.</span></p>
      <Field label="Name" :error="LF.tried ? errs.name : ''"><input v-model="LF.name" :class="INPUT" placeholder="Kariakoo stall"></Field>
      <Field label="Code" :error="LF.tried ? errs.code : ''" hint="Short and unique, on receipts and reports."><input v-model="LF.code" :class="INPUT" autocapitalize="characters" placeholder="KKO-02"></Field>
      <div v-if="!root"><p class="mb-1.5 text-sm font-medium">Type</p><Seg v-model="LF.type" :tabs="[{ id: 'branch', label: 'Branch' }, { id: 'warehouse', label: 'Warehouse' }, { id: 'office', label: 'Office' }]"/></div>
      <div v-if="!root"><p class="mb-1.5 text-sm font-medium">Inside</p><div class="flex flex-wrap gap-2"><button v-for="l in LOCATIONS.filter(x => x.id !== LF.id && (x.type === 'org' || x.type === 'office'))" :key="l.id" type="button" :aria-pressed="LF.parent === l.id" :class="['press h-8 rounded-md px-3 text-sm font-medium', LF.parent === l.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground']" @click="LF.parent = l.id">{{ l.name }}</button></div></div>
      <div v-if="!isNew"><p class="mb-1.5 text-sm font-medium">Status</p><Seg v-model="LF.status" :tabs="[{ id: 'active', label: 'Active' }, { id: 'inactive', label: 'Inactive' }]"/></div>
      <Field label="Phone"><input v-model="LF.phone" type="tel" inputmode="tel" :class="INPUT" placeholder="Not set"></Field>
      <Field label="Address"><input v-model="LF.address" :class="INPUT" placeholder="Street and plot"></Field></div>
    <template #footer><Btn full data-testid="location-save" @click="save">{{ isNew ? (asks ? 'Request to create' : 'Create') : (asks ? 'Request to save' : 'Save') }}</Btn></template></Sheet>` };

const LocationsList = { components: { Header, Icon, Pill, Fab, IconTile, LocationSheets },
  setup() { const rows = computed(() => [...LOCATIONS].sort((a, b) => (a.parent ? 1 : 0) - (b.parent ? 1 : 0) || a.name.localeCompare(b.name)));
    const open = (l) => { S.locId = l.id; go('location'); };
    return { S, rows, open, LTYPE, usersAt, locForm };
  },
  template: `<div class="relative flex min-h-0 flex-1 flex-col"><Header title="Locations"/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="p-3 pb-20" data-testid="locations"><div class="divide-y overflow-hidden rounded-xl border bg-card"><button v-for="l in rows" :key="l.id" type="button" :class="['press flex w-full items-center gap-3 py-3 pr-4 text-left', l.parent ? 'pl-8' : 'pl-4']" :data-location="l.id" @click="open(l)">
      <IconTile :icon="LTYPE[l.type][1]" :tone="l.parent ? 'muted' : 'primary'"/>
      <span class="min-w-0 flex-1"><span class="block truncate text-sm font-medium">{{ l.name }}</span><span class="block truncate text-xs text-muted-foreground">{{ LTYPE[l.type][0] }} · {{ l.code }} · {{ usersAt(l.id).length }} {{ usersAt(l.id).length === 1 ? 'user' : 'users' }}</span></span>
      <Pill v-if="l.status === 'inactive'">Inactive</Pill><Icon name="ChevronRight" :size="16" class="text-muted-foreground/60"/></button></div></div></div>
    <Fab icon="Plus" label="New location" data-testid="location-new" @click="locForm(null)"/><LocationSheets/></div>` };

const LocationPage = { components: { Header, Icon, Pill, Btn, Card, Row, RecordTop, FooterBar, Av, LocationSheets },
  setup() {
    const l = computed(() => locOf(S.locId) || LOCATIONS[0]);
    const kids = computed(() => LOCATIONS.filter(x => x.parent === l.value.id));
    const people = computed(() => usersAt(l.value.id));
    const asks = computed(() => waits('location'));
    const pending = computed(() => MYREQS.find(r => r.about === l.value.id && r.st === 'waiting'));
    const del = () => { const x = l.value, n = people.value.length, k = kids.value.length;
      if (n || k) { S.dialog = { title: x.name + ' can’t be deleted', text: [n ? n + (n === 1 ? ' user is' : ' users are') + ' assigned here' : '', k ? k + (k === 1 ? ' location is' : ' locations are') + ' inside it' : ''].filter(Boolean).join(', and ') + '. Move them first.', action: 'OK', cancel: false }; return; }
      S.dialog = asks.value
        ? { title: 'Ask to delete ' + x.name + '?', text: 'Deleting a location waits for approval. ' + APPROVER + ' decides; nothing is deleted until then.', action: 'Request to delete', cancel: 'Keep it', ok: () => sendRequest({ icon: 'Trash2', what: 'Delete ' + x.name, kind: 'Delete a location', about: x.id, effect: x.name + ' goes to Trash for 30 days.' }) }
        : { title: 'Delete ' + x.name + '?', text: 'It goes to Trash for 30 days, and an Owner or Admin can put it back from there.', action: 'Delete', tone: 'destructive', cancel: 'Keep it', ok: () => { LOCATIONS.splice(LOCATIONS.indexOf(x), 1); back(); toast(x.name + ' deleted'); } }; };
    return { S, l, kids, people, asks, pending, del, locForm, LTYPE, locOf, go, toast };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header :title="l.name" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-3 p-3 pb-6" data-testid="location-page">
      <RecordTop :title="l.name" :sub="LTYPE[l.type][0] + ' · ' + l.code" :chips="[['Users', people.length + (people.length === 1 ? ' user' : ' users')], ...(l.parent ? [['GitBranch', 'In ' + locOf(l.parent).name]] : [['Network', kids.length + ' inside']])]" :actions="l.phone ? [['Phone', 'Call', () => toast('Calling ' + l.phone)], ['Map', 'Directions', () => toast('Opening the map')]] : []">
        <template #lead><span class="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/15"><Icon :name="LTYPE[l.type][1]" :size="22"/></span></template><template #status><Pill :tone="l.status === 'active' ? 'success' : 'muted'" class="!bg-white !text-neutral-900">{{ l.status === 'active' ? 'Active' : 'Inactive' }}</Pill></template></RecordTop>
      <p v-if="pending" class="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm" data-testid="location-pending"><Icon name="Hourglass" :size="16" class="mt-0.5 shrink-0 text-warning"/><span>{{ pending.kind }} waits for {{ pending.steps[0].who }}. <button type="button" class="font-medium text-primary" @click="S.reqId = pending.id; go('request')">See the request</button></span></p>
      <Card title="Details" icon="Info"><Row k="Type" :v="LTYPE[l.type][0]"/><Row k="Code" :v="l.code" mono/><Row k="Inside" :v="l.parent ? locOf(l.parent).name : 'The top of the tree'"/><Row k="Phone" :v="l.phone || 'Not set'"/><Row k="Address" :v="l.address || 'Not set'"/></Card>
      <Card title="Users here" icon="Users"><p v-if="!people.length" class="py-3 text-sm text-muted-foreground">Nobody is assigned here.</p><button v-for="u in people" :key="u.id" type="button" class="press flex w-full items-center gap-3 border-b py-2.5 text-left last:border-0" @click="S.uid = u.id; go('user')"><Av :c="u" :size="32"/><span class="min-w-0 flex-1"><span class="block truncate text-sm font-medium">{{ u.name }}</span><span class="block text-xs text-muted-foreground">{{ u.locs.find(x => x[0] === l.id)[1] }}</span></span><Icon name="ChevronRight" :size="16" class="text-muted-foreground/60"/></button></Card>
      <Card v-if="kids.length" title="Inside it" icon="Network"><button v-for="k in kids" :key="k.id" type="button" class="press flex w-full items-center gap-3 border-b py-2.5 text-left last:border-0" @click="S.locId = k.id"><span class="min-w-0 flex-1"><span class="block truncate text-sm font-medium">{{ k.name }}</span><span class="block text-xs text-muted-foreground">{{ LTYPE[k.type][0] }} · {{ k.code }}</span></span><Icon name="ChevronRight" :size="16" class="text-muted-foreground/60"/></button></Card></div></div>
    <FooterBar><div :class="['grid gap-2', l.parent ? 'grid-cols-2' : 'grid-cols-1']"><Btn v="outline" data-testid="location-edit" @click="locForm(l)"><Icon name="Pencil" :size="16"/>Edit</Btn><Btn v-if="l.parent" :v="asks ? 'outline' : 'destructive-outline'" :disabled="!!pending" data-testid="location-delete" @click="del"><Icon name="Trash2" :size="16"/>{{ asks ? 'Request to delete' : 'Delete' }}</Btn></div></FooterBar>
    <LocationSheets/></div>` };
