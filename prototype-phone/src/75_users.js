/* ============================================================ P166: users on the phone: a user's page, Waiting for you with your own requests,
   a request's page, and delegations (someone approves for you, P135)
   What the Owner made wait for approval (P161) says "Request to …" here too, and a request is sent with a toast. The
   Owner's own actions never wait. Asking needs a connection, as deciding does. */
const APPR = reactive({ remove: false, location: false, reset: false, supplier: false });   /* which actions the Owner made wait (Approval workflows, on the web) */
const waits = (k) => APPR[k] && S.role !== 'owner';
const APPROVER = 'Amina Mushi';   /* a workflow's first step is the Owner (P161) */
const userOf = (id) => USERS.find(u => u.id === id);

/* the requests a user sent, and what each step did */
const MYREQS = reactive([
  { id: 'RQ-0032', by: 'u2', icon: 'Receipt', what: 'Expense EXP-0035 · TZS 5,000', kind: 'Expense', when: 'Today, 08:30', note: 'Water crates from the depot', st: 'waiting',
    steps: [{ name: 'An admin', who: 'Omari Mwinyi', st: 'approved', at: 'Today, 09:02' }, { name: 'The owner', who: APPROVER, st: 'waiting' }], effect: 'TZS 5,000 leaves the cash drawer as a transport expense.' },
  { id: 'RQ-0031', by: 'u2', icon: 'Undo2', what: 'Undo S-1290 · Peter Ngowi', kind: 'Undo a sale', when: 'Yesterday, 11:05', note: 'Wrong customer: was Baraka, not Steve', st: 'waiting',
    steps: [{ name: 'The owner', who: APPROVER, st: 'waiting' }], effect: 'The stock goes back on the shelf and Peter Ngowi’s balance changes.' },
  { id: 'RQ-0027', by: 'u2', icon: 'FilePen', what: 'Change P-0071 · Neema Kimaro', kind: 'Change a payment', when: '8 Oct', note: 'Typed 3,500, she paid 3,000', st: 'approved',
    steps: [{ name: 'The owner', who: APPROVER, st: 'approved', at: '8 Oct, 17:40' }], effect: 'The payment is TZS 3,000.' },
  { id: 'RQ-0030', by: 'u4', icon: 'MapPin', what: 'Save Kariakoo stall', kind: 'Change a location', when: 'Today, 08:10', note: '', st: 'waiting',
    steps: [{ name: 'The owner', who: APPROVER, st: 'waiting' }], effect: 'The location is saved with the new values.', changes: [['Phone', '+255 700 016 492', '+255 700 017 629']] }
]);
let reqNo = 40;
/* a request sent from a button that said "Request to …" */
function sendRequest(r) { const q = { id: 'RQ-00' + (reqNo++), by: ME.value.id, when: 'Just now', note: '', st: 'waiting', steps: [{ name: 'The owner', who: APPROVER, st: 'waiting' }], ...r }; MYREQS.unshift(q); toast('Request sent: ' + APPROVER + ' decides'); return q; }
const RQ_ST = { waiting: ['Waiting', 'warning'], approved: ['Approved', 'success'], rejected: ['Rejected', 'destructive'], cancelled: ['Cancelled', 'muted'] };

/* delegations (P135): asked, then accepted or declined; either side ends one; only an accepted one counts */
const DELEGS = reactive([
  { id: 'g3', from: 'u4', to: 'u1', start: '2027-01-05', end: '2027-01-09', note: 'Family visit', st: 'asked' },
  { id: 'g1', from: 'u1', to: 'u4', start: '2026-12-24', end: '2027-01-02', note: 'Christmas leave', st: 'accepted' },
  { id: 'g2', from: 'u1', to: 'u4', start: '2026-11-10', end: '2026-11-14', note: 'Trip to the depot', st: 'ended' },
  { id: 'g4', from: 'u1', to: 'u2', start: '2026-10-01', end: '2026-10-03', note: '', st: 'declined' }
]);
const DG_ST = { asked: ['Asked', 'warning'], accepted: ['Accepted', 'success'], declined: ['Declined', 'muted'], ended: ['Ended', 'muted'] };
const fmtD = (iso) => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return d + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + y; };
const answerDeleg = (g, yes) => { g.st = yes ? 'accepted' : 'declined'; const n = userOf(g.from).name; toast(yes ? 'Accepted: you approve for ' + n + ' from ' + fmtD(g.start) : 'Declined: ' + n + ' is told'); };

/* a delegation asked of you, decided on the spot (Waiting for you, Delegations) */
const DelegAsk = { props: { g: Object }, components: { Icon, Pill, Btn, Av },
  setup(p) { return { userOf, fmtD, answerDeleg }; },
  template: `<div class="rise rounded-xl border bg-card p-4" data-testid="deleg-asked"><div class="flex items-start gap-3"><Av :c="userOf(g.from)" :size="36"/>
    <div class="min-w-0 flex-1"><Pill tone="primary">Delegation</Pill><p class="mt-1.5 text-sm font-semibold leading-snug">{{ userOf(g.from).name }} asks you to approve for them</p>
      <p class="mt-0.5 text-sm text-muted-foreground">{{ fmtD(g.start) }} to {{ fmtD(g.end) }}<template v-if="g.note"> · “{{ g.note }}”</template></p>
      <p class="mt-1 text-xs text-muted-foreground">You approve with your own name, marked as acting for them.</p></div></div>
    <div class="mt-4 grid grid-cols-2 gap-2"><Btn v="outline" size="md" @click="answerDeleg(g, false)">Decline</Btn><Btn size="md" @click="answerDeleg(g, true)">Accept</Btn></div></div>` };

/* Waiting for you: what waits for you, a delegation asked of you, and (a tab) the requests you sent */
const Waiting = { components: { Header, Icon, Pill, Btn, Empty, Seg, DelegAsk },
  setup() {
    const items = computed(() => S.role === 'owner' ? WAITING.filter(w => !S.waitingDone.includes(w.id)) : []);
    const asked = computed(() => DELEGS.filter(g => g.to === ME.value.id && g.st === 'asked'));
    const mine = computed(() => MYREQS.filter(r => r.by === ME.value.id));
    if (!S.waitTab) S.waitTab = manager() ? 'for' : 'mine';
    const tabs = computed(() => [{ id: 'for', label: 'For you', count: items.value.length + asked.value.length }, { id: 'mine', label: 'My requests', count: mine.value.filter(r => r.st === 'waiting').length }]);
    const decide = (w, yes) => { S.waitingDone.push(w.id); toast(yes ? 'Approved: ' + w.title.split(' · ')[0] : 'Declined: ' + w.title.split(' · ')[0]); };
    const open = (r) => { S.reqId = r.id; go('request'); };
    onBeforeUnmount(() => { if (S.route !== 'request') S.waitTab = ''; });
    return { S, items, asked, mine, tabs, decide, open, RQ_ST, go };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Waiting for you" pushed hide-search><template #right><button type="button" class="press grid h-9 w-9 place-items-center rounded-full" aria-label="Delegations" data-testid="waiting-delegations" @click="go('delegations')"><Icon name="Forward" :size="20"/></button></template></Header>
    <div class="scroll min-h-0 flex-1 overflow-y-auto" data-testid="waiting"><div class="sticky top-0 z-10 border-b bg-background px-3 py-2.5"><Seg v-model="S.waitTab" :tabs="tabs"/></div>
      <div v-if="S.waitTab === 'for'" class="space-y-3 px-4 pb-6 pt-4">
        <Empty v-if="!items.length && !asked.length" icon="CircleCheck" title="Nothing is waiting" text="Requests for you show up here the moment they are sent."/>
        <DelegAsk v-for="g in asked" :key="g.id" :g="g"/>
        <div v-for="w in items" :key="w.id" class="rise rounded-xl border bg-card p-4">
          <div class="flex items-start gap-3"><span class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-warning/15 text-warning"><Icon :name="w.icon" :size="20"/></span>
            <div class="min-w-0 flex-1"><Pill tone="warning">{{ w.kind }}</Pill><p class="mt-1.5 text-sm font-semibold leading-snug">{{ w.title }}</p><p class="mt-0.5 text-sm text-muted-foreground">{{ w.sub }}</p></div></div>
          <div class="mt-4 grid grid-cols-2 gap-2"><Btn v="outline" size="md" @click="decide(w, false)">Decline</Btn><Btn size="md" @click="decide(w, true)">Approve</Btn></div></div></div>
      <div v-else class="px-3 pb-6 pt-3"><Empty v-if="!mine.length" icon="Send" title="No requests" :text="S.role === 'owner' ? 'Your actions run at once, as the Owner.' : 'What you ask for approval shows up here, with each step.'"/>
        <div v-else class="divide-y overflow-hidden rounded-xl border bg-card"><button v-for="r in mine" :key="r.id" type="button" class="press flex w-full items-center gap-3 px-4 py-3 text-left" :data-request="r.id" @click="open(r)">
          <span class="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-muted"><Icon :name="r.icon" :size="18" class="text-muted-foreground"/></span>
          <span class="min-w-0 flex-1"><span class="block break-words text-sm font-medium">{{ r.what }}</span><span class="block break-words text-xs text-muted-foreground">{{ r.kind }} · {{ r.when }} · step {{ Math.min(r.steps.length, r.steps.filter(s => s.st === 'approved').length + 1) }} of {{ r.steps.length }}</span></span>
          <Pill :tone="RQ_ST[r.st][1]">{{ RQ_ST[r.st][0] }}</Pill></button></div></div></div></div>` };

/* a request's page: its steps, what it would do, and, for the one who asked, Send a reminder now and Cancel request */
const RequestPage = { components: { Header, Icon, Pill, Btn, Card, Row, RecordTop, FooterBar },
  setup() {
    const r = computed(() => MYREQS.find(x => x.id === S.reqId) || MYREQS[0]);
    const mine = computed(() => r.value.by === ME.value.id && r.value.st === 'waiting');
    const now = computed(() => r.value.steps.find(s => s.st === 'waiting'));
    const remind = () => toast('Reminder sent to ' + (now.value ? now.value.who : APPROVER));
    const cancel = () => { S.dialog = { title: 'Cancel this request?', text: 'Nothing changes, and ' + (now.value ? now.value.who : APPROVER) + ' is told it was cancelled.', action: 'Cancel request', tone: 'destructive', cancel: 'Keep it', ok: () => { r.value.st = 'cancelled'; r.value.steps.forEach(s => { if (s.st === 'waiting') s.st = 'cancelled'; }); toast('Request cancelled'); } }; };
    return { r, mine, remind, cancel, RQ_ST, userOf };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header :title="r.id" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-3 p-3 pb-6" data-testid="request">
      <RecordTop :title="r.what" :sub="r.kind" :chips="[['Clock', r.when], ['User', 'Asked by ' + userOf(r.by).name]]"><template #status><Pill :tone="RQ_ST[r.st][1]" class="!bg-white !text-neutral-900">{{ RQ_ST[r.st][0] }}</Pill></template></RecordTop>
      <p v-if="r.st === 'approved'" class="flex items-start gap-2 rounded-xl border border-success/40 bg-success/10 px-4 py-3 text-sm"><Icon name="CircleCheck" :size="16" class="mt-0.5 shrink-0 text-success"/>Approved. {{ r.effect }}</p>
      <p v-else-if="r.st === 'cancelled'" class="flex items-start gap-2 rounded-xl border bg-muted/40 px-4 py-3 text-sm text-muted-foreground"><Icon name="Ban" :size="16" class="mt-0.5 shrink-0"/>Cancelled. Nothing changed.</p>
      <Card title="Approval steps" icon="ListChecks"><ol class="py-2" data-testid="request-steps"><li v-for="(s, i) in r.steps" :key="i" class="relative flex gap-3 pb-4 last:pb-0">
        <span :class="['relative mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold', s.st === 'approved' ? 'bg-success text-white' : s.st === 'waiting' ? 'bg-warning/20 text-warning' : 'bg-muted text-muted-foreground']"><Icon v-if="s.st === 'approved'" name="Check" :size="13"/><template v-else>{{ i + 1 }}</template></span>
        <span class="min-w-0 flex-1"><span class="block text-sm font-medium">{{ s.name }} · {{ s.who }}</span><span class="block text-xs text-muted-foreground">{{ s.st === 'approved' ? 'Approved ' + s.at : s.st === 'waiting' ? 'Waiting now' : s.st === 'cancelled' ? 'Cancelled' : 'Not yet' }}</span></span></li></ol></Card>
      <Card v-if="r.changes" title="What changes" icon="FilePen"><div v-for="c in r.changes" :key="c[0]" class="border-b py-2.5 text-sm last:border-0"><p class="text-xs text-muted-foreground">{{ c[0] }}</p><p><span class="text-muted-foreground line-through">{{ c[1] || 'Empty' }}</span> <Icon name="ArrowRight" :size="12" class="inline"/> <b>{{ c[2] || 'Empty' }}</b></p></div></Card>
      <Card title="Request" icon="ClipboardList"><Row k="Asked by" :v="userOf(r.by).name"/><Row k="When" :v="r.when"/><Row k="Note" :v="r.note || '–'"/></Card>
      <Card title="When approved" icon="Sparkles"><p class="pb-2 pt-1 text-sm text-muted-foreground">{{ r.effect }}</p></Card></div></div>
    <FooterBar v-if="mine"><div class="grid grid-cols-2 gap-2"><Btn v="outline" @click="remind"><Icon name="AlarmClock" :size="16"/>Send a reminder now</Btn><Btn v="destructive-outline" @click="cancel">Cancel request</Btn></div></FooterBar></div>` };

/* a user's page, from the Users list: who they are, how they sign in, their locations, main role, history; resend an
   invitation; send a link to set a new password (P168); remove them from the organization (or ask to, when the Owner
   made it wait) */
const RANK = { Owner: 0, Admin: 1, Cashier: 2 };
/* P168: why the reset link cannot be sent to this user, or '' when it can (never offered on yourself) */
const resetWhy = (u) => { const f = u.name.split(' ')[0];
  return RANK[u.role] < RANK[ME.value.role] ? f + '’s main role, ' + u.role + ', is above yours.'
    : u.st === 'invited' ? f + ' has not joined yet: resend the invitation instead.'
    : !u.email ? f + ' has no email to send the link to.' : ''; };
/* P168: what sending it does: the user waits for a new password, signed out everywhere; a newer link cancels the older one */
const sendReset = (u) => { u.reset = { at: 'Just now', until: '30 Dec' }; toast('Link sent: ' + u.name.split(' ')[0] + ' can set a new password from the email'); };
const ROLE_SAYS = { Admin: 'Manages users, locations and settings. What the Owner made wait, waits for her.', Cashier: 'Sells, takes payments and counts. Her changes wait for the Owner.' };
const UserPage = { components: { Header, Icon, Av, Pill, Btn, Card, Row, RecordTop, FooterBar, SetRow, Sheet },
  setup() {
    const u = computed(() => userOf(S.uid) || USERS[0]);
    const me = computed(() => u.value.id === ME.value.id);
    const twofa = computed(() => ({ app: 'Authenticator app', email: 'Code by email', '': 'Not set up yet' })[u.value.twofa]);
    const locs = computed(() => u.value.locs.map(([id, role]) => [LOCATIONS.find(l => l.id === id) || { id, name: id }, role]));
    const asks = computed(() => waits('remove'));
    const pending = computed(() => MYREQS.find(r => r.about === u.value.id && r.kind === 'Remove from the organization' && r.st === 'waiting'));
    /* P168: Send a reset link, for Owners and Admins (Users.forceResetPassword); shown disabled with why, never on yourself */
    const canReset = computed(() => manager() && !me.value);
    const resetNo = computed(() => resetWhy(u.value));
    const resetAsks = computed(() => waits('reset'));
    const resetPending = computed(() => MYREQS.find(r => r.about === u.value.id && r.kind === 'Send a reset link' && r.st === 'waiting'));
    const resetLabel = computed(() => resetPending.value ? 'Waiting for approval' : resetAsks.value ? 'Request to send a reset link' : u.value.reset ? 'Send the link again' : 'Send a reset link');
    const reset = () => { const x = u.value, f = x.name.split(' ')[0];
      S.dialog = resetAsks.value
        ? { title: 'Ask to send ' + f + ' a reset link?', text: 'Sending a reset link waits for approval. ' + APPROVER + ' decides; until then ' + f + ' signs in as now.', action: 'Request to send', cancel: 'Cancel', ok: () => sendRequest({ icon: 'KeyRound', what: 'Send ' + x.name + ' a reset link', kind: 'Send a reset link', about: x.id, effect: x.name + ' is signed out everywhere and gets an email with a link to set a new password.' }) }
        : { title: 'Send ' + f + ' a link to set a new password?', text: f + ' is signed out on every phone and browser, and can’t sign in until a new password is set from the email to ' + x.email + '. The link works once, for 7 days.' + (x.reset ? ' The link sent earlier stops working.' : ''), action: 'Send the link', cancel: 'Cancel', ok: () => sendReset(x) }; };
    const role = ref('Cashier'); watch(() => S.sheet, (v) => { if (v === 'mainrole') role.value = u.value.role; });
    const setRole = () => { S.sheet = null; if (role.value === u.value.role) return; u.value.role = role.value; toast(u.value.name + ' is now ' + (role.value === 'Admin' ? 'an Admin' : 'a ' + role.value)); };
    const remove = () => { const x = u.value;
      S.dialog = asks.value
        ? { title: 'Ask to remove ' + x.name + '?', text: 'Removing a user waits for approval. ' + APPROVER + ' decides; until then ' + x.name + ' signs in as now.', action: 'Request to remove', cancel: 'Keep', ok: () => sendRequest({ icon: 'UserMinus', what: 'Remove ' + x.name, kind: 'Remove from the organization', about: x.id, effect: x.name + ' can no longer sign in to ' + ORG + '. What they did stays in the history, under their name.' }) }
        : { title: 'Remove ' + x.name + ' from ' + ORG + '?', text: x.name + ' can no longer sign in to ' + ORG + ', and their locations and roles here go. What they did stays in the history, under their name.', action: 'Remove', tone: 'destructive', cancel: 'Keep', ok: () => { USERS.splice(USERS.indexOf(x), 1); back(); toast(x.name + ' was removed'); } }; };
    return { S, u, me, twofa, locs, asks, pending, role, setRole, remove, ROLE_SAYS, toast, go, ORG, canReset, resetNo, resetAsks, resetPending, resetLabel, reset };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header :title="u.name" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-3 p-3 pb-6" data-testid="user-page">
      <RecordTop :title="u.name" :sub="u.email" :chips="[['UserCog', u.role], ['ShieldCheck', twofa], ['Clock', u.seen]]" :actions="u.phone ? [['Phone', 'Call', () => toast('Calling ' + u.phone)], ['Mail', 'Email', () => toast('Opening email')]] : []"><template #lead><Av :c="u" :size="48"/></template><template #status><Pill :tone="u.st === 'invited' || u.reset ? 'warning' : 'success'" class="!bg-white !text-neutral-900" data-testid="user-status">{{ u.st === 'invited' ? 'Invited' : u.reset ? 'Waiting for a new password' : 'Active' }}</Pill></template></RecordTop>
      <p v-if="u.reset" class="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm" data-testid="user-reset-sent"><Icon name="KeyRound" :size="16" class="mt-0.5 shrink-0 text-warning"/><span><b class="font-semibold">Waiting for a new password.</b> A link went to {{ u.email }} {{ u.reset.at.toLowerCase() }}; it works once, until {{ u.reset.until }}. Until then {{ u.name.split(' ')[0] }} can’t sign in.</span></p>
      <p v-if="resetPending" class="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm"><Icon name="Hourglass" :size="16" class="mt-0.5 shrink-0 text-warning"/>Sending {{ u.name }} a reset link waits for {{ resetPending.steps[0].who }}.</p>
      <p v-if="pending" class="flex items-start gap-2 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-sm"><Icon name="Hourglass" :size="16" class="mt-0.5 shrink-0 text-warning"/>Removing {{ u.name }} waits for {{ pending.steps[0].who }}.</p>
      <div v-if="u.st === 'invited'" class="rounded-xl border bg-card p-4"><p class="text-sm font-semibold">Not joined yet</p><p class="mt-0.5 text-sm text-muted-foreground">The invitation went to {{ u.email }} {{ u.seen.replace('Invited ', '') }}.</p><Btn v="outline" full class="mt-3" @click="toast('Invitation sent again to ' + u.email)"><Icon name="Send" :size="16"/>Resend invitation</Btn></div>
      <div class="overflow-hidden rounded-xl border bg-card"><SetRow icon="UserCog" title="Main role" :sub="u.role === 'Owner' ? 'The Owner can do everything' : ROLE_SAYS[u.role]" :value="u.role" :no-chev="u.role === 'Owner'" data-row="mainrole" @click="u.role !== 'Owner' && !me && (S.sheet = 'mainrole')"/></div>
      <Card title="Sign-in" icon="KeyRound"><Row k="Email" :v="u.email"/><Row k="Phone" :v="u.phone || 'Not set'"/><Row k="Username" :v="u.username || 'Not set'"/><Row k="Two-step" :v="twofa"/><Row k="Last active" :v="u.st === 'invited' ? 'Not yet' : u.seen.replace('Active ', '')"/></Card>
      <Card title="Locations" icon="MapPin"><button v-for="l in locs" :key="l[0].id" type="button" class="press flex w-full items-center gap-3 border-b py-2.5 text-left last:border-0" @click="S.locId = l[0].id; go('location')"><span class="min-w-0 flex-1"><span class="block break-words text-sm font-medium">{{ l[0].name }}</span><span class="block text-xs text-muted-foreground">{{ l[1] }} here and in the locations below</span></span><Icon name="ChevronRight" :size="16" class="text-muted-foreground/60"/></button></Card>
      <Card title="Recent activity" icon="History"><ol class="py-2"><li v-for="(h, i) in u.hist" :key="i" class="flex items-start gap-3 py-1.5"><span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted"><Icon :name="h[0]" :size="13" class="text-muted-foreground"/></span><span class="min-w-0"><span class="block text-sm">{{ h[1] }}</span><span class="block text-xs text-muted-foreground">{{ h[2] }}</span></span></li></ol></Card></div></div>
    <FooterBar><div v-if="canReset" class="pb-2"><Btn full v="outline" :disabled="!!resetNo || !!resetPending" data-testid="user-reset" @click="reset"><Icon name="KeyRound" :size="16"/>{{ resetLabel }}</Btn><p v-if="resetNo" class="pt-1.5 text-center text-xs text-muted-foreground" data-testid="user-reset-why">{{ resetNo }}</p></div>
      <p v-if="u.role === 'Owner'" class="py-2 text-center text-sm text-muted-foreground">The Owner can’t be removed.</p><p v-else-if="me" class="py-2 text-center text-sm text-muted-foreground">This is you. Change your password in Profile › Password.</p>
      <Btn v-else full :v="asks ? 'outline' : 'destructive-outline'" :disabled="!!pending" data-testid="user-remove" @click="remove"><Icon name="UserMinus" :size="16"/>{{ pending ? 'Waiting for approval' : asks ? 'Request to remove' : 'Remove from the organization' }}</Btn></FooterBar>
    <Sheet :open="S.sheet === 'mainrole'" title="Main role" :sub="u.name" @close="S.sheet = null"><div class="space-y-2 px-4 pb-4"><button v-for="r in ['Cashier', 'Admin']" :key="r" type="button" :aria-pressed="role === r" :class="['press flex w-full items-start gap-3 rounded-xl border p-3.5 text-left', role === r ? 'border-primary bg-primary/10' : '']" @click="role = r"><Icon :name="role === r ? 'CircleCheck' : 'Circle'" :size="20" :class="role === r ? 'text-primary' : 'text-muted-foreground'"/><span class="min-w-0"><span class="block text-sm font-semibold">{{ r }}</span><span class="block text-xs text-muted-foreground">{{ ROLE_SAYS[r] }}</span></span></button></div>
      <template #footer><Btn full @click="setRole">Save</Btn></template></Sheet></div>` };

/* Delegations: yours (who approves for you), and those asked of you; Ask a colleague */
const Delegations = { components: { Header, Icon, Av, Pill, Btn, Sheet, Field, DelegAsk, FooterBar },
  setup() {
    const mine = computed(() => DELEGS.filter(g => g.from === ME.value.id));
    const ofMe = computed(() => DELEGS.filter(g => g.to === ME.value.id));
    const who = computed(() => USERS.filter(u => u.id !== ME.value.id && u.st !== 'invited'));
    const N = reactive({ to: '', start: '2026-12-28', end: '', note: '', tried: false });
    const errs = computed(() => ({ to: !N.to ? 'Choose who approves for you.' : '', end: !N.end ? 'Choose an end date.' : N.end < N.start ? 'Ends before it starts.' : '' }));
    const open = () => { Object.assign(N, { to: '', start: '2026-12-28', end: '', note: '', tried: false }); S.sheet = 'askdeleg'; };
    const ask = () => { N.tried = true; if (errs.value.to || errs.value.end) return; DELEGS.unshift({ id: 'g' + Date.now(), from: ME.value.id, to: N.to, start: N.start, end: N.end, note: N.note.trim(), st: 'asked' }); S.sheet = null; toast('Asked: ' + userOf(N.to).name + ' answers in Waiting for you'); };
    const end = (g) => { const other = userOf(g.from === ME.value.id ? g.to : g.from).name; S.dialog = { title: 'End this delegation?', text: g.from === ME.value.id ? other + ' stops approving for you now.' : 'You stop approving for ' + other + ' now.', action: 'End it', tone: 'destructive', cancel: 'Keep it', ok: () => { g.st = 'ended'; toast('Delegation ended'); } }; };
    return { S, ME, mine, ofMe, who, N, errs, open, ask, end, userOf, fmtD, DG_ST, INPUT };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Delegations" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-3 p-3 pb-6" data-testid="delegations">
      <p class="px-1 text-sm text-muted-foreground">While you are away, a colleague approves for you. They answer first, and every decision shows both names.</p>
      <template v-if="ofMe.length"><p class="px-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Asked of you</p>
        <template v-for="g in ofMe" :key="g.id"><DelegAsk v-if="g.st === 'asked'" :g="g"/>
          <div v-else class="flex items-center gap-3 rounded-xl border bg-card px-4 py-3"><Av :c="userOf(g.from)" :size="36"/><span class="min-w-0 flex-1"><span class="block break-words text-sm font-medium">{{ userOf(g.from).name }}</span><span class="block text-xs text-muted-foreground">You approve for them, {{ fmtD(g.start) }} to {{ fmtD(g.end) }}<template v-if="g.note"> · {{ g.note }}</template></span></span>
            <span class="flex flex-col items-end gap-1"><Pill :tone="DG_ST[g.st][1]">{{ DG_ST[g.st][0] }}</Pill><button v-if="g.st === 'accepted'" type="button" class="press text-xs font-medium text-destructive" @click="end(g)">End</button></span></div></template></template>
      <p class="px-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Yours</p>
      <p v-if="!mine.length" class="rounded-xl border bg-card px-4 py-8 text-center text-sm text-muted-foreground">Nobody approves for you yet.</p>
      <div v-else class="divide-y overflow-hidden rounded-xl border bg-card"><div v-for="g in mine" :key="g.id" class="flex items-center gap-3 px-4 py-3" :data-deleg="g.id"><Av :c="userOf(g.to)" :size="36"/>
        <span class="min-w-0 flex-1"><span class="block break-words text-sm font-medium">{{ userOf(g.to).name }}</span><span class="block text-xs text-muted-foreground">Approves for you, {{ fmtD(g.start) }} to {{ fmtD(g.end) }}<template v-if="g.note"> · {{ g.note }}</template></span></span>
        <span class="flex flex-col items-end gap-1"><Pill :tone="DG_ST[g.st][1]">{{ DG_ST[g.st][0] }}</Pill><button v-if="g.st === 'asked' || g.st === 'accepted'" type="button" class="press text-xs font-medium text-destructive" @click="end(g)">End</button></span></div></div></div></div>
    <FooterBar><Btn full data-testid="ask-colleague" @click="open"><Icon name="Forward" :size="16"/>Ask a colleague</Btn></FooterBar>
    <Sheet :open="S.sheet === 'askdeleg'" title="Ask a colleague" sub="They approve for you, with their own name" tall @close="S.sheet = null"><div class="grid gap-3 px-4 pb-4" data-testid="ask-form">
      <div><p class="mb-1.5 text-sm font-medium">Who</p><div class="space-y-2"><button v-for="u in who" :key="u.id" type="button" :aria-pressed="N.to === u.id" :class="['press flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left', N.to === u.id ? 'border-primary bg-primary/10' : '']" @click="N.to = u.id"><Av :c="u" :size="32"/><span class="min-w-0 flex-1"><span class="block break-words text-sm font-medium">{{ u.name }}</span><span class="block text-xs text-muted-foreground">{{ u.role }}</span></span><Icon v-if="N.to === u.id" name="CircleCheck" :size="20" class="text-primary"/></button></div>
        <p v-if="N.tried && errs.to" class="mt-1.5 text-xs text-destructive">{{ errs.to }}</p></div>
      <div class="grid grid-cols-2 gap-2"><Field label="From"><input v-model="N.start" type="date" :class="INPUT"></Field><Field label="Until" :error="N.tried ? errs.end : ''"><input v-model="N.end" type="date" :min="N.start" :class="INPUT"></Field></div>
      <Field label="A note"><input v-model="N.note" placeholder="Annual leave" :class="INPUT"></Field></div>
      <template #footer><Btn full @click="ask">{{ N.to ? 'Ask ' + userOf(N.to).name.split(' ')[0] : 'Ask' }}</Btn></template></Sheet></div>` };
