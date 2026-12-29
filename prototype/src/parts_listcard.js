
  /* ================================================================ P39: SCOPED LISTS, ONE-CARD LISTS, LINKABLE VIEWS
     ListCard   one card per list (P40 stack): [filters, clear, sort, refresh | View, More, actions] / [quick tabs, own scrollable row] / [search, own row]
                / chips / summary / rows. Rows are ListRows (parts_listviews.js): a full table, a fit table or cards, the user's choice (P173).
                search: pass a string for the list's own search box (scoped lists, page-level tabs); leave it out to follow
                the top bar (P22). refresh: false inside details tabs (the page header refreshes).
                Card grids (forms, media, delegations) keep ListToolbar: cards inside a card read badly.
     ListShare  Import (with an import spec, P152), Export and Copy link: put in the ListCard actions slot, it draws nothing and adds
                them to the card's More menu (P173, 2.44.0), after Select many rows.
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
      const views = reactive({ n: 0, share: null }); provide('listCard', views);   // P173: the view switch shows only when the card holds rows
      const { view } = useListView(p.list); const viewNow = computed(() => LIST_VIEWS.find(v => v.id === view.value) || LIST_VIEWS[0]);
      const openView = () => openDialog({ kind: 'info', title: 'View', closeLabel: 'Done', size: 'sm', component: ViewPanel, props: { list: p.list, columns: views.cols ? views.cols() : [] } });
      const moreItems = computed(() => [...(B.value && B.value.usable() ? [{ id: 'batch', label: 'Select many rows', icon: 'ListChecks', run: () => B.value.start() }] : []), ...(views.share ? views.share() : [])]);
      return { viewNow, openView, moreItems, views, sortItems, onSort, sortLabel, own, topQ, G, B };
    },
    template: `<section class="kpi min-w-0 overflow-hidden rounded-xl border bg-card shadow-sm" data-list-card>
      <div class="grid grid-cols-[minmax(0,1fr)] gap-2 border-b p-2 sm:px-3">
        <BatchBar v-if="B && B.on" :b="B"/>
        <div v-else class="flex items-center gap-1" data-toolbar>
          <Button variant="ghost" size="sm" class="gap-1.5 max-sm:px-2" @click="list.openFilters()" data-testid="filter-trigger-btn" :aria-label="'Filters' + (list.activeCount.value ? ', ' + list.activeCount.value + ' active' : '')"><Icon name="ListFilter" :size="15"/><span class="hidden sm:inline">Filters</span><span v-if="list.activeCount.value" class="tnum rounded-full bg-primary px-1.5 text-[11px] font-semibold leading-4 text-primary-foreground">{{ list.activeCount.value }}</span></Button><Button v-if="list.activeCount.value" variant="ghost" size="sm" class="gap-1.5 text-muted-foreground max-sm:px-2" @click="list.clearAll()" :aria-label="'Clear ' + list.activeCount.value + ' filters'"><Icon name="X" :size="15"/><span class="hidden sm:inline">Clear {{ list.activeCount.value }}</span></Button><DropdownMenu :items="sortItems" @select="onSort" label="Sort by" align="start"><template #trigger><Button variant="ghost" size="sm" class="gap-1.5 max-sm:px-2" :aria-label="'Sort: ' + sortLabel + ', ' + (list.S.dir==='asc' ? 'ascending' : 'descending')"><Icon name="ArrowDownUp" :size="15"/><span class="hidden sm:inline">Sort: {{ sortLabel }}</span><span class="text-muted-foreground">{{ list.S.dir==='asc' ? '↑' : '↓' }}</span></Button></template></DropdownMenu>
          <RefreshButton v-if="refresh" :icon-only="true" :loading="list.S.loading" :updated-at="list.S.updatedAt" @refresh="list.refresh()"/><slot name="tools"/>
          <div class="ml-auto flex shrink-0 items-center gap-1"><Button v-if="views.n" variant="ghost" size="sm" class="gap-1.5 max-sm:px-2" :aria-label="'View: ' + viewNow.label" data-testid="view-btn" @click="openView"><Icon :name="viewNow.icon" :size="15"/><span class="hidden sm:inline">View</span></Button>
            <DropdownMenu v-if="moreItems.length" :items="moreItems" label="More" align="end" @select="it => it.run()"><template #trigger><Button variant="ghost" size="sm" class="px-2" aria-label="More: batch, import, export, copy link" data-testid="list-more"><Icon name="Ellipsis" :size="16"/></Button></template></DropdownMenu>
            <slot name="actions"/></div>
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
      if (a.danger || a.confirm) openDialog({ kind: 'confirm', title: a.label + ': ' + what + '?', text: (typeof a.confirm === 'function' ? a.confirm(rows) : a.confirm) || 'This applies to ' + what + '.' + (a.typeYes ? ' It cannot be undone.' : ''), confirmText: a.typeYes ? 'YES' : '', actions: [{ label: a.label, primary: true, danger: !!a.danger, run: () => exec() }] });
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

  /* Import, Export and Copy link, for the list's More menu */
  const ListShare = {
    props: { exportFn: Function, exportTitle: String, startExport: Function, importSpec: Object },   /* P152: importSpec = the module's import block; no block, no Import */
    /* P95: an export runs in the background; the job's Download produces the file (here the prototype's CSV) */
    setup(p) {
      const startExport = () => { const label = p.exportTitle || (findLeaf(G.view) || {}).label || 'This list';
        const run = startJobRun({ kind: 'export', title: label, format: 'CSV', file: label.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.csv', download: p.exportFn,
          params: [['Module', label], ['Filters', 'As the list was filtered when you started it'], ['Columns', 'The list\'s columns'], ['Format', 'CSV']] });
        return run; };
      const canImport = computed(() => !!p.importSpec && !G.viewAs && (!p.importSpec.perm || myPerms.value.includes(p.importSpec.perm)));
      const card = inject('listCard', null);
      /* whether there is an export, not the function: a page may pass a new one at each draw, and the card would draw again for it, without end */
      const canExport = computed(() => !!(p.exportFn || p.startExport));
      if (card) card.share = () => [...(canImport.value ? [{ id: 'import', label: 'Import from a file', icon: 'Upload', run: () => openImport(p.importSpec) }] : []), ...(canExport.value ? [{ id: 'export', label: 'Export', icon: 'Download', run: () => (p.startExport || startExport)() }] : []), { id: 'link', label: 'Copy link to this view', icon: 'Link', run: () => copyLink() }];
      onBeforeUnmount(() => { if (card) card.share = null; });
      return () => null;
    }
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
