/* ============================================================ alert settings, users, settings, sign in, lock and the phone's own states */
const AlertSettings = { components: { Header, Icon, Toggle, Sheet, Btn },
  setup() {
    const rules = [['low', 'Low stock', 'When a product is at or below its warning level'], ['undo', 'Requests for you', 'Undo a sale, change a payment, expenses, counts'], ['gaps', 'Count gaps', 'When a day closes with a gap'], ['late', 'Late deliveries', 'When a supplier bill is past due'], ['cust', 'Customers who owe', 'A reminder SMS to the customer']];
    const n = computed(() => Math.ceil(S.tmpl.length / 160));
    return { S, rules, n, toast };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Alerts and reminders"/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-4 p-3 pb-8"><p class="px-1 text-sm text-muted-foreground">In app is always on. Pick what else reaches you.</p>
      <div class="overflow-hidden rounded-xl border bg-card"><div class="grid grid-cols-[1fr_44px_44px] items-center gap-2 border-b px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"><span>Alert</span><span class="text-center">SMS</span><span class="text-center">Email</span></div>
        <div v-for="(r, i) in rules" :key="r[0]" :class="['grid grid-cols-[1fr_44px_44px] items-center gap-2 px-3.5 py-2.5', i ? 'border-t' : '']"><span class="min-w-0"><span class="block text-sm font-medium">{{ r[1] }}</span><span class="block text-xs text-muted-foreground">{{ r[2] }}</span></span>
          <span class="grid place-items-center"><Toggle :model-value="!!S.ch[r[0]][0]" :label="r[1] + ' by SMS'" @update:model-value="S.ch[r[0]][0] = $event ? 1 : 0"/></span><span class="grid place-items-center"><Toggle :model-value="!!S.ch[r[0]][1]" :label="r[1] + ' by email'" @update:model-value="S.ch[r[0]][1] = $event ? 1 : 0"/></span></div></div>
      <div class="overflow-hidden rounded-xl border bg-card"><div class="flex items-center gap-3 px-3.5 py-3"><span class="grid h-9 w-9 place-items-center rounded-md bg-muted"><Icon name="MoonStar" :size="16" class="text-muted-foreground"/></span><span class="min-w-0 flex-1"><span class="block text-sm font-medium">Quiet hours</span><span class="block text-xs text-muted-foreground">SMS is held from 22:00 to 06:00</span></span><Toggle v-model="S.quiet" label="Quiet hours"/></div>
        <button type="button" class="press flex w-full items-center gap-3 border-t px-3.5 py-3 text-left" @click="S.sheet = 'tmpl'"><span class="grid h-9 w-9 place-items-center rounded-md bg-muted"><Icon name="MessageSquareText" :size="16" class="text-muted-foreground"/></span><span class="min-w-0 flex-1"><span class="block text-sm font-medium">Message to customers who owe</span><span class="block break-words text-xs text-muted-foreground">{{ S.tmpl }}</span></span><Icon name="ChevronRight" :size="16" class="text-muted-foreground/60"/></button></div></div></div>
    <Sheet :open="S.sheet === 'tmpl'" title="Message to customers" sub="Their name and what they owe fill in by themselves" @close="S.sheet = null"><div class="px-4 pb-4"><textarea v-model="S.tmpl" rows="4" aria-label="Message" class="flex min-h-[96px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"></textarea><p class="mt-2 flex justify-between text-xs text-muted-foreground"><span>{{ S.tmpl.length }} characters</span><span>{{ n }} SMS each</span></p><p class="mt-3 text-xs text-muted-foreground">Use {name} and {amount}.</p></div><template #footer><Btn full @click="S.sheet = null; toast('Message saved')">Save</Btn></template></Sheet></div>` };

const Users = { components: { Header, Icon, Av, Pill, Btn, Seg, Fab, Sheet, RowsCard },
  setup() { const role = ref('Cashier'); const email = ref(''); return { USERS, role, email, S, toast, go }; },
  template: `<div class="relative flex min-h-0 flex-1 flex-col"><Header title="Users"/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="p-3 pb-20"><RowsCard><button v-for="(u, i) in USERS" :key="u.id" type="button" :class="['press flex w-full items-center gap-3 px-3.5 py-2.5 text-left', i ? 'border-t' : '']" :data-user="u.id" @click="S.uid = u.id; go('user')"><Av :c="u" :size="36"/><span class="min-w-0 flex-1"><span class="block break-words text-sm font-medium">{{ u.name }}</span><span v-if="u.reset" class="flex items-center gap-1 break-words text-xs font-medium text-warning" data-testid="user-row-reset"><Icon name="KeyRound" :size="12" class="shrink-0"/>Waiting for a new password</span><span v-else class="block break-words text-xs text-muted-foreground">{{ u.email }} · {{ u.seen }}</span></span><span class="flex flex-col items-end gap-1"><Pill :tone="u.role === 'Owner' ? 'primary' : 'muted'">{{ u.role }}</Pill><Pill v-if="u.st === 'invited'" tone="warning">Invited</Pill></span><Icon name="ChevronRight" :size="16" class="shrink-0 text-muted-foreground/60"/></button></RowsCard></div></div>
    <Fab icon="UserPlus" label="Invite someone" @click="S.sheet = 'invite'"/>
    <Sheet :open="S.sheet === 'invite'" title="Invite someone" sub="They get a link by email" @close="S.sheet = null"><div class="space-y-3 px-4 pb-4"><input v-model="email" type="email" placeholder="Email address" aria-label="Email address" class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"><Seg v-model="role" :tabs="[{ id: 'Cashier', label: 'Cashier' }, { id: 'Owner', label: 'Owner' }]"/><p class="text-xs text-muted-foreground">{{ role === 'Cashier' ? 'A cashier sells, takes payments and counts. Her changes wait for you.' : 'An owner can do everything.' }}</p></div>
      <template #footer><Btn full :disabled="!email" @click="S.sheet = null; toast('Invitation sent to ' + email)">Send invitation</Btn></template></Sheet></div>` };

const SettingsPage = { components: { Header, Icon, Toggle, Btn, SetRow },
  setup() { const name = ref('Office Shop'), tz = 'Africa/Dar_es_Salaam', accent = ref('blue');
    const rulesOn = computed(() => NRULES.filter(r => r.on).length);
    const lacking = computed(() => USERS.filter(u => u.st !== 'invited' && u.twofa !== 'app').length);   // P167: users who have joined and have no authenticator app
    return { S, NRULES, rulesOn, lacking, name, tz, accent, go, toast, sw: [['blue', '#2f6fe0'], ['teal', '#14937f'], ['violet', '#7c5ad8'], ['rose', '#d6456a'], ['amber', '#d06d0a']] }; },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Settings"/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-4 p-3 pb-8">
      <div><p class="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Shop</p><div class="space-y-3 rounded-xl border bg-card p-4"><label class="block text-sm font-medium">Shop name<input v-model="name" class="mt-1.5 flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"></label>
        <div class="flex items-center justify-between text-sm"><span class="text-muted-foreground">Money</span><span class="font-medium">TZS, whole shillings</span></div><div class="flex items-center justify-between text-sm"><span class="text-muted-foreground">Time zone</span><span class="font-medium">{{ tz }}</span></div></div></div>
      <div><p class="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Color</p><div class="flex gap-3 rounded-xl border bg-card p-4"><button v-for="c in sw" :key="c[0]" type="button" :aria-label="c[0]" :aria-pressed="accent === c[0]" class="press grid h-9 w-9 place-items-center rounded-full ring-offset-2 ring-offset-background" :class="accent === c[0] ? 'ring-2 ring-foreground' : ''" :style="{ background: c[1] }" @click="accent = c[0]; toast('Color changes for everyone')"><Icon v-if="accent === c[0]" name="Check" :size="16" class="text-white"/></button></div></div>
      <div><p class="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Organization</p><div class="divide-y overflow-hidden rounded-xl border bg-card"><SetRow icon="BellRing" title="Notification rules" :sub="rulesOn + ' of ' + NRULES.length + ' on · who is told, and how'" data-row="notifrules" @click="go('notifrules')"/><SetRow icon="Tags" title="Statuses" sub="Rename and recolor each workflow’s steps" data-row="statuses" @click="go('statuses')"/><SetRow icon="MapPin" title="Locations" sub="The organization’s places" data-row="locations" @click="go('locations')"/></div></div>
      <div><p class="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Security</p><div class="flex items-center gap-3 rounded-xl border bg-card px-3.5 py-3"><span class="min-w-0 flex-1"><span class="block text-sm font-medium">Require two-step verification</span><span class="block text-xs text-muted-foreground">Users without it are asked to set it up before they can continue.<template v-if="lacking">{{ " " }}<span class="font-medium text-foreground" data-testid="twostep-lacking">{{ lacking }} {{ lacking === 1 ? 'user still needs' : 'users still need' }} to.</span></template></span></span><Toggle v-model="S.require2fa" label="Require two-step verification"/></div></div>
      <div><p class="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Receipt</p><button type="button" class="press flex w-full items-center gap-3 rounded-xl border bg-card px-3.5 py-3 text-left" @click="go('receiptsettings')"><span class="grid h-9 w-9 place-items-center rounded-md bg-muted"><Icon name="ReceiptText" :size="19"/></span><span class="min-w-0 flex-1"><span class="block text-sm font-medium">Receipt</span><span class="block text-xs text-muted-foreground">Logo, words and what shows on the paper</span></span><Icon name="ChevronRight" :size="18" class="text-muted-foreground"/></button></div>
      <div><p class="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">This phone</p><div class="overflow-hidden rounded-xl border bg-card"><button type="button" class="press flex w-full items-center gap-3 px-3.5 py-3 text-left" @click="go('phonestatus')"><span class="grid h-9 w-9 place-items-center rounded-md bg-muted"><Icon name="Smartphone" :size="19"/></span><span class="min-w-0 flex-1"><span class="block text-sm font-medium">Phone status</span><span class="block text-xs text-muted-foreground">Battery, network and signal, kept for 24 hours</span></span><Icon name="ChevronRight" :size="18" class="text-muted-foreground"/></button><button type="button" class="press flex w-full items-center gap-3 border-t px-3.5 py-3 text-left" @click="go('trailmap')"><span class="grid h-9 w-9 place-items-center rounded-md bg-muted"><Icon name="MapPin" :size="19"/></span><span class="min-w-0 flex-1"><span class="block text-sm font-medium">Where this phone was</span><span class="block text-xs text-muted-foreground">A map of today's path and stops</span></span><Icon name="ChevronRight" :size="18" class="text-muted-foreground"/></button></div></div>
      <Btn full @click="toast('Settings saved')">Save settings</Btn></div></div></div>` };

/* ---- before you are in: sign in, the code, the lock, a session that ended
   P137: updating never needs a sign-in. A newer version is a card at the top (Update now, in place); the foot is
   "Check for updates · <version>", which asks now and says what it found. */
const AUTH_UPD = reactive({ state: 'idle', pct: 0 });
const AuthShell = { props: { title: String, sub: String }, components: { Icon, Btn },
  setup() {
    const check = () => { AUTH_UPD.state = 'checking'; setTimeout(() => { AUTH_UPD.state = AUTH_UPD.state === 'checking' && AUTH_UPD.found ? 'available' : 'current'; AUTH_UPD.found = !AUTH_UPD.found; }, 700); };
    const update = () => { AUTH_UPD.state = 'downloading'; AUTH_UPD.pct = 0; const t = setInterval(() => { AUTH_UPD.pct = Math.min(100, AUTH_UPD.pct + 9); if (AUTH_UPD.pct === 100) { clearInterval(t); AUTH_UPD.state = 'install'; } }, 180); };
    return { U: AUTH_UPD, REL, check, update, toast };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col bg-background"><div class="scroll flex min-h-0 flex-1 flex-col overflow-y-auto" :style="{ paddingBottom: 'var(--sa-bottom)' }">
    <div class="top shrink-0 px-6 pb-12" :style="{ paddingTop: 'calc(40px + var(--sa-top))' }" data-testid="auth-top"><span class="grid h-12 w-12 place-items-center rounded-xl bg-white/15"><Icon name="Store" :size="22"/></span><h1 class="mt-5 text-2xl font-bold leading-tight tracking-tight">{{ title }}</h1><p class="mt-1 text-sm text-white/75">{{ sub }}</p></div>
    <div class="relative -mt-6 flex flex-1 flex-col rounded-t-3xl bg-background px-6 pt-7">
    <div v-if="U.state === 'available' || U.state === 'downloading' || U.state === 'install'" class="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-4" role="status"><div class="flex items-start gap-3"><span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Icon name="Download" :size="18"/></span><div class="min-w-0 flex-1"><p class="text-sm font-semibold">Bootbox {{ REL.name }} is ready</p><p class="mt-0.5 text-xs text-muted-foreground">{{ REL.summary }}</p><p class="mt-0.5 text-xs text-muted-foreground">It is {{ REL.mb }} MB. Your data stays.</p></div></div>
      <div v-if="U.state === 'downloading'" class="mt-3"><p class="text-xs font-medium tnum">Downloading the update… {{ U.pct }}%</p><div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-primary/15"><div class="h-full rounded-full bg-primary" :style="{ width: U.pct + '%' }"></div></div></div>
      <Btn v-else full class="mt-3" @click="U.state === 'install' ? toast('Android opens its installer') : update()"><Icon name="Download" :size="16"/>{{ U.state === 'install' ? 'Install' : 'Update now' }}</Btn></div>
    <slot/>
    <div class="mt-auto pb-3 pt-6 text-center text-xs text-muted-foreground"><button type="button" class="font-medium text-primary" @click="check">Check for updates</button> · {{ REL.have }}<span v-if="U.state === 'checking'" class="block pt-1">Checking…</span><span v-else-if="U.state === 'current'" class="block pt-1">You have the latest version</span></div></div></div></div>` };
const SignIn = { components: { AuthShell, Btn },
  setup() { return { S, go, tab, toast }; },
  template: `<AuthShell title="Bootbox" sub="Business at your finger tips"><form class="grid gap-4" @submit.prevent="S.route = 'twofa'">
    <label class="grid gap-1.5 text-sm font-medium">Email<input type="email" value="amina@bootbox.uzasystems.com" autocomplete="username" class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"></label>
    <label class="grid gap-1.5 text-sm font-medium">Password<input type="password" value="password" autocomplete="current-password" class="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"></label>
    <button type="button" class="justify-self-end text-sm font-medium text-primary" @click="toast('We email you a link')">Forgot password?</button><button class="press inline-flex h-9 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground shadow-sm">Sign in</button></form></AuthShell>` };
const TwoStep = { components: { AuthShell, Btn },
  setup() { const d = ref(['4', '8', '2', '', '', '']); return { d, S, tab, toast }; },
  template: `<AuthShell title="Check your email" sub="We sent a 6-digit code to a***@bootbox.uzasystems.com"><div class="mb-5 flex justify-center gap-1.5"><input v-for="(x, i) in d" :key="i" v-model="d[i]" maxlength="1" inputmode="numeric" :aria-label="'Digit ' + (i + 1)" class="h-12 w-10 rounded-md border border-input bg-background text-center text-lg font-semibold tnum shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"></div>
    <Btn full @click="tab('home')">Verify</Btn><button type="button" class="mt-3 w-full text-center text-sm text-muted-foreground" @click="toast('A new code is on its way')">Resend in 0:42</button></AuthShell>` };
const LockView = { components: { Icon },
  setup() { const mode = ref('bio'), pin = ref(''); const key = (k) => { if (k === 'x') pin.value = pin.value.slice(0, -1); else if (pin.value.length < 4) pin.value += k; if (pin.value.length === 4) setTimeout(() => { pin.value = ''; tab('home'); }, 250); };
    return { mode, pin, key, S, tab }; },
  template: `<div class="flex min-h-0 flex-1 flex-col bg-background px-6 text-center" :style="{ paddingTop: 'calc(48px + var(--sa-top))', paddingBottom: 'calc(20px + var(--sa-bottom))' }">
    <span class="mx-auto grid h-14 w-14 place-items-center rounded-xl bg-primary text-primary-foreground"><Icon name="Store" :size="26"/></span><h1 class="mt-4 text-xl font-semibold">Bootbox is locked</h1><p class="mt-1 text-sm text-muted-foreground">{{ mode === 'bio' ? 'Use your fingerprint to open it.' : 'Enter your PIN.' }}</p>
    <div v-if="mode === 'pin'" class="mt-6 flex justify-center gap-3"><span v-for="i in 4" :key="i" :class="['h-3 w-3 rounded-full border-2 border-primary', pin.length >= i ? 'bg-primary' : '']"></span></div>
    <div class="min-h-0 flex-1"></div>
    <div v-if="mode === 'pin'" class="mx-auto mb-4 grid w-full max-w-[260px] grid-cols-3 gap-3"><button v-for="k in ['1','2','3','4','5','6','7','8','9','','0','x']" :key="k" type="button" :disabled="k === ''" :class="['press grid h-12 place-items-center rounded-full text-lg font-semibold', k === '' ? 'invisible' : 'border bg-card']" :aria-label="k === 'x' ? 'Delete' : k" @click="key(k)"><Icon v-if="k === 'x'" name="Delete" :size="20"/><template v-else>{{ k }}</template></button></div>
    <button v-if="mode === 'bio'" type="button" class="press mx-auto inline-flex h-9 w-full max-w-[260px] items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground shadow-sm" @click="tab('home')"><Icon name="Fingerprint" :size="18"/>Use fingerprint</button>
    <button type="button" class="mt-3 text-sm font-medium text-primary" @click="mode = mode === 'bio' ? 'pin' : 'bio'">{{ mode === 'bio' ? 'Use PIN instead' : 'Use fingerprint instead' }}</button><button type="button" class="mt-2 text-xs text-muted-foreground" @click="S.route = 'login'">Sign out</button></div>` };
const SessionEnded = { components: { AuthShell, Icon, Btn },
  setup() { return { S }; },
  template: `<AuthShell title="You were signed out" sub="For safety, Bootbox asks you to sign in again. What you had open is kept on this phone for this account."><Btn full @click="S.route = 'login'"><Icon name="LogIn" :size="16"/>Sign in again</Btn></AuthShell>` };

/* the phone's states: no signal, an update (P79: one short offer, one update card, the required screen) */
const NetBar = { components: { Icon }, setup() { return { S, toast, SYNCS }; },
  template: `<div v-if="S.net === 'offline' && SYNCS.mode !== 'phone'" class="relative z-[55] flex shrink-0 items-center gap-2 bg-warning/15 px-3 py-1.5 text-xs text-warning" :style="{ paddingTop: 'calc(6px + var(--sa-real))' }" role="status"><Icon name="WifiOff" :size="14"/><span class="flex-1">{{ SYNCS.mode === 'sync' ? 'No signal · keep working. Your changes wait and are sent when it is back.' : 'Offline · showing figures from 3 min ago. Nothing can be saved.' }}</span><button type="button" class="font-semibold underline" @click="S.net = 'online'; toast('Updated just now')">Try again</button></div>` };
/* P79: the release on offer (made up) and the installed one */
const REL = { name: '1.1.0', build: 5, have: '1.0.2', haveBuild: 3, mb: 18, date: '12 Nov 2026', summary: 'Faster start and a clearer receipt',
  changes: [['NEW', 'Sparkles', 'Search in every list'], ['IMPROVED', 'TrendingUp', 'The till opens in half the time'], ['FIXED', 'Wrench', 'A draft sale came back twice after a restart']] };
const UPD = reactive({ step: 'start', pct: 0, at: '09:41' });
const startDownload = () => { UPD.step = 'downloading'; UPD.pct = 0; const t = setInterval(() => { UPD.pct = Math.min(100, UPD.pct + 17); if (UPD.pct >= 100) { clearInterval(t); UPD.step = 'ready'; } }, 350); };
const UpdateOffer = { components: { Btn }, setup() { const later = () => { S.update = null; toast('Later: ' + REL.name + ' waits in Profile'); }; const update = () => { S.update = null; UPD.step = 'start'; go('update'); startDownload(); }; return { S, REL, later, update }; },
  template: `<div v-if="S.update === 'available'" class="absolute inset-0 z-[80] grid place-items-center bg-black/50 px-6" @click.self="later"><transition name="pop" appear><div class="w-full rounded-xl bg-background p-5 shadow-2xl" role="dialog" aria-labelledby="upd-offer-title" data-testid="update-offer">
    <h2 id="upd-offer-title" class="text-base font-semibold">Bootbox {{ REL.name }} is ready</h2><p class="mt-1.5 text-sm text-muted-foreground">{{ REL.summary }}. It is {{ REL.mb }} MB. Your data stays.</p>
    <p class="mt-3 text-xs text-muted-foreground">Android asks once to let Bootbox install updates.</p>
    <div class="mt-4 grid grid-cols-2 gap-2"><Btn v="outline" @click="later">Later</Btn><Btn @click="update">Update</Btn></div></div></transition></div>` };
const UpdatePage = { components: { Header, Icon, Btn },
  setup() {
    const view = computed(() => UPD.step);
    const ICON = { start: 'Download', downloading: 'Download', ready: 'PackageCheck', current: 'CircleCheck' };
    const headline = computed(() => ({ start: 'Bootbox ' + REL.name + ' is ready', downloading: 'Bootbox ' + REL.name + ' is ready', ready: 'The update is downloaded', current: 'You are on the latest version' })[UPD.step]);
    const tone = computed(() => UPD.step === 'current' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary');
    const install = () => { toast('Android’s installer opens: tap Install'); setTimeout(() => { UPD.step = 'current'; }, 900); };
    const check = () => { UPD.at = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); toast('Checked just now'); };
    return { UPD, REL, view, ICON, headline, tone, startDownload, install, check, cancel: () => { UPD.step = 'start'; UPD.pct = 0; } };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="App update" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="p-3 pb-8">
      <section class="rise rounded-xl border bg-card p-4" role="status" aria-label="App update" data-testid="update-card">
        <div class="flex items-center gap-3"><span :class="['grid h-10 w-10 shrink-0 place-items-center rounded-full', tone]"><Icon :name="ICON[view]" :size="20"/></span>
          <span class="min-w-0 flex-1"><span class="block text-base font-semibold leading-tight">{{ headline }}</span><span class="block text-xs text-muted-foreground tnum">Checked at {{ UPD.at }}</span></span></div>
        <dl class="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
          <div><dt class="text-xs text-muted-foreground">Installed</dt><dd class="font-medium tnum">{{ view === 'current' ? REL.name + ' (build ' + REL.build + ')' : REL.have + ' (build ' + REL.haveBuild + ')' }}</dd></div>
          <div><dt class="text-xs text-muted-foreground">Newest</dt><dd class="font-medium tnum">{{ REL.name }} (build {{ REL.build }})</dd></div>
          <div><dt class="text-xs text-muted-foreground">Released</dt><dd class="font-medium tnum">{{ REL.date }}</dd></div>
          <div><dt class="text-xs text-muted-foreground">Size</dt><dd class="font-medium tnum">{{ REL.mb }} MB</dd></div></dl>
        <ul v-if="view !== 'current'" class="mt-3 grid gap-1.5 text-sm text-muted-foreground"><li v-for="c in REL.changes" :key="c[2]" class="flex items-start gap-2"><Icon :name="c[1]" :size="15" class="mt-0.5 shrink-0 text-primary"/><span class="min-w-0">{{ c[2] }}</span></li></ul>
        <div class="mt-4">
          <div v-if="view === 'downloading'" aria-live="polite"><div class="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" :aria-valuenow="UPD.pct" aria-valuemin="0" aria-valuemax="100"><div class="h-full rounded-full bg-primary transition-[width]" :style="{ width: UPD.pct + '%' }"></div></div>
            <p class="mt-1.5 flex justify-between text-xs text-muted-foreground tnum"><span>Downloading the update… {{ UPD.pct }}%</span><button type="button" class="press font-medium text-primary" @click="cancel">Cancel</button></p>
            <p class="mt-2 text-xs text-muted-foreground">Version {{ REL.name }} · {{ REL.mb }} MB. You can leave this page; the download carries on.</p></div>
          <template v-else-if="view === 'start'"><Btn full @click="startDownload"><Icon name="Download" :size="16"/>Download {{ REL.name }}</Btn></template>
          <template v-else-if="view === 'ready'"><Btn full @click="install"><Icon name="PackageOpen" :size="16"/>Install</Btn><p class="mt-2 text-xs text-muted-foreground">Tap Install on the next screen. If Google Play Protect says “App scan recommended”, tap More details, then Install without scanning.</p></template>
          <Btn v-else v="outline" full @click="check"><Icon name="RefreshCw" :size="16"/>Check now</Btn></div></section>
      <p class="mt-3 px-1 text-xs text-muted-foreground">Bootbox asks one public page for the newest version number. It sends nothing about you or this phone. The file is checked before Android installs it, and Android only accepts an update signed with the same key, so your data stays.</p></div></div></div>` };
const UpdateRequired = { components: { Icon, Btn }, setup() { return { S, toast, REL }; },
  template: `<div v-if="S.update === 'required'" class="absolute inset-0 z-[110] flex flex-col items-center justify-center bg-background px-6 text-center" role="alertdialog" aria-modal="true" aria-labelledby="upd-req-title"><span class="grid h-14 w-14 place-items-center rounded-2xl bg-primary text-primary-foreground"><Icon name="Store" :size="26"/></span><h2 id="upd-req-title" class="mt-5 text-xl font-semibold">Update Bootbox to keep going</h2><p class="mt-2 text-sm text-muted-foreground">This version has to be updated before it can be used again. The update takes a minute; nothing you saved is lost.</p><div class="mt-6 w-full"><Btn full @click="toast('Downloading the update…')"><Icon name="Download" :size="16"/>Update now</Btn></div><p class="mt-3 text-xs text-muted-foreground tnum">Version {{ REL.have }} (build {{ REL.haveBuild }}) · needs build {{ REL.build }} or newer</p></div>` };

/* P162: the open-source software in the app, each with its own license text. The build makes the list from what is really
   in the app; these few stand for it. It is in the app, so it opens with no signal. */
const MIT = (who) => 'MIT License\n\nCopyright (c) ' + who + '\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction […]\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND […]';
const LICENSES = [
  ['Geist', '5.2.8', 'OFL-1.1', 'Copyright 2024 The Geist Project Authors\n\nThis Font Software is licensed under the SIL Open Font License, Version 1.1. […]'],
  ['Laravel', '13.17.0', 'MIT', MIT('Taylor Otwell')], ['Leaflet', '1.9.4', 'BSD-2-Clause', 'BSD 2-Clause License\n\nCopyright (c) 2010-2023, Volodymyr Agafonkin\n\nRedistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met: […]'],
  ['Lucide', '0.453.0', 'ISC', 'ISC License\n\nCopyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). […]'],
  ['Pinia', '3.0.4', 'MIT', MIT('2019-present Eduardo San Martin Morote')], ['Vue', '3.5.43', 'MIT', MIT('2018-present, Yuxi (Evan) You')]];
const LicensesPage = { components: { Header, Icon },
  setup() { const at = ref(''); return { LICENSES, at }; },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Open-source licenses" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-3 p-3 pb-8" data-testid="licenses">
      <p class="px-2 text-sm text-muted-foreground">Bootbox is built with this software. Thank you to everyone who made it.</p>
      <div class="divide-y overflow-hidden rounded-xl border bg-card"><div v-for="l in LICENSES" :key="l[0]">
        <button type="button" class="press flex min-h-[48px] w-full items-center gap-3 px-4 py-2.5 text-left" :aria-expanded="at === l[0]" @click="at = at === l[0] ? '' : l[0]"><span class="min-w-0 flex-1"><span class="block break-words text-sm font-medium">{{ l[0] }}</span><span class="block text-xs text-muted-foreground">{{ l[1] }} · {{ l[2] }}</span></span><Icon :name="at === l[0] ? 'ChevronUp' : 'ChevronDown'" :size="18" class="shrink-0 text-muted-foreground/60"/></button>
        <p v-if="at === l[0]" class="whitespace-pre-wrap break-words border-t bg-muted/30 px-4 py-3 text-xs leading-relaxed text-muted-foreground">{{ l[3] }}</p></div></div></div></div></div>` };

/* P119: Background health, the checks the modules supply (made up: the example's reminders, on an Infinix) */
const HEALTH = reactive({ exact: false, autostart: 'blocked' });
const BackgroundHealth = { components: { Header, Icon, Btn },
  setup() {
    const checks = computed(() => [
      { key: 'reminders.notifications', icon: 'Bell', title: 'Notifications', why: 'So Bootbox can show you a reminder.', ok: true, now: 'Allowed', fix: 'Review' },
      { key: 'reminders.exact', icon: 'AlarmClock', title: 'Alarms and reminders', why: 'So reminders fire at the minute, not a few minutes late.', ok: HEALTH.exact, now: HEALTH.exact ? 'Allowed' : 'Not allowed: reminders may be late', fix: HEALTH.exact ? 'Review' : 'Fix', run: () => { HEALTH.exact = true; toast('Back from Android’s settings: checked again'); } },
      { key: 'reminders.battery', icon: 'BatteryCharging', title: 'Battery: unrestricted', why: 'So the phone does not stop Bootbox in the background.', ok: true, now: 'Unrestricted', fix: 'Review' },
      { key: 'reminders.autostart', icon: 'Power', title: 'Auto-start', why: 'This phone does not start a closed app unless it is allowed to start by itself. Phone Master > Toolbox > Auto-start management > Bootbox.',
        ok: HEALTH.autostart === 'confirmed' || HEALTH.autostart === 'proven',
        now: { blocked: 'Blocked until you allow it', confirmed: 'Allowed (you confirmed it). Restarting the phone will check it.', proven: 'Allowed: it started by itself after the last restart', disproven: 'Not working: after the last restart Bootbox did not start by itself. Allow it again.' }[HEALTH.autostart],
        fix: 'Open settings', run: () => toast('Phone Master’s auto-start list opens'),
        confirm: HEALTH.autostart === 'blocked' || HEALTH.autostart === 'disproven' ? 'I allowed it' : null, undo: HEALTH.autostart === 'confirmed' ? 'Not allowed? Ask again' : null }
    ]);
    const needs = computed(() => checks.value.filter(c => !c.ok).length);
    const run = (c) => c.run ? c.run() : toast('Android’s settings open');
    return { checks, needs, run, HEALTH, toast };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Background health" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-3 p-3 pb-8" data-testid="background-health">
      <section :class="['rise flex items-start gap-3 rounded-xl border p-4', needs ? 'border-warning/40 bg-warning/10' : 'border-success/40 bg-success/10']" role="status"><Icon :name="needs ? 'TriangleAlert' : 'ShieldCheck'" :size="22" class="mt-0.5 shrink-0"/>
        <div class="min-w-0"><p class="font-semibold">{{ needs ? needs + (needs === 1 ? ' thing can' : ' things can') + ' stop Bootbox in the background' : 'All good' }}</p><p class="mt-0.5 text-sm text-muted-foreground">{{ needs ? 'Fix them so Bootbox keeps working with the app closed.' : 'Bootbox keeps working with the app closed.' }}</p></div></section>
      <section v-for="c in checks" :key="c.key" class="rounded-xl border bg-card p-4" :data-testid="'health-' + c.key"><div class="flex items-start gap-3">
        <span :class="['grid h-10 w-10 shrink-0 place-items-center rounded-lg', c.ok ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning']"><Icon :name="c.icon" :size="20"/></span>
        <div class="min-w-0 flex-1"><div class="flex items-start justify-between gap-2"><p class="font-semibold">{{ c.title }}</p><span :class="['inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium', c.ok ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning']"><Icon :name="c.ok ? 'Check' : 'TriangleAlert'" :size="12"/>{{ c.ok ? 'OK' : 'Needs attention' }}</span></div>
          <p class="mt-0.5 text-sm text-muted-foreground">{{ c.why }}</p><p class="mt-1 text-sm">Now: {{ c.now }}</p>
          <div :class="['mt-3 grid gap-2', c.confirm ? 'grid-cols-2' : 'justify-items-end']"><Btn :v="c.ok || c.confirm ? 'outline' : 'primary'" @click="run(c)">{{ c.fix }}</Btn><Btn v-if="c.confirm" @click="HEALTH.autostart = 'confirmed'">{{ c.confirm }}</Btn></div>
          <div v-if="c.undo" class="mt-2 flex justify-end"><button type="button" class="press text-xs font-medium text-primary" :data-testid="'health-' + c.key + '-undo'" @click="HEALTH.autostart = 'blocked'">{{ c.undo }}</button></div></div></div></section>
      <h3 class="px-1 pt-2 text-sm font-semibold">What runs in the background</h3>
      <div class="overflow-hidden rounded-xl border bg-card"><div class="flex items-center gap-3 px-4 py-3"><span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-muted"><Icon name="Bell" :size="18"/></span><div class="min-w-0"><p class="text-sm font-medium">Last reminder fired 08:00</p><p class="break-words text-xs text-muted-foreground">Count the drawer</p></div></div>
        <div class="flex items-center gap-3 border-t px-4 py-3"><span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-muted"><Icon name="AlarmClock" :size="18"/></span><div class="min-w-0"><p class="text-sm font-medium">Next reminder 18:00</p><p class="break-words text-xs text-muted-foreground">End-of-day count</p></div></div></div>
      <div class="grid grid-cols-2 gap-2"><Btn v="outline" @click="toast('Reminder on its way')"><Icon name="BellRing" :size="16"/>Test reminder</Btn><Btn v="outline" @click="toast('Alarm on its way')"><Icon name="AlarmClock" :size="16"/>Test alarm</Btn></div>
      <Btn v="outline" full @click="toast('Checked just now')"><Icon name="RefreshCw" :size="16"/>Check now</Btn></div></div></div>` };
