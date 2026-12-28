
  /* ================================================================ P39: SCOPED LISTS, ONE-CARD LISTS, LINKABLE VIEWS
     ListCard   one card per list (P40 stack): [filters, clear, sort | actions] / [quick tabs, own scrollable row] / [search, own row]
                / chips / summary / rows. Rows are ListRows (priority columns): one shape at every width, no table/cards switch.
                search: pass a string for the list's own search box (scoped lists, page-level tabs); leave it out to follow
                the top bar (P22). refresh: false inside details tabs (the page header refreshes).
                Card grids (forms, media, delegations) keep ListToolbar: cards inside a card read badly.
     ListShare  Export CSV, Import (with an import spec, P152) + Copy link, in the ListCard actions slot.
     LockedField a parent value set by the page you came from: shown, locked, not editable (create from a scoped tab).
     exportList CSV of exactly the rows the list shows; the parent goes into the file name.
     A details tab that shows records is the module's own list with useList({ scope: () => ({ fieldKey: parentId }) }). */

  const ListCard = {
    props: { list: Object, tabs: Array, quick: String, search: { type: String, default: undefined }, placeholder: { type: String, default: 'Search' }, refresh: { type: Boolean, default: true } },
    emits: ['update:quick', 'update:search'],   /* P99: batch mode comes from the list itself (useBatch sets list.batch) */
    setup(p) {
      const sortItems = computed(() => [...p.list.sorts.map(s => ({ id: s.value, label: s.label, checked: p.list.S.sort === s.value })), { separator: true }, { id: '__asc', label: 'Ascending', icon: 'ArrowUpNarrowWide', checked: p.list.S.dir === 'asc' }, { id: '__desc', label: 'Descending', icon: 'ArrowDownWideNarrow', checked: p.list.S.dir === 'desc' }]);
      function onSort(it) { if (it.id === '__asc' || it.id === '__desc') p.list.S.dir = it.id.slice(2); else p.list.S.sort = it.id; p.list.refresh(); }
      const sortLabel = computed(() => (p.list.sorts.find(s => s.value === p.list.S.sort) || {}).label);
      const own = computed(() => p.search !== undefined);
      const topQ = computed(() => own.value ? '' : (G.search || '').trim());
      const B = computed(() => p.list.batch || null);
      const views = reactive({ n: 0 }); provide('listCard', views);   // P173: the view switch shows only when the card holds rows
      return { views, sortItems, onSort, sortLabel, own, topQ, G, B };
    },
    template: `<section class="kpi min-w-0 overflow-hidden rounded-xl border bg-card shadow-sm" data-list-card>
      <div class="grid grid-cols-[minmax(0,1fr)] gap-2 border-b p-2 sm:px-3">
        <BatchBar v-if="B && B.on" :b="B"/>
        <div v-else class="flex flex-wrap items-center gap-x-1 gap-y-2">
          <div class="flex items-center gap-1">
            <RefreshButton v-if="refresh" :loading="list.S.loading" :updated-at="list.S.updatedAt" @refresh="list.refresh()"/>
            <Button variant="ghost" size="sm" class="gap-1.5 max-sm:px-2" @click="list.openFilters()" data-testid="filter-trigger-btn" :aria-label="'Filters' + (list.activeCount.value ? ', ' + list.activeCount.value + ' active' : '')"><Icon name="ListFilter" :size="15"/><span class="hidden sm:inline">Filters</span><span v-if="list.activeCount.value" class="tnum rounded-full bg-primary px-1.5 text-[11px] font-semibold leading-4 text-primary-foreground">{{ list.activeCount.value }}</span></Button>
            <Button v-if="list.activeCount.value" variant="ghost" size="sm" class="gap-1.5 text-muted-foreground max-sm:px-2" @click="list.clearAll()" :aria-label="'Clear ' + list.activeCount.value + ' filters'"><Icon name="X" :size="15"/><span class="hidden sm:inline">Clear {{ list.activeCount.value }}</span></Button>
            <DropdownMenu :items="sortItems" @select="onSort" label="Sort by" align="start"><template #trigger><Button variant="ghost" size="sm" class="gap-1.5 max-sm:px-2" :aria-label="'Sort: ' + sortLabel + ', ' + (list.S.dir==='asc' ? 'ascending' : 'descending')"><Icon name="ArrowDownUp" :size="15"/><span class="hidden sm:inline">Sort: {{ sortLabel }}</span><span class="text-muted-foreground">{{ list.S.dir==='asc' ? '↑' : '↓' }}</span></Button></template></DropdownMenu>
            <Button v-if="B && B.usable()" variant="ghost" size="sm" class="gap-1.5 max-sm:px-2" @click="B.start()" aria-label="Batch: act on many rows at once" data-testid="batch-toggle"><Icon name="ListChecks" :size="15"/><span class="hidden sm:inline">Batch</span></Button>
            <slot name="tools"/>
          </div>
          <div v-if="$slots.actions || views.n" class="ml-auto flex items-center gap-1.5"><ListViewSwitch v-if="views.n" :list="list"/><slot name="actions"/></div>
        </div>
        <div v-if="tabs" class="lc-tabs -mx-2 min-w-0 overflow-x-auto px-2 sm:-mx-3 sm:px-3"><Tabs :model-value="quick" @update:model-value="v => $emit('update:quick', v)" :items="tabs"/></div>
        <div v-if="own" class="relative min-w-0"><Icon name="Search" :size="14" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/>
            <input :value="search" @input="$emit('update:search', $event.target.value)" :placeholder="placeholder" :aria-label="placeholder" class="h-8 w-full rounded-md border border-input bg-background pl-8 pr-8 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring">
            <button v-if="search" type="button" class="absolute right-1 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:bg-accent" aria-label="Clear search" @click="$emit('update:search', '')"><Icon name="X" :size="13"/></button></div>
        <div v-if="list.activeCount.value || topQ" class="flex flex-wrap gap-1.5" aria-label="Active filters">
          <span v-if="topQ" class="inline-flex max-w-full items-center gap-1 rounded-full border border-primary/40 bg-primary/5 py-0.5 pl-2.5 pr-1 text-xs"><Icon name="Search" :size="11" class="text-primary"/><span class="min-w-0 break-words">Search "{{ topQ }}"</span><button type="button" class="grid h-5 w-5 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Clear search" @click="G.search=''"><Icon name="X" :size="12"/></button></span>
          <span v-for="c in list.chips()" :key="c.key" class="inline-flex max-w-full items-center gap-1 rounded-full border bg-background py-0.5 pl-2.5 pr-1 text-xs"><span class="min-w-0 break-words">{{ c.text }}</span><button type="button" class="grid h-5 w-5 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground" :aria-label="'Remove filter ' + c.text" @click="list.setFilter(c.key, null)"><Icon name="X" :size="12"/></button></span></div>
      </div>
      <div v-if="$slots.summary" class="border-b"><slot name="summary"/></div>
      <div :class="['transition-opacity', list.S.loading && 'pointer-events-none opacity-60']"><slot/></div>
      <div v-if="B && B.on" class="h-24 sm:hidden" aria-hidden="true"></div>   <!-- P99: room for the batch bar at the bottom of a phone, so the last row can scroll above it -->
    </section>
    <FiltersDialog :list="list"/>`
  };

  /* ================================================================ P99: BATCH MODE
     useBatch(LS, { noun, key, label, actions, usable })  Batch is off until the user turns it on (the Batch button, or a long
     press on a phone). Then: tick rows, Tick this page, or All N that match (sent as the filter, mode: filter); a bar with the
     count, Clear and the bulk actions; Done or Esc ends it. Changing the filters or the search clears the ticks (with a toast);
     All that match follows the filters. Actions: { key, label, icon, danger?, typeYes?, can?(row) -> true | reason, apply(row), allowed?() }.
     asks: the action's permission key: while its approval is on, the batch becomes one request (P164), decided as a whole.
     Up to 100 ticked rows are done at once with a result (done, skipped with why); All that match, or more than 100, runs as
     a background job (P95). Destructive actions ask first, with the count; deletes need YES. Ticks are never in the link. */
  function useBatch(LS, o) {
    const key = o.key || (r => r.id);
    const B = reactive({ on: false, ids: [], all: false, noun: o.noun || 'rows' });
    B.actions = computed(() => (o.actions || []).filter(a => !a.allowed || a.allowed()).map(a => a.asks && G.approvalNeeded(a.asks, 'ho') ? { ...a, waits: true, name: a.label, label: 'Request to ' + a.label[0].toLowerCase() + a.label.slice(1) } : a));
    B.usable = () => (o.usable ? o.usable() : true) && B.actions.length > 0;
    B.total = computed(() => LS.rows.value.length);
    B.count = computed(() => B.all ? B.total : B.ids.length);
    B.isTicked = (r) => B.all || B.ids.includes(key(r));
    B.start = (r) => { B.on = true; B.all = false; B.ids = r ? [key(r)] : []; };
    B.stop = () => { B.on = false; B.all = false; B.ids = []; };
    B.tick = (r) => { if (B.all) { B.all = false; B.ids = LS.rows.value.map(key).filter(k => k !== key(r)); return; } const k = key(r), i = B.ids.indexOf(k); if (i > -1) B.ids.splice(i, 1); else B.ids.push(k); };
    B.tickPage = () => { B.all = false; const ks = LS.rows.value.map(key); B.ids = [...new Set([...B.ids, ...ks])]; };
    B.selectAll = () => { B.all = true; B.ids = []; };
    B.clear = () => { B.all = false; B.ids = []; };
    LS.batch = B;
    watch(() => [JSON.stringify(LS.S.filters), o.query ? o.query() : G.search], () => {
      if (!B.on || B.all || !B.ids.length) return; B.ids = []; toast('Ticks cleared', 'The filters or the search changed, so nothing is acted on that you no longer see.', 'ListX');
    });
    const onKey = (e) => { if (e.key === 'Escape' && B.on && !OVERLAYS.length) B.stop(); };
    onMounted(() => window.addEventListener('keydown', onKey)); onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); B.stop(); });
    B.run = (a) => {
      const rows = B.all ? [...LS.rows.value] : LS.rows.value.filter(r => B.ids.includes(key(r))); const n = rows.length; if (!n) return;
      const what = B.all ? 'all ' + n + ' ' + B.noun + ' that match' : n + ' ' + (n === 1 ? B.noun.replace(/s$/, '') : B.noun);
      const exec = () => {
        if (B.all || n > 100) {   // P95: big batches run in the background
          startJobRun({ kind: 'bulk', title: a.label + ': ' + what, format: '—', params: [['Action', a.label], ['Rows', B.all ? 'All that match (sent as the filter)' : n + ' ticked'], ['Filters', LS.chips().map(c => c.text).join(' · ') || 'None']], rows: n });
          rows.forEach(r => { if (!a.can || a.can(r) === true) a.apply(r); }); B.stop(); return;
        }
        const done = [], skipped = [];
        rows.forEach(r => { const ok = a.can ? a.can(r) : true; if (ok === true) { a.apply(r); done.push(r); } else skipped.push({ label: o.label ? o.label(r) : key(r), reason: ok }); });
        B.ids = B.ids.filter(k => !done.some(r => key(r) === k) || LS.rows.value.some(r => key(r) === k));
        if (skipped.length) openDialog({ kind: 'info', title: a.label + ': ' + done.length + ' done, ' + skipped.length + ' skipped', component: BatchResult, props: { done: done.length, skipped } });
        else toast(a.label + ': ' + done.length + ' done', '', a.icon || 'CircleCheck');
      };
      /* P164: the batch waits: one request for the rows the action applies to; the others are told now, and are not in it */
      if (a.waits) {
        const can = r => a.can ? a.can(r) : true, go = rows.filter(r => can(r) === true), not = rows.filter(r => can(r) !== true).map(r => ({ label: o.label ? o.label(r) : key(r), reason: can(r) }));
        if (!go.length) { openDialog({ kind: 'info', title: a.name + ': nothing to ask for', component: BatchResult, props: { done: 0, skipped: not } }); return; }
        const noun = go.length === 1 ? B.noun.replace(/s$/, '') : B.noun, title = go.length + ' ' + noun;
        G.approvalGate(a.asks, { kind: 'batch', id: ulid('b'), label: title, meta: not.length ? not.length + ' ticked ' + (not.length === 1 ? 'row is' : 'rows are') + ' left out: ' + not.map(x => x.label + ' (' + x.reason + ')').join(', ') : '', loc: 'ho', noun,
          rows: go.map(r => ({ label: o.label ? o.label(r) : key(r), sub: o.sub ? o.sub(r) : '' })), onSent: () => B.stop(),
          start: markRaw((req) => { const skipped = []; go.forEach(r => { const ok = LS.rows.value.includes(r) || !o.exists || o.exists(r) ? can(r) : 'it is gone'; if (ok !== true) skipped.push([o.label ? o.label(r) : key(r), ok]); else a.apply(r); });
            const run = startJobRun({ kind: 'bulk', title: a.name + ': ' + title, format: '—', params: [['Action', a.name], ['Rows', String(go.length)], ['Approved', req.no]], rows: go.length - skipped.length, skipped }); req.job = run.id; }) }, () => {});
        return;
      }
      if (a.danger || a.confirm) openDialog({ kind: 'confirm', title: a.label + ': ' + what + '?', text: a.confirm || 'This applies to ' + what + '.' + (a.typeYes ? ' It cannot be undone.' : ''), confirmText: a.typeYes ? 'YES' : '', actions: [{ label: a.label, primary: true, danger: !!a.danger, run: () => exec() }] });
      else exec();
    };
    return B;
  }
  const BatchResult = { props: { done: Number, skipped: Array, dialog: Object },
    template: `<div class="grid gap-3 text-sm"><p>{{ done }} done. These were skipped:</p><ul class="divide-y rounded-lg border" data-testid="batch-skipped"><li v-for="(x, i) in skipped" :key="i" class="flex flex-wrap items-baseline justify-between gap-x-3 px-3 py-2"><span class="font-medium">{{ x.label }}</span><span class="text-muted-foreground">{{ x.reason }}</span></li></ul></div>` };
  const BatchBar = {
    props: { b: Object },
    setup(p) { const shown = computed(() => p.b.actions.slice(0, 2)); const extra = computed(() => p.b.actions.slice(2)); const pExtra = computed(() => p.b.actions.slice(1)); return { shown, extra, pExtra }; },   // a phone shows the first action and More
    template: `<div class="flex flex-wrap items-center gap-x-2 gap-y-2" data-testid="batch-bar">
      <Button variant="outline" size="sm" @click="b.stop()"><Icon name="Check" :size="14"/>Done</Button>
      <span class="text-sm font-medium tnum" role="status" data-testid="batch-count">{{ b.all ? 'All ' + b.total + ' that match' : b.ids.length + ' ticked' }}</span>
      <Button v-if="!b.all" variant="ghost" size="sm" @click="b.tickPage()">Tick this page</Button>
      <Button v-if="!b.all" variant="ghost" size="sm" @click="b.selectAll()" data-testid="batch-all">All {{ b.total }} that match</Button>
      <Button v-if="b.all || b.ids.length" variant="ghost" size="sm" class="text-muted-foreground" @click="b.clear()">Clear</Button>
      <div class="ml-auto hidden items-center gap-1.5 sm:flex">
        <DropdownMenu v-if="extra.length" :items="extra.map(a => ({ id: a.key, label: a.label, icon: a.icon }))" @select="it => b.run(extra.find(a => a.key === it.id))"><template #trigger><Button variant="outline" size="sm" :disabled="!b.count">More<Icon name="ChevronDown" :size="14"/></Button></template></DropdownMenu>
        <Button v-for="(a, i) in shown" :key="a.key" size="sm" :variant="a.danger ? 'outline' : (i === shown.length - 1 ? 'default' : 'outline')" :class="a.danger && 'text-destructive'" :disabled="!b.count" @click="b.run(a)"><Icon v-if="a.icon" :name="a.icon" :size="14"/>{{ a.label }}</Button>
      </div>
      <Teleport to="body"><div class="fixed inset-x-0 bottom-0 z-40 border-t bg-background px-3 pt-3 shadow-[0_-4px_12px_rgba(0,0,0,.08)] sm:hidden" style="padding-bottom:calc(.75rem + env(safe-area-inset-bottom,0px))" data-testid="batch-bar-phone">
        <div class="flex items-center gap-2"><span class="mr-auto text-sm font-medium tnum">{{ b.all ? 'All ' + b.total : b.ids.length + ' ticked' }}</span>
          <DropdownMenu v-if="pExtra.length" :items="pExtra.map(a => ({ id: a.key, label: a.label, icon: a.icon }))" @select="it => b.run(pExtra.find(a => a.key === it.id))"><template #trigger><Button variant="outline" size="sm" :disabled="!b.count">More</Button></template></DropdownMenu>
          <Button v-if="b.actions[0]" size="sm" :variant="b.actions[0].danger ? 'outline' : 'default'" :class="['min-h-8 min-w-0 max-w-[13rem] !h-auto !whitespace-normal py-1', b.actions[0].danger && 'text-destructive']" :disabled="!b.count" @click="b.run(b.actions[0])"><span class="min-w-0 break-words">{{ b.actions[0].label }}</span></Button></div></div></Teleport>
    </div>`
  };

  /* ================================================================ P40: PRIORITY COLUMNS
     ListRows   the rows of a ListCard: one CSS grid per row, driven by the module's columns. The card measures its own width
                (ResizeObserver) and folds columns instead of switching layouts (no table/cards switch, no view toggle).
     column     { key, label, short?, identity?, hero?, status?, priority, fold: 'badge'|'meta', min, sort?, text(row),
                  variant?(row) (badge/status tone), mono?, sub? (hero sub-label), indent?(row) (tree lists, px) }
                identity (exactly one) and hero (at most one) never fold; the highest priority number folds first.
                status folds right: badge level with the title, the hero directly under it. fold:'badge' -> title line.
                fold:'meta' -> the meta line after baseMeta(row), while it fits on two lines; the rest -> "+N more" strip.
                P112 (amends P40): on a tight card, when the widest title on the page does not fit beside the widest status pill
                or hero, every row stacks: title (and badges), then the status and the hero on a line under it, then the meta
                line. No right-hand column; the header shows the identity heading only. One decision per list.
                P170 (amends P40, P112, P148): nothing is cut (nothing ends in an ellipsis or is clamped; everything wraps). Measured once per
                page of rows: the identity's floor is min(40%, its longest name + icon tile); the free width goes to the columns whose
                longest text or header is wider than their min, up to LR_WIDEST each, in proportion; every column has a fixed width.
                P172 (amends P40, P50, P112, P170): no arrow at the end of a row, at any width: the whole row opens the record. On a
                phone (a card under PHONE_W) and on any tight card the hero sits under the title at the right edge: beside the
                status, or beside the meta line when the list has no status. A folded status counts in what the title has beside it.
     slots      #icon="{ row }" (40px tile), #cell-<key>="{ row }" (grid cell when unfolded), #actions="{ row }" (own column; on tight rows level with the title while the identity keeps 140px, else on a line under the meta line, P50)
     emits      open(row): the whole row opens the record. Reference: docs/platform/p40-priority-columns.html */
  const LR_GAP = 16, LR_PADX = 32, PHONE_W = 480, LR_FIG = 150, ACT_TOP_MIN_ID = 140, STACK_MIN_ID = 170, LR_WIDEST = 300, LR_SIDE = 110;   // P170: a column grows to its longest text up to LR_WIDEST; LR_SIDE: a tight hero / folded status   // P50: actions go level with the title only while the identity keeps 140px (icon tile + a readable name); P112: below 170px beside the hero, the hero moves under the title
  let _lrCtx = null;
  function lrMeasure(t) { try { if (!_lrCtx) { _lrCtx = document.createElement('canvas').getContext('2d'); _lrCtx.font = '12px Geist, ui-sans-serif, system-ui, sans-serif'; } return _lrCtx.measureText(t).width; } catch (e) { return t.length * 6.3; } }
  const ListRowsFold = {   // until 2.39.0: one row that folded; replaced by the three views (P173)
    props: { list: Object, rows: Array, columns: Array, rowKey: { type: Function, default: (r) => r.id }, baseMeta: { type: Function, default: () => '' }, actionsWidth: { type: Number, default: 40 }, empty: { type: String, default: '' }, clickable: { type: Boolean, default: true }, rowClass: { type: Function, default: () => '' } },
    emits: ['open'],
    setup(p, { slots, emit }) {
      const root = ref(null); const W = ref(1024); let ro = null;
      onMounted(() => { const w0 = root.value && root.value.clientWidth; if (w0) W.value = w0; try { ro = new ResizeObserver((es) => { const w = Math.round(es[0].contentRect.width); if (w > 0) W.value = w; }); ro.observe(root.value); } catch (e) {} });
      onBeforeUnmount(() => { if (ro) ro.disconnect(); });
      const open = reactive({});
      const P = computed(() => {
        const w = W.value, cols = p.columns, live = new Set(cols.map(c => c.key));
        const idc = cols.find(c => c.identity) || cols[0];
        const actW = slots.actions ? p.actionsWidth + LR_GAP : 0;
        // P170: measured once per page of rows, so every row shares one template and lines up with the header
        const rows = (p.rows || []).slice(0, 60), K = 14 / 12 * 1.06, KN = (idc.mono ? 14 : 16) / 12 * 1.04 /* a title is drawn at 16px; a mono one at 13px, counted as 14 because its letters are wider than the font measured with */, txt = (c, r) => { try { return String(c.text(r) || ''); } catch (e) { return ''; } };
        const widest = (c, scale, extra) => Math.ceil(Math.max(0, ...rows.map(r => lrMeasure(txt(c, r)) * scale)) + extra);
        // P172 (2.39.0): a number is never broken: a hero or right-aligned column is at least its longest unbroken text on the page
        const unbroken = (c) => (c.hero || c.right ? Math.min(LR_WIDEST, Math.ceil(Math.max(0, ...rows.flatMap(r => txt(c, r).split(/\s+/).map(t => lrMeasure(t) * K))) + 4)) : 0);
        const mins = new Map(cols.map(c => [c, Math.max(c.min || (c.identity ? 200 : 100), c.identity ? 0 : unbroken(c))])), minOf = (c) => mins.get(c);
        // P170, P172: the identity keeps up to half of the card, or only its longest name (with the icon tile) when that is less
        const named = rows.length ? Math.ceil(Math.max(lrMeasure(idc.label) + 20, ...rows.map(r => lrMeasure(txt(idc, r)) * KN + (idc.indent ? idc.indent(r) : 0))) + 8 + (slots.icon ? 52 : 0)) : Infinity;
        const floor = Math.min(Math.round(w * 0.5), named);
        // a status folded with no hero beside it takes a right-hand column of its own (the widest pill): the identity gives it the room
        const statusCol = cols.find(c => c.status), heroCol = cols.find(c => c.hero);
        const statusRight = () => (statusCol && !live.has(statusCol.key) && !(heroCol && live.has(heroCol.key)) ? (rows.length ? Math.max(48, widest(statusCol, 1, 30)) : LR_SIDE) + LR_GAP : 0);
        const need = () => LR_PADX + actW + statusRight() + cols.filter(c => live.has(c.key)).reduce((s, c) => s + (c.identity ? Math.max(minOf(c), floor) : minOf(c)), 0) + (live.size - 1) * LR_GAP;
        const phoneFig = w < PHONE_W && !!heroCol;   // P172: every phone list with a hero looks the same, whether or not its titles would fit beside it
        while (need() > w || phoneFig) { const cand = cols.filter(c => live.has(c.key) && !c.identity && !c.hero).sort((a, b) => b.priority - a.priority)[0]; if (!cand) break; live.delete(cand.key); }
        const liveCols = cols.filter(c => live.has(c.key)); const folded = cols.filter(c => !live.has(c.key)).sort((a, b) => a.priority - b.priority);
        const others = liveCols.filter(c => !c.identity).reduce((s, c) => s + minOf(c), 0) + (liveCols.length - 1) * LR_GAP + LR_PADX + actW;
        const othersAll = others + statusRight();   // what the identity has beside it, the status's own column too
        const tight = phoneFig || w - othersAll < minOf(idc);
        const actCol = !!slots.actions && !tight;
        const hero = liveCols.find(c => c.hero); const statusF = folded.find(c => c.status);
        const idTop = w - LR_PADX - p.actionsWidth - LR_GAP - (statusF && !hero ? LR_GAP + 110 : 0);   // identity width if the actions sat level with the title
        let actTop = !!slots.actions && tight && idTop >= ACT_TOP_MIN_ID;   // P50: actions sit level with the title, at the right
        let actBelow = !!slots.actions && tight && !actTop;                 // P50 amended: when that would squeeze the name, they keep a line under the meta line
        // P170: what the identity can spare goes to the columns whose longest text (or header) is wider than their min, up
        // to LR_WIDEST each, in proportion when there is not enough for all; what still does not fit wraps, never cut
        const grow = {};
        if (!tight && rows.length) {
          const wants = liveCols.filter(c => c !== idc).map(c => ({ c, more: Math.max(0, Math.min(LR_WIDEST, Math.max(widest(c, K, c.status || c.fold === 'badge' ? 30 : 4), lrMeasure(c.label) + 20)) - minOf(c)) }));
          const all = wants.reduce((t, x) => t + x.more, 0), spare = Math.max(0, w - othersAll - floor);   // the identity's min decides folding; what it can spare is measured from its names
          for (const x of wants) grow[x.c.key] = all ? Math.floor(x.more * Math.min(1, spare / all)) : 0;
        }
        const grown = Object.values(grow).reduce((t, x) => t + x, 0);
        const idMin = Math.max(0, Math.min(Math.max(minOf(idc), floor), w - othersAll - grown));
        const tpl = liveCols.map(c => c.identity ? (tight ? 'minmax(0,1fr)' : 'minmax(' + Math.round(idMin) + 'px,1fr)') : (c.hero && tight ? (rows.length ? Math.min(LR_SIDE, widest(c, K, 2)) : LR_SIDE) + 'px' : (minOf(c) + (grow[c.key] || 0)) + 'px'));
        if (statusF && !hero) tpl.push((rows.length ? Math.max(48, widest(statusF, 1, 30)) : LR_SIDE) + 'px');   // fixed: a max-content column takes each row's own width, and the rows drift from the header
        if (actCol) tpl.push(p.actionsWidth + 'px');   // fixed: each row is its own grid, so rows with and without actions line up
        if (actTop) tpl.push(p.actionsWidth + 'px');   // fixed, as every other column (P170: the rows line up with the header)
        let actR = actTop ? p.actionsWidth + LR_GAP : 0;
        let identW = tight ? w - LR_PADX - actR - (statusF ? LR_GAP + 110 : 0) : w - othersAll - grown;   // P170: the meta line's cap less what was given away
        // P172: on a tight card the hero sits under the title at the right edge, so the name keeps the width and the numbers line up
        const fig = { on: tight && !!hero, share: tight && !!hero && !statusF, w: 0, out: null };
        // P112: so does a folded status with no hero, when the title keeps too little room or the widest title does not fit beside the widest pill
        const actFits = !!slots.actions && w - LR_PADX - p.actionsWidth - LR_GAP >= ACT_TOP_MIN_ID;   // with nothing else beside the title
        let stack = fig.on || (tight && !!statusF && (identW < STACK_MIN_ID || (actBelow && actFits)));
        if (tight && !stack && statusF && rows.length) {
          const nameW = Math.max(...rows.map(r => lrMeasure(txt(idc, r)) * KN)), rightW = widest(statusF, 1, 30);
          stack = w - LR_PADX - actR - LR_GAP - rightW - (slots.icon ? 52 : 0) < nameW;
        }
        let gridCols = liveCols, tplS = tpl;
        if (stack) {
          if (actFits && !actTop) { actTop = true; actBelow = false; actR = p.actionsWidth + LR_GAP; }   // P50
          gridCols = liveCols.filter(c => !c.hero); tplS = gridCols.map(c => c.identity ? 'minmax(0,1fr)' : minOf(c) + 'px'); if (actCol) tplS.push(p.actionsWidth + 'px'); if (actTop) tplS.push(p.actionsWidth + 'px');
          identW = w - LR_PADX - actR;
          if (fig.share) { fig.w = Math.min(LR_FIG, widest(hero, K, 6)); identW -= fig.w + LR_GAP; }
          if (fig.on && actTop) { fig.out = { marginRight: -actR + 'px' }; identW += actR; }   // the lines under the title reach the card's edge, under the actions
        }
        return { fig, stack, gridCols, actCol, actTop, actBelow, liveCols, folded, tight, hero, statusF, badgeF: folded.filter(c => c.fold === 'badge' && !c.status), metaF: folded.filter(c => c.fold !== 'badge' && !c.status), tpl: tplS.join(' '), cap: Math.max(80, (identW - 52) * 2 - 76) };
      });
      // greedy meta fill: folded meta columns join the meta line in priority order while two lines hold them
      // P148: where a column folds it shows foldText (no header beside it), else its text; the first folded part joins an
      // empty line whole, and a `wrap` column always joins whole; each part keeps its column, so a foldSlot column draws its slot
      const ft = (c, r) => (c.foldText ? c.foldText(r) : c.text(r));
      function meta(r) {
        const base = p.baseMeta(r) || ''; const F = P.value.fig; const cap = P.value.cap + (F.share ? 2 * Math.max(0, F.w - lrMeasure(ft(P.value.hero, r)) * 14 / 12 * 1.06 - 6) : 0);   // one very large number takes room only from its own row
        const shown = []; const rest = []; let line = base;
        for (const c of P.value.metaF) { const t = ft(c, r); if (t === '' || t == null) continue; const nx = line ? line + ' · ' + t : t; if (!rest.length && (!line || c.wrap || lrMeasure(nx) <= cap)) { shown.push({ t, c }); line = nx; } else rest.push(c); }
        const k = p.rowKey(r); const isOpen = rest.length > 0 && !!open[k];
        const parts = (base ? [{ t: base, c: null }] : []).concat(isOpen ? [] : shown);
        return { parts, rest, isOpen, k };
      }
      function toggle(k) { open[k] = !open[k]; }
      const bOn = computed(() => !!(p.list && p.list.batch && p.list.batch.on));
      let pressT = null, pressed = false;   // P99: a long press on a row starts batch mode with that row ticked
      const pressStart = (e, r) => { if (!p.list || !p.list.batch || bOn.value || !p.list.batch.usable() || e.pointerType === 'mouse') return; pressed = false; pressT = setTimeout(() => { pressed = true; p.list.batch.start(r); if (navigator.vibrate) navigator.vibrate(15); }, 500); };
      const pressEnd = () => clearTimeout(pressT);
      const onCtx = (e) => { if (p.list && p.list.batch && p.list.batch.usable() && isPhoneNow()) e.preventDefault(); };   // the long press is ours, not the browser's menu
      function onRow(e, r) { if (pressed) { pressed = false; return; } if (bOn.value) { if (e.target.closest('a,[data-stop]')) return; p.list.batch.tick(r); return; } if (!p.clickable) return; if (e.target.closest('button,a,input,select,textarea,label,[role=combobox],[data-stop]')) return; emit('open', r); }
      function sortBy(c) { const L = p.list; if (!L || !c.sort) return; if (L.S.sort === c.sort) L.S.dir = L.S.dir === 'asc' ? 'desc' : 'asc'; else { L.S.sort = c.sort; L.S.dir = 'asc'; } L.refresh(); }
      const LM = useListMotion(() => p.rows || [], p.rowKey, () => (p.list && p.list.sig ? p.list.sig.value : ''));
      return { root, P, meta, ft, toggle, onRow, sortBy, slots, bOn, pressStart, pressEnd, onCtx, LM };
    },
    template: `<div ref="root" class="min-w-0" :class="P.tight && 'lr-tight'">
      <div class="grid min-h-9 items-center gap-x-4 border-b px-4 py-1.5 text-xs font-medium text-muted-foreground" :style="{ gridTemplateColumns: P.tpl }" data-lr-head>
        <template v-for="c in P.gridCols" :key="c.key">
          <button v-if="c.sort && list" type="button" :class="['flex min-w-0 items-center gap-1 text-left hover:text-foreground', c.hero && 'justify-end text-right']" @click="sortBy(c)" :aria-label="'Sort by ' + c.label">
            <span class="min-w-0 break-words">{{ P.tight && c.short ? c.short : c.label }}</span><Icon v-if="list.S.sort === c.sort" :name="list.S.dir === 'asc' ? 'ChevronUp' : 'ChevronDown'" :size="12"/></button>
          <span v-else :class="['min-w-0 break-words', c.hero && 'text-right']">{{ P.tight && c.short ? c.short : c.label }}</span>
        </template>
        <span v-if="P.statusF && !P.hero && !P.stack" class="min-w-0 break-words text-right">{{ P.statusF.label }}</span><span v-if="P.actCol"></span><span v-if="P.actTop"></span>
      </div>
      <p v-if="!rows.length" class="grid h-32 place-items-center px-4 text-center text-sm text-muted-foreground">{{ empty || 'Nothing matches.' }}</p>
      <TransitionGroup tag="div" name="lr" :css="LM.M.live" @leave="LM.leave">
      <div v-for="(r, ri) in rows" :key="rowKey(r)" :class="['lr-item', LM.itemClass(r, ri)]" :style="LM.itemStyle(ri)" data-lr-item>
        <div v-for="m in [meta(r)]" :key="m.k" :role="bOn ? 'checkbox' : clickable ? 'link' : null" :aria-checked="bOn ? list.batch.isTicked(r) : null" :tabindex="bOn || clickable ? 0 : null" :aria-label="(bOn || clickable) && P.liveCols[0] ? P.liveCols[0].text(r) : null"
          :class="['grid min-h-14 gap-x-4', clickable && 'press-row cursor-pointer', ' border-b px-4 py-2 outline-none transition-colors hover:bg-accent/60 focus-visible:bg-accent/60', P.tight ? 'items-start' : 'items-center', m.isOpen && 'border-b-0 bg-accent/60', rowClass(r)]"
          :style="{ gridTemplateColumns: P.tpl }" @click="onRow($event, r)" @keydown.enter="onRow($event, r)" @keydown.space.prevent="bOn && onRow($event, r)" @pointerdown="pressStart($event, r)" @pointerup="pressEnd" @pointerleave="pressEnd" @pointercancel="pressEnd" @contextmenu="onCtx">
          <template v-for="c in P.gridCols" :key="c.key">
            <div v-if="c.identity" :class="['flex min-w-0 gap-3', P.tight ? 'items-start' : 'items-center']" :style="c.indent ? { paddingLeft: c.indent(r) + 'px' } : null">
              <span v-if="bOn" :class="['mt-px grid h-5 w-5 shrink-0 place-items-center self-center rounded border', list.batch.isTicked(r) ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-background']" aria-hidden="true" data-tick><Icon v-if="list.batch.isTicked(r)" name="Check" :size="13"/></span>
              <div v-if="slots.icon" class="mt-px shrink-0"><slot name="icon" :row="r"/></div>
              <div class="min-w-0 flex-1">
                <div class="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
                  <span :class="['min-w-0 break-words font-medium', c.mono && 'font-mono text-[13px]']"><slot :name="'cell-' + c.key" :row="r">{{ c.text(r) }}</slot></span>
                  <template v-for="b in P.badgeF" :key="b.key"><template v-if="ft(b, r)"><slot v-if="b.foldSlot" :name="'cell-' + b.key" :row="r" :folded="true"/><Badge v-else :variant="b.variant ? b.variant(r) : 'outline'" :class="['max-w-full !whitespace-normal break-words', b.mono && 'font-mono font-medium']">{{ ft(b, r) }}</Badge></template></template>
                </div>
                <div v-if="P.stack && ((P.statusF && P.statusF.text(r)) || (P.hero && !P.fig.share))" class="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1" :style="P.fig.out" data-testid="lr-stack">
                  <slot v-if="P.statusF && P.statusF.text(r)" :name="'cell-' + P.statusF.key" :row="r"><Badge :variant="P.statusF.variant ? P.statusF.variant(r) : 'secondary'" class="max-w-full !whitespace-normal break-words">{{ P.statusF.text(r) }}</Badge></slot>
                  <span v-if="P.hero" class="tnum ml-auto break-words text-right text-sm font-semibold" data-fig><slot :name="'cell-' + P.hero.key" :row="r">{{ P.hero.text(r) }}</slot></span></div>
                <div :style="P.fig.out" :class="[P.fig.share && 'flex items-end justify-between gap-4', P.fig.share && P.fig.out && 'mt-1']"><p v-if="m.parts.length || m.rest.length" class="lr-meta mt-0.5 text-xs leading-[1.5] text-muted-foreground [overflow-wrap:anywhere]"><span v-for="(x, i) in m.parts" :key="i"><span v-if="i" class="text-muted-foreground/60"> · </span><slot v-if="x.c && x.c.foldSlot" :name="'cell-' + x.c.key" :row="r" :folded="true"/><template v-else>{{ x.t }}</template></span>
                  <button v-if="m.rest.length" type="button" class="relative z-10 ml-1.5 inline-flex min-h-[22px] items-center rounded-full border bg-card px-2 text-[11px] font-medium text-foreground hover:bg-accent" :aria-expanded="m.isOpen" @click.stop="toggle(m.k)">{{ m.isOpen ? 'Show less' : '+' + m.rest.length + ' more' }}</button></p><span v-if="P.fig.share" class="tnum ml-auto shrink-0 text-right text-sm font-semibold leading-[1.5]" data-fig><slot :name="'cell-' + P.hero.key" :row="r">{{ P.hero.text(r) }}</slot></span></div>
                <div v-if="P.actBelow && !bOn" class="relative z-10 mt-2 flex flex-wrap items-center gap-1" data-stop><slot name="actions" :row="r"/></div>
              </div>
            </div>
            <div v-else-if="c.hero" class="min-w-0 text-right">
              <div v-if="P.statusF && P.statusF.text(r)" class="mb-1"><slot :name="'cell-' + P.statusF.key" :row="r"><Badge :variant="P.statusF.variant ? P.statusF.variant(r) : 'secondary'" class="max-w-full !whitespace-normal break-words">{{ P.statusF.text(r) }}</Badge></slot></div>
              <p class="tnum break-words text-sm font-semibold"><slot :name="'cell-' + c.key" :row="r">{{ c.text(r) }}</slot></p>
              <p v-if="c.sub && !P.tight && !P.statusF" class="break-words text-[11px] text-muted-foreground">{{ c.sub }}</p>
            </div>
            <div v-else-if="c.status || c.fold === 'badge'" class="min-w-0"><slot :name="'cell-' + c.key" :row="r"><Badge v-if="c.text(r)" :variant="c.variant ? c.variant(r) : (c.status ? 'secondary' : 'outline')" :class="['max-w-full !whitespace-normal break-words', c.mono && 'font-mono font-medium']">{{ c.text(r) }}</Badge></slot></div>
            <div v-else :class="['min-w-0 break-words text-sm', c.right && 'tnum text-right', c.mono && 'font-mono text-xs', c.muted && 'text-muted-foreground']"><slot :name="'cell-' + c.key" :row="r">{{ c.text(r) }}</slot></div>
          </template>
          <div v-if="P.statusF && !P.hero && !P.stack" class="text-right"><slot :name="'cell-' + P.statusF.key" :row="r"><Badge v-if="P.statusF.text(r)" :variant="P.statusF.variant ? P.statusF.variant(r) : 'secondary'" class="max-w-full !whitespace-normal break-words">{{ P.statusF.text(r) }}</Badge></slot></div>
          <div v-if="P.actCol" class="relative z-10 flex items-center justify-end gap-1" data-stop><slot v-if="!bOn" name="actions" :row="r"/></div>
          <div v-if="P.actTop" class="relative z-10 -mr-2 -mt-1 flex items-center justify-end gap-1" data-stop><slot v-if="!bOn" name="actions" :row="r"/></div>
          
        </div>
        <Collapse><div v-if="meta(r).isOpen" class="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-x-6 border-b bg-accent/60 px-4 pb-3 pt-1 text-xs" :class="!P.tight && slots.icon && 'pl-[68px]'">
          <div v-for="c in meta(r).rest" :key="c.key" class="flex min-w-0 justify-between gap-3 border-b border-dashed py-1"><span class="text-muted-foreground">{{ c.label }}</span><span class="tnum min-w-0 break-words text-right"><slot v-if="c.foldSlot" :name="'cell-' + c.key" :row="r" :folded="true"/><template v-else>{{ c.text(r) }}</template></span></div>
        </div></Collapse>
      </div>
      </TransitionGroup>
    </div>`
  };

  /* Export, Import + Copy link, placed in the list toolbar */
  const ListShare = {
    props: { exportFn: Function, exportTitle: String, importSpec: Object },   /* P152: importSpec = the module's import block; no block, no Import */
    /* P95: an export runs in the background; the job's Download produces the file (here the prototype's CSV) */
    setup(p) {
      const startExport = () => { const label = p.exportTitle || (findLeaf(G.view) || {}).label || 'This list';
        const run = startJobRun({ kind: 'export', title: label, format: 'CSV', file: label.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.csv', download: p.exportFn,
          params: [['Module', label], ['Filters', 'As the list was filtered when you started it'], ['Columns', 'The list\'s columns'], ['Format', 'CSV']] });
        return run; };
      const canImport = computed(() => !!p.importSpec && !G.viewAs && (!p.importSpec.perm || myPerms.value.includes(p.importSpec.perm)));
      return { copyLink, startExport, canImport, openImport };
    },
    template: `<span class="inline-flex gap-1.5"><Button v-if="exportFn" size="sm" variant="outline" @click="startExport" aria-label="Export: runs in the background"><Icon name="Download" :size="15"/><span class="hidden xl:inline">Export</span></Button><Button v-if="canImport" size="sm" variant="outline" @click="openImport(importSpec)" aria-label="Import from a file" data-testid="list-import"><Icon name="Upload" :size="15"/><span class="hidden xl:inline">Import</span></Button><Button size="sm" variant="outline" @click="copyLink()" aria-label="Copy link to this view"><Icon name="Link" :size="15"/><span class="hidden xl:inline">Copy link</span></Button></span>`
  };

  /* a parent value set by the page you came from: shown, locked, not editable */
  const LockedField = {
    props: { label: String, value: String, sub: String, icon: { type: String, default: 'Lock' } },
    template: `<div class="grid gap-1.5"><span class="text-sm font-medium">{{ label }}</span>
      <div class="flex min-h-9 items-center gap-2 rounded-md border bg-muted/40 px-3 py-1.5 text-sm"><span class="min-w-0 flex-1"><span class="block truncate font-medium">{{ value }}</span><span v-if="sub" class="block truncate text-[11px] text-muted-foreground">{{ sub }}</span></span><Icon name="Lock" :size="13" class="shrink-0 text-muted-foreground" aria-label="Set by the page you came from"/></div></div>`
  };

  /* CSV of exactly what a list shows; the parent goes into the file name */
  function exportList(LS, cols, base, scopeName) {
    const stamp = isoDay(TODAY);
    const name = ((scopeName ? scopeName + ' - ' : '') + base + ' - ' + stamp).replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim() + '.csv';
    downloadCsv(name, [cols.map(c => c[0]), ...LS.rows.value.map(r => cols.map(c => { const v = c[1](r); return v === null || v === undefined ? '' : v; }))]);
  }

  /* clipboard + CSV download (artifact downloads capability when present, plain link otherwise) */
  function copyText(t, title) { try { navigator.clipboard.writeText(t).then(() => toast(title || 'Copied', t.length > 80 ? t.slice(0, 80) + '…' : t, 'ClipboardCheck'), () => toast('Copy not allowed here', t, 'TriangleAlert')); } catch (e) { toast('Copy not allowed here', t, 'TriangleAlert'); } }
  async function downloadCsv(name, rows) {
    const esc = (v) => '"' + String(v === null || v === undefined ? '' : v).replace(/"/g, '""') + '"';
    const csv = rows.map(r => r.map(esc).join(',')).join('\n');
    let dl = null; try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; }
    if (dl) { try { await dl.save({ filename: name, data: csv }); toast('File saved', name, 'Download'); } catch (e) { if (e && e.code === 'declined') return; toast('Download not available here', 'Open the page in a browser to save it.', 'TriangleAlert'); } return; }
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('File saved', name, 'Download'); } catch (e) { toast('Download not available here', name, 'TriangleAlert'); }
  }
