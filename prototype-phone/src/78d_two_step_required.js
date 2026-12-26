/* ============================================================ P167: an organization that requires two-step verification
   A user who signed in with a password and has no authenticator app meets this before anything else of the organization:
   a full screen with the sign-in screens' colored top and no bottom bar, no menu. The key with Copy and Open in
   authenticator app (as P166 sets it up on the same phone), the code, then the recovery codes, then on into the
   organization. Only Sign out and Open another organization lead away. The server refuses the organization's data with
   403 two_step_required until it is done, so the app opens this screen whatever asked. */
const TREQ = reactive({ step: 'key', code: '', qr: false, err: '' });
const TREQ_ORGS = [{ id: 'o1', name: ORG, sub: 'Asks for an authenticator app', icon: 'Store' }, { id: 'o2', name: 'Kilima Retail', sub: 'Does not require it', icon: 'Building2' }];
const TwoStepRequired = { components: { AuthShell, Icon, Btn, SixBoxes, Sheet },
  setup() {
    const steps = { key: ['Set up two-step verification', ORG + ' asks every user to use an authenticator app. Set it up now to continue.'], code: ['Type the code', 'The 6-digit code your authenticator app shows for ' + ORG + '.'], codes: ['Your recovery codes', 'Two-step verification is on. Keep these somewhere safe before you go on.'] };
    const head = computed(() => steps[TREQ.step]);
    const turnOn = () => { if (TREQ.code.length !== 6) return; if (TREQ.code === '000000') { TREQ.err = 'That code is not right. Codes change every 30 seconds.'; TREQ.code = ''; return; } TREQ.err = ''; TREQ.step = 'codes'; };
    const saved = () => { TWO.app = true; meUser().twofa = 'app'; TREQ.step = 'key'; TREQ.code = ''; tab('home'); toast('Two-step verification is on'); };
    const signOut = () => { TREQ.step = 'key'; TREQ.code = ''; S.route = 'login'; toast('Signed out'); };
    const openOrg = (o) => { S.sheet = null; if (o.id === 'o1') return; TREQ.step = 'key'; tab('home'); toast(o.name + ' opened'); };
    return { S, TREQ, TREQ_ORGS, TWO, TWO_KEY, otpauth, qr: QR_CELLS, head, turnOn, saved, signOut, openOrg, toast };
  },
  template: `<div class="relative flex min-h-0 flex-1 flex-col" data-testid="tworeq"><AuthShell :title="head[0]" :sub="head[1]">
    <template v-if="TREQ.step === 'key'"><div data-testid="tworeq-key">
      <p class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Step 1 of 2</p>
      <p class="mt-1 text-sm text-muted-foreground">On this phone, open the app with the button. Or copy the key and type it into the app.</p>
      <div class="mt-3 flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2"><code class="min-w-0 flex-1 break-all font-mono text-sm font-semibold tracking-wider" aria-label="Setup key">{{ TWO_KEY }}</code><Btn v="outline" size="md" @click="toast('Key copied')"><Icon name="Copy" :size="15"/>Copy</Btn></div>
      <a :href="otpauth()" class="press mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm" data-testid="tworeq-open" @click.prevent="toast('Your authenticator app opens with Bootbox filled in')"><Icon name="ExternalLink" :size="16"/>Open in authenticator app</a>
      <button type="button" class="press mt-3 flex w-full items-center justify-center gap-1.5 text-sm font-medium text-primary" :aria-expanded="TREQ.qr" @click="TREQ.qr = !TREQ.qr"><Icon name="QrCode" :size="16"/>{{ TREQ.qr ? 'Hide the QR code' : 'Another device? Show a QR code' }}</button>
      <div v-if="TREQ.qr" class="mt-3 grid place-items-center gap-2"><svg viewBox="-2 -2 25 25" width="152" height="152" class="rounded-md border bg-white" role="img" aria-label="QR code for your authenticator app"><rect v-for="c in qr" :key="c[0] + '-' + c[1]" :x="c[0]" :y="c[1]" width="1" height="1" fill="#111"/></svg></div>
      <Btn full class="mt-4" @click="TREQ.step = 'code'">Next</Btn></div></template>

    <template v-else-if="TREQ.step === 'code'"><div data-testid="tworeq-code">
      <p class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Step 2 of 2</p>
      <p class="mb-4 mt-1 text-sm text-muted-foreground">Codes change every 30 seconds.</p><SixBoxes v-model="TREQ.code" label="Code from the app"/>
      <p v-if="TREQ.err" class="mt-2 text-center text-sm text-destructive" role="alert">{{ TREQ.err }}</p>
      <div class="mt-4 grid grid-cols-2 gap-2"><Btn v="outline" @click="TREQ.step = 'key'">Back</Btn><Btn :disabled="TREQ.code.length !== 6" @click="turnOn">Turn on</Btn></div></div></template>

    <template v-else><div data-testid="tworeq-codes">
      <p class="text-sm text-muted-foreground">Each one signs you in once if your phone is not at hand. They are shown only now.</p>
      <ul class="mt-3 grid grid-cols-2 gap-1.5 rounded-md border bg-muted/50 p-3 font-mono text-sm font-semibold tnum"><li v-for="c in TWO.codes" :key="c" class="text-center">{{ c }}</li></ul>
      <div class="mt-3 grid grid-cols-2 gap-2"><Btn v="outline" @click="toast('Recovery codes copied')"><Icon name="Copy" :size="15"/>Copy</Btn><Btn v="outline" @click="toast('Android’s share list opens')"><Icon name="Share2" :size="15"/>Share</Btn></div>
      <Btn full class="mt-2" @click="saved">I have saved them</Btn></div></template>

    <div class="mt-6 flex items-center justify-between gap-2 border-t pt-4 text-sm">
      <button type="button" class="press inline-flex h-9 items-center gap-1.5 font-medium text-muted-foreground" data-testid="tworeq-signout" @click="signOut"><Icon name="LogOut" :size="16"/>Sign out</button>
      <button type="button" class="press inline-flex h-9 items-center gap-1.5 font-medium text-primary" data-testid="tworeq-other" @click="S.sheet = 'tworeq-orgs'"><Icon name="ArrowLeftRight" :size="16"/>Open another organization</button></div>
  </AuthShell>
  <Sheet :open="S.sheet === 'tworeq-orgs'" title="Open another organization" sub="Your organizations" @close="S.sheet = null"><div class="divide-y px-1 pb-2">
    <button v-for="o in TREQ_ORGS" :key="o.id" type="button" class="press flex w-full items-center gap-3 px-4 py-3 text-left" :data-org="o.id" @click="openOrg(o)"><span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted"><Icon :name="o.icon" :size="18" class="text-muted-foreground"/></span><span class="min-w-0 flex-1"><span class="block break-words text-sm font-medium">{{ o.name }}</span><span class="block break-words text-xs text-muted-foreground">{{ o.sub }}</span></span><Icon v-if="o.id === 'o1'" name="Check" :size="16" class="text-primary"/><Icon v-else name="ChevronRight" :size="16" class="text-muted-foreground/60"/></button></div></Sheet></div>` };
