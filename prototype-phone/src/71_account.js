/* ============================================================ P166: your account on the phone: your details, password, two-step, trusted devices
   The same things the web's Profile does, with the same rules: a new email or phone is confirmed by a 6-digit code sent to
   it before it changes (the password is asked first), and the old one is told; a new password signs out the other phones
   and browsers; two-step is always there (a code by email), and an authenticator app takes its place once it is set up. */
const INPUT = 'flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-ring';
const ORG = 'Office Shop';
const meUser = () => USERS.find(u => u.id === ME.value.id) || USERS[0];

/* a labelled field of a sheet's form, its error under it */
const Field = { props: { label: String, error: String, hint: String },
  template: `<label class="grid gap-1.5 text-sm font-medium">{{ label }}<slot/><span v-if="error" class="text-xs font-normal text-destructive">{{ error }}</span><span v-else-if="hint" class="text-xs font-normal text-muted-foreground">{{ hint }}</span></label>` };
/* six boxes for a code; a paste or a keyboard's digits fill them */
const SixBoxes = { props: { modelValue: String, label: { type: String, default: 'Code' } }, emits: ['update:modelValue'],
  setup(p, { emit }) { const set = (e) => emit('update:modelValue', e.target.value.replace(/\D/g, '').slice(0, 6)); return { set }; },
  template: `<label class="relative block"><span class="sr-only">{{ label }}</span><input :value="modelValue" inputmode="numeric" autocomplete="one-time-code" maxlength="6" class="absolute inset-0 opacity-0" :aria-label="label" @input="set">
    <span class="flex justify-center gap-1.5" aria-hidden="true"><span v-for="i in 6" :key="i" :class="['grid h-12 w-10 place-items-center rounded-md border bg-background text-lg font-semibold tnum shadow-sm', (modelValue || '').length === i - 1 ? 'border-primary ring-2 ring-primary/30' : 'border-input']">{{ (modelValue || '')[i - 1] || '' }}</span></span></label>` };

/* ---- two-step and the devices that skip it */
const TWO = reactive({ app: false, step: '', code: '', qr: false, codes: ['K7Q2-9DMX', 'P4WN-63TR', 'H8ZC-2LQF', 'V3XJ-M5RB', 'T9GD-4KWN', 'B6YP-Q2HC', 'R5NL-8XVT', 'E2MF-7JZS'] });
const TWO_KEY = 'JBSW Y3DP EHPK 3PXP';
const otpauth = () => 'otpauth://totp/Bootbox:' + encodeURIComponent(ME.value.email) + '?secret=' + TWO_KEY.replace(/ /g, '') + '&issuer=Bootbox';
const twoHow = () => TWO.app ? 'Authenticator app' : 'Code by email';
const DEVICES = reactive([
  { id: 'd1', name: 'Tecno Spark 20', icon: 'Smartphone', what: 'Bootbox app', where: 'Dar es Salaam', when: 'Now', ip: '41.59.84.20', me: true },
  { id: 'd2', name: 'Chrome on Windows', icon: 'Monitor', what: 'Browser', where: 'Dar es Salaam', when: 'Yesterday, 16:02', ip: '196.249.97.14' },
  { id: 'd3', name: 'Firefox on a Mac', icon: 'Laptop', what: 'Browser', where: 'Arusha', when: '3 Dec', ip: '41.222.180.7' }
]);
/* the QR an authenticator app on another device scans (drawn, not a real code) */
const QR_CELLS = (() => { const n = 21, cells = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const eye = (a, b) => a < 7 && b < 7 && (a === 0 || a === 6 || b === 0 || b === 6 || (a > 1 && a < 5 && b > 1 && b < 5)); const inEye = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      const on = inEye ? eye(x % 14, y % 14) || eye(x - 14, y) || eye(x, y - 14) : ((x * 7 + y * 13 + x * y) % 5 < 2); if (on) cells.push([x, y]); } return cells; })();
/* a step that asks for the password first (new recovery codes, stopping the app): one sheet, its words and what it runs */
const PW = reactive({ title: '', text: '', action: '', tone: 'primary', ok: null, value: '', err: '' });
const askPassword = (o) => { Object.assign(PW, { tone: 'primary', ...o, value: '', err: '' }); S.sheet = 'pwask'; };

const TwoStepPage = { components: { Header, Icon, Btn, Pill, SetRow, SixBoxes },
  setup() {
    const start = () => { TWO.step = 'key'; TWO.code = ''; TWO.qr = false; };
    const copyKey = () => toast('Key copied');
    const openApp = () => toast('Your authenticator app opens with Bootbox filled in');
    const confirm = () => { if (TWO.code.length === 6) TWO.step = 'codes'; };
    const saved = () => { TWO.app = true; TWO.step = ''; meUser().twofa = 'app'; toast('Sign-in now asks for your app’s code'); };
    const newCodes = () => askPassword({ title: 'New recovery codes', text: 'Your old codes stop working. Type your password to make new ones.', action: 'Make new codes', ok: () => { TWO.step = 'codes'; TWO.codes = TWO.codes.map(c => c.split('').reverse().join('')); } });
    const stop = () => askPassword({ title: 'Stop using the app?', text: 'Sign-in asks for a code by email again. Type your password to stop.', action: 'Stop using the app', tone: 'destructive', ok: () => { TWO.app = false; meUser().twofa = 'email'; toast('Sign-in asks for a code by email again'); } });
    const qr = QR_CELLS;
    return { S, TWO, TWO_KEY, otpauth, twoHow, start, copyKey, openApp, confirm, saved, newCodes, stop, qr, toast, ORG, go };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Two-step verification" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-3 p-3 pb-8" data-testid="twostep">
      <section class="rise flex items-start gap-3 rounded-xl border bg-card p-4"><span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-success/15 text-success"><Icon name="ShieldCheck" :size="20"/></span>
        <div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-2"><p class="font-semibold">On</p><Pill tone="success">{{ twoHow() }}</Pill></div>
          <p class="mt-1 text-sm text-muted-foreground">{{ TWO.app ? 'Every sign-in asks for the code from your authenticator app, or one of your recovery codes.' : 'Every sign-in asks for a code we email you. An authenticator app on your phone gives the code instead, even without email.' }}</p></div></section>

      <template v-if="TWO.step === 'key'"><section class="rise rounded-xl border bg-card p-4" data-testid="twostep-key">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Step 1 of 2</p><p class="mt-1 font-semibold">Add Bootbox to your authenticator app</p>
        <p class="mt-1 text-sm text-muted-foreground">On this phone, open the app with the button. Or copy the key and type it into the app.</p>
        <div class="mt-3 flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2"><code class="min-w-0 flex-1 break-all font-mono text-sm font-semibold tracking-wider" aria-label="Setup key">{{ TWO_KEY }}</code><Btn v="outline" size="md" @click="copyKey"><Icon name="Copy" :size="15"/>Copy</Btn></div>
        <a :href="otpauth()" class="press mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm" data-testid="open-authenticator" @click.prevent="openApp"><Icon name="ExternalLink" :size="16"/>Open in authenticator app</a>
        <button type="button" class="press mt-3 flex w-full items-center justify-center gap-1.5 text-sm font-medium text-primary" :aria-expanded="TWO.qr" @click="TWO.qr = !TWO.qr"><Icon name="QrCode" :size="16"/>{{ TWO.qr ? 'Hide the QR code' : 'Another device? Show a QR code' }}</button>
        <div v-if="TWO.qr" class="mt-3 grid place-items-center gap-2"><svg viewBox="-2 -2 25 25" width="168" height="168" class="rounded-md border bg-white" role="img" aria-label="QR code for your authenticator app"><rect v-for="c in qr" :key="c[0] + '-' + c[1]" :x="c[0]" :y="c[1]" width="1" height="1" fill="#111"/></svg><p class="text-center text-xs text-muted-foreground">Scan it with the authenticator app on the other device.</p></div>
        <div class="mt-4 grid grid-cols-2 gap-2"><Btn v="outline" @click="TWO.step = ''">Cancel</Btn><Btn @click="TWO.step = 'code'">Next</Btn></div></section></template>

      <template v-else-if="TWO.step === 'code'"><section class="rise rounded-xl border bg-card p-4" data-testid="twostep-code">
        <p class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Step 2 of 2</p><p class="mt-1 font-semibold">Type the 6-digit code the app shows</p>
        <p class="mb-4 mt-1 text-sm text-muted-foreground">Codes change every 30 seconds.</p><SixBoxes v-model="TWO.code" label="Code from the app"/>
        <div class="mt-4 grid grid-cols-2 gap-2"><Btn v="outline" @click="TWO.step = 'key'">Back</Btn><Btn :disabled="TWO.code.length !== 6" @click="confirm">Turn on</Btn></div></section></template>

      <template v-else-if="TWO.step === 'codes'"><section class="rise rounded-xl border bg-card p-4" data-testid="twostep-codes">
        <p class="font-semibold">Your recovery codes</p><p class="mt-1 text-sm text-muted-foreground">Keep them somewhere safe. Each one signs you in once if your phone is not at hand. They are shown only now.</p>
        <ul class="mt-3 grid grid-cols-2 gap-1.5 rounded-md border bg-muted/50 p-3 font-mono text-sm font-semibold tnum"><li v-for="c in TWO.codes" :key="c" class="text-center">{{ c }}</li></ul>
        <div class="mt-3 grid grid-cols-2 gap-2"><Btn v="outline" @click="toast('Recovery codes copied')"><Icon name="Copy" :size="15"/>Copy</Btn><Btn v="outline" @click="toast('Android’s share list opens')"><Icon name="Share2" :size="15"/>Share</Btn></div>
        <Btn full class="mt-2" @click="saved">I have saved them</Btn></section></template>

      <template v-else>
        <Btn v-if="!TWO.app" full @click="start"><Icon name="Smartphone" :size="16"/>Use an authenticator app</Btn>
        <div v-else class="divide-y overflow-hidden rounded-xl border bg-card"><SetRow icon="KeyRound" title="New recovery codes" sub="Your old codes stop working" @click="newCodes"/>
          <SetRow v-if="!S.require2fa" icon="ShieldOff" title="Stop using the app" sub="Sign-in asks for a code by email again" danger @click="stop"/></div>
        <p v-if="TWO.app && S.require2fa" class="flex items-start gap-2 rounded-xl border bg-muted/40 px-4 py-3 text-sm text-muted-foreground" data-testid="twostep-required"><Icon name="Lock" :size="16" class="mt-0.5 shrink-0"/><span>{{ ORG }} asks everyone to use an authenticator app, so it stays on. An Owner or Admin can change this in Settings.</span></p></template>
    </div></div></div>` };

const TrustedDevices = { components: { Header, Icon, Btn, Pill },
  setup() {
    const others = computed(() => DEVICES.filter(d => !d.me));
    const forget = (d) => { S.dialog = { title: 'Forget ' + (d.me ? 'this phone' : d.name) + '?', text: 'Its next sign-in asks for the code again.', action: 'Forget', tone: 'destructive', cancel: 'Keep it', ok: () => { DEVICES.splice(DEVICES.indexOf(d), 1); toast('Device forgotten'); } }; };
    const forgetOthers = () => { S.dialog = { title: 'Forget the other ' + others.value.length + ' devices?', text: 'Each one asks for the code at its next sign-in. This phone stays trusted.', action: 'Forget them', tone: 'destructive', cancel: 'Keep them', ok: () => { others.value.forEach(d => DEVICES.splice(DEVICES.indexOf(d), 1)); toast('Other devices forgotten'); } }; };
    return { DEVICES, others, forget, forgetOthers };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Trusted devices" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-3 p-3 pb-8" data-testid="devices">
      <p class="px-1 text-sm text-muted-foreground">Phones and browsers you chose to remember when you signed in. They skip the code for 30 days. Forget one and it asks for the code next time.</p>
      <p v-if="!DEVICES.length" class="rounded-xl border bg-card px-4 py-8 text-center text-sm text-muted-foreground">No trusted devices. Choose “Remember this device for 30 days” when you sign in to skip the code there.</p>
      <div v-else class="divide-y overflow-hidden rounded-xl border bg-card"><div v-for="d in DEVICES" :key="d.id" class="flex items-center gap-3 px-4 py-3" :data-device="d.id">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted"><Icon :name="d.icon" :size="18" class="text-muted-foreground"/></span>
        <span class="min-w-0 flex-1"><span class="flex items-center gap-2"><span class="break-words text-sm font-medium">{{ d.name }}</span><Pill v-if="d.me" tone="primary">This phone</Pill></span>
          <span class="block break-words text-xs text-muted-foreground">{{ d.what }} · {{ d.where }} · {{ d.me ? 'In use now' : 'Last used ' + d.when }}</span><span class="block font-mono text-[11px] text-muted-foreground">{{ d.ip }}</span></span>
        <Btn v="ghost" size="md" class="text-destructive" @click="forget(d)">Forget</Btn></div></div>
      <Btn v-if="others.length" v="destructive-outline" full @click="forgetOthers"><Icon name="LogOut" :size="16"/>Forget all others</Btn></div></div></div>` };

const DET = reactive({ name: '', username: '', email: '', phone: '', password: '', step: 'form', code: '', tried: false });
/* ---- the account's sheets, over any page: your details (with the code step), password, the password asked again */
const AccountSheets = { components: { Sheet, Btn, Icon, Field, SixBoxes },
  setup() {
    const D = DET;
    const P = reactive({ current: '', next: '', again: '', tried: false });
    watch(() => S.sheet, (v) => { if (v === 'details') { const u = meUser(); Object.assign(D, { name: u.name, username: u.username, email: u.email, phone: u.phone, password: '', step: 'form', code: '', tried: false }); }
      if (v === 'password') Object.assign(P, { current: '', next: '', again: '', tried: false }); });
    const u = computed(() => meUser());
    const changed = computed(() => ({ name: D.name.trim() !== u.value.name, username: D.username.trim() !== u.value.username, email: D.email.trim() !== u.value.email, phone: D.phone.trim() !== u.value.phone }));
    const any = computed(() => Object.values(changed.value).some(Boolean));
    const needsPw = computed(() => changed.value.username || changed.value.email || changed.value.phone);
    const codeTo = computed(() => changed.value.email ? D.email.trim() : D.phone.trim());
    const dErr = computed(() => ({ name: !D.name.trim() ? 'Enter your name.' : '', email: !/^\S+@\S+\.\S+$/.test(D.email.trim()) ? 'Enter an email address.' : '', password: needsPw.value && !D.password ? 'Type your password to change how you sign in.' : '' }));
    const apply = () => { const x = u.value; x.name = D.name.trim(); x.username = D.username.trim(); x.email = D.email.trim(); x.phone = D.phone.trim(); x.ini = x.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(); };
    const save = () => { D.tried = true; if (Object.values(dErr.value).some(Boolean)) return;
      if (changed.value.email || changed.value.phone) { D.step = 'code'; D.code = ''; return; }
      apply(); S.sheet = null; toast(changed.value.username ? 'Saved. Your email is told about the new username' : 'Saved'); };
    const confirmCode = () => { const what = changed.value.email ? 'Email' : 'Phone'; apply(); S.sheet = null; toast(what + ' changed. The old one is told'); };
    const strong = computed(() => P.next.length >= 8 && /[a-z]/.test(P.next) && /[A-Z]/.test(P.next) && /\d/.test(P.next) && /[^A-Za-z0-9]/.test(P.next));
    const pErr = computed(() => ({ current: !P.current ? 'Type your current password.' : '', next: !strong.value ? 'The new password does not meet every rule yet.' : '', again: P.again !== P.next ? 'The two passwords are not the same.' : '' }));
    const changePw = () => { P.tried = true; if (Object.values(pErr.value).some(Boolean)) return; S.sheet = null; toast('Password changed. Your other phones and browsers are signed out'); };
    const pwOk = () => { if (!PW.value) { PW.err = 'Type your password.'; return; } S.sheet = null; const f = PW.ok; PW.ok = null; if (f) f(); };
    return { S, D, P, PW, changed, any, needsPw, codeTo, dErr, save, confirmCode, pErr, changePw, pwOk, INPUT, toast };
  },
  template: `<div>
    <Sheet :open="S.sheet === 'details'" :title="D.step === 'code' ? 'Enter the code' : 'Your details'" :sub="D.step === 'code' ? 'Sent to ' + codeTo : 'Your name, and how you sign in'" @close="S.sheet = null">
      <div v-if="D.step === 'form'" class="grid gap-3 px-4 pb-4" data-testid="details-form">
        <Field label="Name" :error="D.tried ? dErr.name : ''"><input v-model="D.name" autocomplete="name" :class="INPUT"></Field>
        <Field label="Username"><input v-model="D.username" autocomplete="username" autocapitalize="off" :class="INPUT"></Field>
        <Field label="Email" :error="D.tried ? dErr.email : ''"><input v-model="D.email" type="email" inputmode="email" autocomplete="email" :class="INPUT"></Field>
        <Field label="Phone"><input v-model="D.phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Not set" :class="INPUT"></Field>
        <p class="flex items-start gap-1.5 text-xs text-muted-foreground"><Icon name="Info" :size="14" class="mt-px shrink-0"/>These are how you sign in and where sign-in codes go. A new email or phone gets a code first, and your old one is told.</p>
        <Field v-if="needsPw" label="Your password" :error="D.tried ? dErr.password : ''"><input v-model="D.password" type="password" autocomplete="current-password" :class="INPUT"></Field></div>
      <div v-else class="px-4 pb-4" data-testid="details-code"><p class="mb-4 text-sm text-muted-foreground">We sent a 6-digit code to {{ codeTo }}. It expires in 5 minutes. Nothing changes until you type it.</p><SixBoxes v-model="D.code" label="Code"/>
        <button type="button" class="mt-3 w-full text-center text-sm font-medium text-primary" @click="toast('A new code is on its way')">Send a new code</button></div>
      <template #footer><Btn v-if="D.step === 'form'" full :disabled="!any" @click="save">{{ changed.email || changed.phone ? 'Send the code' : 'Save' }}</Btn>
        <div v-else class="grid grid-cols-2 gap-2"><Btn v="outline" @click="D.step = 'form'">Back</Btn><Btn :disabled="D.code.length !== 6" @click="confirmCode">Confirm</Btn></div></template></Sheet>

    <Sheet :open="S.sheet === 'password'" title="Password" sub="Your other phones and browsers are signed out" @close="S.sheet = null"><div class="grid gap-3 px-4 pb-4" data-testid="password-form">
      <Field label="Current password" :error="P.tried ? pErr.current : ''"><input v-model="P.current" type="password" autocomplete="current-password" :class="INPUT"></Field>
      <Field label="New password" :error="P.tried ? pErr.next : ''" hint="At least 8 characters, with upper and lower case letters, a number and a symbol."><input v-model="P.next" type="password" autocomplete="new-password" :class="INPUT"></Field>
      <Field label="Type the new password again" :error="P.tried ? pErr.again : ''"><input v-model="P.again" type="password" autocomplete="new-password" :class="INPUT"></Field></div>
      <template #footer><Btn full @click="changePw">Change password</Btn></template></Sheet>

    <Sheet :open="S.sheet === 'pwask'" :title="PW.title" @close="S.sheet = null"><div class="grid gap-3 px-4 pb-4"><p class="text-sm text-muted-foreground">{{ PW.text }}</p>
      <Field label="Your password" :error="PW.err"><input v-model="PW.value" type="password" autocomplete="current-password" :class="INPUT" @keydown.enter="pwOk"></Field></div>
      <template #footer><Btn full :v="PW.tone" @click="pwOk">{{ PW.action }}</Btn></template></Sheet></div>` };
