  /* ================================================================ P100/P101: AppDialog — the one dialog component, in a stack
     openDialog({ kind, title, size, fullscreen, fullPage, closeLabel, actions, status, beforeClose, confirmText, component, props })
       kind        'confirm' | 'form' | 'record' | 'info' — a preset for size, full screen and the footer (DLG_KINDS)
       size        'sm' 420 · 'md' 560 · 'lg' 760 · 'xl' 1100 — from what the dialog holds, never from how deep it is
       fullscreen  shows ⤢ (form, record); the user's choice is remembered per kind of dialog (prefKey)
       fullPage    () => void, where "Open full page" goes; without it the button is not shown
       actions     [{ label, run(d), primary?, danger?, keepOpen? }] — the right of the footer: the main one furthest right,
                   one more beside it, the rest under More
       beforeClose async (d) => false to stay open — runs on Close, Esc, Back, a trail step and Open full page
       confirmText a word to type before the main action works (YES for deletes, P26)
     Fixed for every dialog: the footer (Close left · status · actions right); no × and clicking outside does nothing; Esc and
     the phone's Back close the top dialog only; dialogs stack, each at its own size; on a phone every dialog is full screen.
     P101 opens another record's tab with openRecord(module, id, tab) (P169: openRecordTab renamed). Forms with a context (openForm) come with P100. */
  const DIALOGS = reactive([]);
  const DLG_W = { sm: 'sm:max-w-[420px]', md: 'sm:max-w-[560px]', lg: 'sm:max-w-[760px]', xl: 'sm:max-w-[1100px]' };
  const DLG_KINDS = { confirm: { size: 'sm', fullscreen: false, closeLabel: 'Cancel' }, form: { size: 'md', fullscreen: true }, record: { size: 'xl', fullscreen: true }, info: { size: 'md', fullscreen: false } };
  const dlgPrefs = (() => { try { return JSON.parse(localStorage.getItem('kit.dialogFull') || '{}'); } catch (e) { return {}; } })();   // on the user's account in the app
  let dlgSeq = 0;
  function openDialog(o) {
    const k = DLG_KINDS[o.kind || 'form'] || DLG_KINDS.form;
    const d = reactive({ closeLabel: k.closeLabel || 'Close', actions: [], status: '', ...o, id: ++dlgSeq, kind: o.kind || 'form', size: o.size || k.size,
      canFull: o.fullscreen != null ? o.fullscreen : k.fullscreen, prefKey: o.prefKey || (o.kind || 'form') + ':' + (o.module || o.title || ''), component: o.component ? markRaw(o.component) : null,
      full: false, typed: '', busy: false, leaving: false, tabs: null, tab: o.tab || null, sub: o.sub || '' });
    d.full = !!(d.canFull && dlgPrefs[d.prefKey]);
    DIALOGS.push(d); return d;
  }
  async function closeDialog(d, force) {
    if (d.leaving) return true;
    if (!force && d.beforeClose) { try { if ((await d.beforeClose(d)) === false) return false; } catch (e) { return false; } }
    /* motion: the dialog plays its way out (120ms; 200ms sliding down on a phone) before it leaves the stack */
    const out = motionMs(window.innerWidth < 640 ? 200 : 120); if (out) { d.leaving = true; await wait(out); }
    const i = DIALOGS.indexOf(d); if (i > -1) DIALOGS.splice(i, 1); if (d.onClosed) d.onClosed(); return true;
  }
  /* a dialog already on its way out answers at once: wait for it, or this loop never lets the browser finish it and the page hangs */
  async function closeDialogsAbove(j) { while (DIALOGS.length - 1 > j) { const d = DIALOGS[DIALOGS.length - 1]; if (!(await closeDialog(d))) return false; if (DIALOGS.includes(d)) await wait(20); } return true; }
  const closeTopDialog = () => DIALOGS.length ? closeDialog(DIALOGS[DIALOGS.length - 1]) : Promise.resolve(false);
  G.dialogs = DIALOGS; G.closeTopDialog = closeTopDialog;

  /* P101: another record's tab, in a dialog. The module's page draws only that tab (embed mode); the tabs sit in the header. */
  const tabLabelOf = (m, key) => { const t = ((MODULES[m] || {}).tabs || []).find(x => x.key === key); return t ? t.label : key; };
  function openRecord(module, id, tab) {
    const m = MODULES[module]; if (!m || !m.page) { if (m) m.open(id, tab); return; }
    if (!mayOpen(m)) { toast("You can't open " + m.plural, 'Ask an administrator if you need them.', 'Lock'); return; }
    if (!seesRecord(module, id)) { noRecord(); return; }
    const rec = m.find ? m.find(id) : null;
    return openDialog({ kind: 'record', module, title: rec ? rec.label : String(id), sub: m.label, component: RecordTabView, props: { module, id }, tab: tab || 'overview', link: { module, id },
      fullPage: (d) => m.open(id, d.tab) });
  }
  G.openRecord = openRecord;
  const RecordTabView = {
    props: { module: String, id: [String, Number], dialog: Object },
    setup(p) { const m = MODULES[p.module]; return { page: m.page, onTabs: (t) => { p.dialog.tabs = t; } }; },
    template: `<component :is="page" :embed-id="id" :embed-tab="dialog.tab" @update:embed-tab="v => dialog.tab = v" @tabs="onTabs"/>`
  };

  /* one layer of the stack */
  const DialogLayer = {
    props: { d: Object, i: Number },
    setup(p) {
      const below = computed(() => DIALOGS.slice(0, p.i));
      const isTop = computed(() => DIALOGS[DIALOGS.length - 1] === p.d);
      const labelOf = (x) => x.title + (x.tabs && x.tab ? ' · ' + ((x.tabs.find(t => t.value === x.tab) || {}).label || x.tab) : '');
      const sorted = computed(() => { const a = [...(p.d.actions || [])]; return [...a.filter(x => !x.primary), ...a.filter(x => x.primary)]; });
      const shown = computed(() => sorted.value.slice(-2)); const extra = computed(() => sorted.value.slice(0, -2));
      const locked = (a) => a.primary && p.d.confirmText && p.d.typed.trim().toUpperCase() !== p.d.confirmText.toUpperCase();
      async function run(a) {
        if (p.d.busy || locked(a)) return; p.d.busy = true;
        try { const r = await a.run(p.d); if (r === false) motionInvalid(root.value); else if (!a.keepOpen) await closeDialog(p.d, true); } finally { p.d.busy = false; }
      }
      async function full() { const go = p.d.fullPage; const d = p.d; d.goingFull = true; if (!(await closeDialogsAbove(-1))) { d.goingFull = false; return; } go(d); }
      function toggleFull() { p.d.full = !p.d.full; dlgPrefs[p.d.prefKey] = p.d.full; try { localStorage.setItem('kit.dialogFull', JSON.stringify(dlgPrefs)); } catch (e) {} }
      provide('kitDialog', p.d);   /* P169: what a dialog holds can ask which dialog it is in (a picker inside a form opened from a picker) */
      const id = Symbol('dialog');
      const onKey = (e) => { if (e.key !== 'Escape' || e.__popClosed || e.defaultPrevented || OVERLAYS[OVERLAYS.length - 1] !== id) return; e.preventDefault(); closeDialog(p.d); };
      const root = ref(null);
      onMounted(() => { OVERLAYS.push(id); window.addEventListener('keydown', onKey); nextTick(() => { const el = root.value && root.value.querySelector('[data-autofocus], h2'); if (el) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); } }); });
      onBeforeUnmount(() => { const k = OVERLAYS.indexOf(id); if (k > -1) OVERLAYS.splice(k, 1); window.removeEventListener('keydown', onKey); });
      return { below, isTop, labelOf, shown, extra, locked, run, full, toggleFull, root, closeDialog, closeDialogsAbove, DLG_W };
    },
    template: `<Teleport to="body"><div class="fixed inset-0 flex items-end justify-center sm:items-center sm:p-4" :style="{ zIndex: 50 + i }">
      <div :class="['dlg-ov absolute inset-0', i === 0 ? 'bg-black/70' : 'bg-black/45', d.leaving && 'dlg-out']" aria-hidden="true"></div>
      <div ref="root" role="dialog" aria-modal="true" :aria-label="labelOf(d)" data-testid="app-dialog" :data-kind="d.kind" :data-size="d.full ? 'full' : d.size"
        :class="['dlg-panel relative flex w-full flex-col overflow-hidden border bg-background shadow-2xl', d.leaving && 'dlg-out', d.full ? 'h-[100dvh] sm:h-[calc(100dvh-2rem)] sm:max-w-[calc(100vw-2rem)] sm:rounded-xl' : 'h-[100dvh] sm:h-auto sm:max-h-[calc(100dvh-2rem)] sm:rounded-xl ' + DLG_W[d.size]]" style="padding-top:env(safe-area-inset-top,0px)">
        <header class="shrink-0 border-b px-4 pt-3 sm:px-5" :class="d.tabs ? 'pb-2' : 'pb-3'">
          <button v-if="below.length" type="button" class="mb-1 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground sm:hidden" @click="closeDialog(d)"><Icon name="ArrowLeft" :size="13"/>{{ labelOf(below[below.length - 1]) }}</button>
          <nav v-if="below.length" class="mb-1 hidden min-w-0 flex-wrap items-center gap-1 text-xs text-muted-foreground sm:flex" aria-label="Open dialogs" data-testid="dialog-trail">
            <template v-for="(x, j) in below" :key="x.id"><button type="button" class="max-w-[16rem] truncate hover:text-foreground hover:underline" @click="closeDialogsAbove(j)">{{ labelOf(x) }}</button><Icon name="ChevronRight" :size="12" class="shrink-0"/></template>
            <span class="truncate text-foreground">{{ labelOf(d) }}</span></nav>
          <div class="flex items-start gap-2"><div class="min-w-0 flex-1"><p v-if="d.sub" class="text-xs font-medium text-muted-foreground">{{ d.sub }}</p><h2 class="truncate text-lg font-semibold tracking-tight outline-none">{{ d.title }}</h2></div>
            <Tooltip v-if="d.canFull" :content="d.full ? 'Back to its size' : 'Full screen'" side="bottom" class="hidden sm:block"><Button variant="ghost" size="icon" class="h-8 w-8" :aria-label="d.full ? 'Leave full screen' : 'Full screen'" :aria-pressed="d.full" @click="toggleFull"><Icon :name="d.full ? 'Minimize2' : 'Maximize2'" :size="15"/></Button></Tooltip></div>
          <div v-if="d.tabs" class="mt-2"><Tabs v-model="d.tab" :items="d.tabs"/></div>
        </header>
        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5" data-testid="dialog-body"><component v-if="d.component" :is="d.component" v-bind="d.props" :dialog="d"/><p v-else-if="d.text" class="text-sm text-muted-foreground">{{ d.text }}</p>
          <label v-if="d.confirmText" class="mt-4 grid gap-1.5 text-sm"><span>Type <b>{{ d.confirmText }}</b> to confirm</span><Input v-model="d.typed" :aria-label="'Type ' + d.confirmText + ' to confirm'" autocomplete="off" data-autofocus/></label></div>
        <div v-if="d.saveFailed" class="flex flex-wrap items-center gap-2 border-t bg-destructive/10 px-4 py-2.5 text-sm sm:px-5" role="alert" data-testid="draft-failed"><Icon name="CloudOff" :size="15" class="text-destructive"/><span class="mr-auto">Couldn't save the draft, so the form stays open.</span><Button size="sm" variant="outline" @click="d.saveFailed = false; closeDialog(d)">Try again</Button><Button size="sm" variant="ghost" class="text-destructive" @click="closeDialog(d, true)">Close without saving</Button></div>
        <footer class="shrink-0 border-t bg-background px-4 pt-3 sm:px-5" style="padding-bottom:calc(.75rem + env(safe-area-inset-bottom,0px))" data-testid="dialog-footer">
          <div class="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div class="flex gap-2"><Button variant="outline" class="flex-1 sm:flex-none" :disabled="d.busy" @click="closeDialog(d)">{{ d.closeLabel }}</Button><Button v-if="d.fullPage" variant="ghost" class="flex-1 sm:flex-none" :disabled="d.busy" @click="full">Open full page<Icon name="ArrowUpRight" :size="14"/></Button></div>
            <p v-if="d.status" class="text-xs text-muted-foreground sm:ml-1" role="status">{{ d.status }}</p>
            <div v-if="shown.length" class="flex flex-wrap items-center gap-2 sm:ml-auto sm:flex-nowrap">
              <DropdownMenu v-if="extra.length" :items="extra.map((a, k) => ({ id: k, label: a.label }))" @select="it => run(extra[it.id])"><template #trigger><Button variant="outline" :disabled="d.busy">More<Icon name="ChevronDown" :size="14"/></Button></template></DropdownMenu>
              <Button v-for="a in shown" :key="a.label" :variant="a.primary ? (a.danger ? 'destructive' : 'default') : 'outline'" class="flex-1 sm:flex-none" :disabled="d.busy || locked(a)" @click="run(a)"><Icon v-if="d.busy && a.primary" name="LoaderCircle" :size="14" class="animate-spin"/>{{ a.label }}</Button></div>
          </div></footer>
      </div></div></Teleport>`
  };
  const DialogStack = { setup() { return { DIALOGS }; }, template: `<DialogLayer v-for="(d, i) in DIALOGS" :key="d.id" :d="d" :i="i"/>` };

  /* P101: a tab the user may not see, or that does not exist, opens the first tab instead and says why.
     A page being left stays on show for a moment while the next one opens: the tab in the address is the next page's, so it is not judged */
  function guardTab(get, set, tabs, module) {
    watch(() => [get(), tabs.value.map(t => t.value).join()], () => {
      const m = MODULES[module]; if (m && G.view === m.route && G.route !== G.view) return;
      const t = get(); if (!t || !tabs.value.length || tabs.value.some(x => x.value === t)) return;
      set(tabs.value[0].value); toast("You can't see " + tabLabelOf(module, t) + ' on this record', 'Showing ' + tabs.value[0].label + ' instead.', 'EyeOff');
    }, { immediate: true });
  }

  /* ================================================================ P100: opening a form with settings (form context)
     defineForm(module, { title, perm, size, component, labels, check(ctx) -> { refused } })   a module's create form; perm opens it
     openForm(module, { mode: 'create', prefill, lock, hide, disable: { field: reason }, title, after: 'stay' | 'open' | 'back', draft })
       prefill  filled, can be changed · lock  shown with its value, fixed (LockedField) · hide  not shown, value fixed
       disable  shown grayed with the reason · after  what Save does next · draft  a draft key to resume
     The server checks the context first (GET /{module}/create/check: a lock to a record the user can't see is refused) and again on save
     (a locked or hidden field sent with another value is a 422), so editing the link changes nothing.
     The form is written once: in a dialog its actions go to the dialog's footer (useDialogFooter); as a page (Open full page)
     the same actions sit in the page's sticky save bar. Closing a changed form saves its draft at once (keepDraftOnClose). */
  /* P174: a form may open as a page from the start: defineForm({ opens: 'page', width, bare, modes, of }). openForm goes to the page
     instead of the dialog; from a picker (P169) it stays a dialog. The page has the form's own address, /invoices/create or
     /invoices/<id>/edit, with P100's settings after it, and its module's entry in the menu.
       width  'md' 760 (as Open full page) · 'lg' 960 · 'xl' 1100      bare   the form draws its own cards
       modes  the modes it serves (create, edit)                       of     the module it belongs to, when it is not its own key */
  const formModule = (k) => { const f = (FORM_DEFS || {})[k] || {}, m = f.of || k; return MODULES[m] || { path: m.toLowerCase(), backParent: m.toLowerCase(), label: m }; };
  const pageForm = () => { const f = G.formPage && (FORM_DEFS || {})[G.formPage.module]; return f && f.opens === 'page' ? f : null; };
  const pageFormParent = () => (pageForm() ? formModule(G.formPage.module).backParent : '');
  function pageFormPath() {
    if (!pageForm()) return '';
    const { module, ctx } = G.formPage, m = formModule(module), id = ctx.prefill.id;
    return '/' + m.path + (id ? '/' + encodeURIComponent(m.linkId ? m.linkId(id) : id) : '') + '/' + ctx.mode;
  }
  /* the settings of a form in a link, the same for a dialog and a page */
  function formSettingsQs(c, page) {
    const enc = encodeURIComponent, qs = [];
    ['prefill', 'lock', 'hide', 'disable'].forEach(g => Object.entries(c[g] || {}).forEach(([k, v]) => { if (!(page && g === 'prefill' && k === 'id')) qs.push(g + '[' + enc(k) + ']=' + enc(v)); }));   // a page's record is in its path
    if (c.title) qs.push('ftitle=' + enc(c.title)); if (c.after) qs.push('after=' + enc(c.after));
    return qs;
  }
  /* the page form a link names, with its settings, or null */
  function pageFormOf(h) {
    const seg = String(h || '').replace(/^#/, '').split('?')[0].split('/').filter(Boolean).map(decodeURIComponent); if (seg.length < 2 || seg.length > 3) return null;
    const mode = seg[seg.length - 1], key = Object.keys(FORM_DEFS || {}).find(k => FORM_DEFS[k].opens === 'page' && formModule(k).path === seg[0] && (FORM_DEFS[k].modes || ['create', 'edit']).includes(mode));
    if (!key || (mode === 'edit' && seg.length < 3)) return null;
    const m = formModule(key), id = seg.length === 3 ? (m.resolve ? m.resolve(seg[1]) : seg[1]) : '', c = parseHash(h).fctx;
    return { key, ctx: { ...c, mode, title: c.title || (mode === 'edit' ? 'Edit ' + m.label.toLowerCase() : ''), prefill: { ...c.prefill, ...(id ? { id } : {}) } } };
  }
  var FORM_DEFS;   // var, not const: parts loaded before this one (parts_loc.js) register their forms too
  function defineForm(module, f) { (FORM_DEFS || (FORM_DEFS = {}))[module] = f; return f; }
  function ctxClean(ctx) { const c = ctx || {}; return { mode: c.mode || 'create', prefill: c.prefill || {}, lock: c.lock || {}, hide: c.hide || {}, disable: c.disable || {}, title: c.title || '', after: c.after || '', draft: c.draft || '' }; }
  /* P169: a form is named as in the link, 'locations.create'; the module's key alone ('Locations') still finds it */
  function formKey(name) { const n = String(name || ''); if ((FORM_DEFS || {})[n]) return n; const path = n.split('.')[0]; return Object.keys(FORM_DEFS || {}).find(k => (MODULES[k] ? MODULES[k].path : k.toLowerCase()) === path) || null; }
  function openForm(name, ctx0) {
    const module = formKey(name); const f = module && FORM_DEFS[module]; if (!f) return null;
    if (G.viewAs) { readOnly(); return null; }
    if (f.perm && !myPerms.value.includes(f.perm)) { toast("You can't open this form", 'Ask an administrator if you need it.', 'Lock'); return null; }
    let ctx = ctxClean(ctx0);
    const r = f.check ? f.check(ctx) : null;
    if (r && r.refused) { toast("That form's settings were refused", r.refused, 'ShieldAlert'); ctx = ctxClean({ title: '' }); }
    /* P169: forms stack like every dialog. The link holds the first form; a form opened from a picker (after: 'pick') stays out
       of the link and has no Open full page, since it belongs to the form under it */
    const pick = ctx.after === 'pick';
    if (f.opens === 'page' && !pick) {   // P174; what is open closes first, each keeping its draft
      const go = () => { G.formPage = { module, ctx }; G.formSeq = (G.formSeq || 0) + 1; nav('form'); };
      if (DIALOGS.length) closeDialogsAbove(-1).then(ok => { if (ok) go(); }); else go();
      return null;
    }
    return openDialog({ kind: 'form', module, size: f.size || 'md', title: ctx.title || f.title, component: f.component, props: { ctx }, formLink: pick ? null : { module, ctx }, prefKey: 'form:' + module, fromPicker: pick,
      fullPage: pick ? null : (d) => { G.formPage = { module, ctx: { ...ctx, draft: d.draftKey || '' } }; nav('form'); } });
  }
  G.formDef = (name) => { const k = formKey(name); return k ? { key: k, ...FORM_DEFS[k] } : null; };

  /* ================================================================ P169: one signal for every change
     announceChange({ module, id, change: 'created' | 'updated' | 'deleted', by? })   after a save, create, edit, delete or restore,
       an approval decided, a waiting request carried out (and, on the phone, records the sync brought)
     onChange(module, handler) -> stop()   every open list, record page, record dialog and picker of the module refreshes quietly
     A module that belongs to another names it (defineModule({ refreshes: ['Clients'] })): a change to it is announced to its
     parent too. Other tabs of the same app hear it (BroadcastChannel), for the same user and organization only. `by` is the
     dialog that saved, so the picker that opened it knows the new record is its own. */
  var CHANGE_HANDLERS; var CHANGE_LOG;
  function onChange(module, handler) { const H = CHANGE_HANDLERS || (CHANGE_HANDLERS = {}); (H[module] = H[module] || []).push(handler); return () => { const a = H[module] || []; const i = a.indexOf(handler); if (i > -1) a.splice(i, 1); }; }
  function hearChange(c) { (CHANGE_LOG || (CHANGE_LOG = reactive([]))).unshift({ ...c, at: Date.now() }); if (CHANGE_LOG.length > 20) CHANGE_LOG.pop(); [...((CHANGE_HANDLERS || {})[c.module] || [])].forEach(h => { try { h(c); } catch (e) { console.error(e); } }); }
  let changeChannel = null; try { changeChannel = new BroadcastChannel('kit-changes'); changeChannel.onmessage = (e) => { const c = e.data || {}; if (c.org === G.org.id && c.user === ME.email) hearChange({ ...c, by: null, elsewhere: true }); }; } catch (e) {}
  function announceChange(c) {
    hearChange(c);
    ((MODULES[c.module] || {}).refreshes || []).forEach(parent => hearChange({ module: parent, id: null, change: 'updated', from: c }));
    try { if (changeChannel) changeChannel.postMessage({ module: c.module, id: c.id, change: c.change, org: G.org.id, user: ME.email }); } catch (e) {}
  }
  G.announceChange = announceChange; G.onChange = onChange; G.changes = () => CHANGE_LOG || [];

  /* P169: the same thing as a link, for notifications, emails and buttons. One shape on the web and the phone:
     linkTo({ form: 'locations.create', prefill, lock, hide, disable, title, after })  -> /{org}/{path}?form=…&lock[…]=…
     linkTo({ record: 'Locations', id, tab })                                          -> /{org}/{path}?open={path}/{id}/{tab}
     A record opens in its dialog over the module's list (P101's ?open=), so Close leaves the user on that list. */
  function linkTo(o) {
    const enc = encodeURIComponent; const base = '/' + G.org.slug + '/';
    if (o.record) { const m = MODULES[o.record] || {}; const path = m.path || String(o.record).toLowerCase(); return base + path + '?open=' + enc(path + '/' + (m.linkId ? m.linkId(o.id) : o.id) + '/' + (o.tab || 'overview')); }
    const key = formKey(o.form); const m = MODULES[key] || {}; const [path, mode] = String(o.form).includes('.') ? String(o.form).split('.') : [m.path || String(o.form).toLowerCase(), 'create'];
    if (((FORM_DEFS || {})[key] || {}).opens === 'page') { const id = (o.prefill || {}).id, q = formSettingsQs(o, true); return base + formModule(key).path + (id ? '/' + enc(m.linkId ? m.linkId(id) : id) : '') + '/' + (mode || 'create') + (q.length ? '?' + q.join('&') : ''); }
    const qs = ['form=' + enc(path + '.' + (mode || 'create')), ...formSettingsQs(o)];
    return base + path + '?' + qs.join('&');
  }
  G.linkTo = linkTo;
  G.openForm = openForm;
  /* the server's check on save (in the app: the API's 422) */
  function checkContext(module, ctx, payload) {
    const f = (FORM_DEFS || {})[module] || {}; const name = (k) => (f.labels || {})[k] || k;
    for (const [k, v] of Object.entries({ ...ctx.lock, ...ctx.hide })) if (String(payload[k]) !== String(v)) return name(k) + ' is fixed for this form and can\'t be changed.';
    return '';
  }
  G.checkFormContext = checkContext;
  /* a form hands its status and actions to whatever hosts it: a dialog's footer, or a page's save bar */
  function useDialogFooter(host, o) {
    if (!host) return;
    watchEffect(() => { host.status = o.status ? o.status() : ''; host.actions = o.actions ? o.actions() : []; });
  }
  const draftLine = (draft) => draft.D.state === 'saving' ? 'Saving draft…' : draft.D.state === 'failed' ? "Couldn't save the draft" : draft.D.state === 'saved' && draft.D.savedAt ? 'Draft saved ' + new Date(draft.D.savedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : draft.D.state === 'dirty' ? 'Unsaved changes' : '';
  /* every close of a changed form saves its draft at once; if it can't, the form stays open and says so */
  function keepDraftOnClose(draft, host) {
    host.beforeClose = async (d) => {
      if (!draft.changed()) { draft.saveNow(); return true; }
      if (!draft.saveNow()) { d.saveFailed = true; return false; }
      d.draftKey = draft.D.key; d.saveFailed = false;
      if (!d.goingFull) toast('Kept as a draft', 'Find it again in this form or in My drafts.', 'History');
      return true;
    };
  }
  /* the form as a full page: the same component, its actions in a sticky save bar */
  const FormPage = {
    setup() {
      const host = reactive({ kind: 'form', status: '', actions: [], busy: false });
      const f = computed(() => G.formPage && (FORM_DEFS || {})[G.formPage.module]);
      const W = computed(() => ({ lg: 'max-w-[960px]', xl: 'max-w-[1100px]' })[f.value && f.value.width] || 'max-w-[760px]');
      const parent = computed(() => { const m = f.value && (f.value.opens === 'page' ? formModule(G.formPage.module) : MODULES[G.formPage.module]); return m && m.backParent ? { route: m.backParent, label: ROUTE_LABEL[m.backParent] || m.label } : null; });
      const run = async (a) => { if (host.busy) return; host.busy = true; try { const r = await a.run(host); if (r === false) motionInvalid('main'); else if (!a.keepOpen) goBack(); } finally { host.busy = false; } };
      const sorted = computed(() => { const a = [...host.actions]; return [...a.filter(x => !x.primary), ...a.filter(x => x.primary)]; });
      onBeforeUnmount(() => { if (host.beforeClose) host.beforeClose(host); });
      return { G, host, f, run, sorted, goBack, W, parent, nav };
    },
    template: `<div v-if="f" :class="['mx-auto grid grid-cols-[minmax(0,1fr)] gap-4 pb-24', W]" data-testid="form-page">
      <nav class="flex flex-wrap items-center gap-1 text-xs text-muted-foreground" aria-label="Breadcrumb"><BackButton/><template v-if="parent"><button type="button" class="hover:text-foreground" @click="nav(parent.route)">{{ parent.label }}</button><Icon name="ChevronRight" :size="12"/></template><span class="truncate font-medium text-foreground">{{ G.formPage.ctx.title || f.title }}</span></nav>
      <h2 class="text-xl font-semibold tracking-tight sm:text-2xl">{{ G.formPage.ctx.title || f.title }}</h2>
      <component v-if="f.bare" :is="f.component" :ctx="G.formPage.ctx" :dialog="host" page/><Card v-else class="p-4 sm:p-6"><component :is="f.component" :ctx="G.formPage.ctx" :dialog="host" page/></Card>
      <div class="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 px-4 py-3 backdrop-blur lg:left-[240px]" style="padding-bottom:calc(.75rem + env(safe-area-inset-bottom,0px))" data-testid="form-savebar">
        <div :class="['mx-auto flex flex-wrap items-center gap-2', W]"><p class="mr-auto text-xs text-muted-foreground" role="status">{{ host.status }}</p><Button v-if="f.opens === 'page'" variant="outline" :disabled="host.busy" @click="goBack()" data-testid="form-cancel">Cancel</Button>
          <Button v-for="a in sorted" :key="a.label" :variant="a.primary ? 'default' : 'outline'" :disabled="host.busy" @click="run(a)">{{ a.label }}</Button></div></div>
    </div>`
  };
  /* the old "G.newLoc = …" callers keep working: they open the Locations form with its context */
  watch(() => G.newLoc, (v) => { if (!v) return; G.newLoc = false; openForm('Locations', typeof v === 'string' ? { lock: { parent: v }, title: 'New location under ' + ((locById(v) || {}).name || '') } : v && v.draft ? { draft: v.draft } : {}); });
