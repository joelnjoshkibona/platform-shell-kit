  /* ================================================================ P173: THREE VIEWS OF ONE LIST
     The same columns, search, filters, sort, batch and actions; only the drawing differs. A switch in the list's toolbar:
       full   Full table: every column on one line, as wide as its longest text. Wider than the card, it scrolls inside the
              card; the header, the name and the actions stay in sight.
       fit    Fit table: the columns that fit whole; the others wait behind the arrow at the start of the row. Never scrolls sideways.
       cards  Cards: name, then status (left) and number (right), the first labeled lines, and Show more.
     Rows are comfortable (name with its line under it, 57px) or compact (one line, a spreadsheet's 28px), chosen in the
     Columns panel, where each user also shows, hides and orders the columns of a list. Nothing is cut: a column folds before its text would break; only a
     text longer than LT_LONG wraps. A phone starts on Cards, a wider screen on Fit; the choice is remembered per list, and
     for phones apart. useList({ view: 'cards' }) sets another start. */
  const LT_LONG = 420, LC_LINES = 3;
  const LIST_VIEWS = [{ id: 'full', label: 'Full table', icon: 'Table2', hint: 'Every column; scrolls sideways' }, { id: 'fit', label: 'Fit table', icon: 'Rows3', hint: 'The columns that fit; the rest behind the arrow' }, { id: 'cards', label: 'Cards', icon: 'LayoutGrid', hint: 'A card per record' }];
  const LV_KEY = PRODUCT.storageKey + '-list-views';
  const LV = reactive((() => { try { return JSON.parse(localStorage.getItem(LV_KEY) || '{}'); } catch (e) { return {}; } })());
  const LV_PHONE = ref(isPhoneNow()); try { window.matchMedia('(max-width: 639px)').addEventListener('change', (e) => { LV_PHONE.value = e.matches; }); } catch (e) {}
  function useListView(list) {
    const at = G.view + ':' + ((list && list.noun) || '');   // fixed when the list opens, so leaving the page never changes its view
    const key = computed(() => (LV_PHONE.value ? 'phone:' : '') + at);
    const view = computed(() => LV[key.value] || (LV_PHONE.value ? 'cards' : (list && list.view) || 'fit'));
    const setView = (v) => { LV[key.value] = v; try { localStorage.setItem(LV_KEY, JSON.stringify(LV)); } catch (e) {} };
    return { view, setView };
  }
  /* a user's own columns for one list: { order: [keys], off: [keys], compact } ; the name is always first and always shown */
  const useListCols = (list) => { const at = 'cols:' + G.view + ':' + ((list && list.noun) || '');
    const pref = computed(() => LV[at] || {});
    const save = (v) => { LV[at] = { ...pref.value, ...v }; try { localStorage.setItem(LV_KEY, JSON.stringify(LV)); } catch (e) {} };
    const reset = () => { delete LV[at]; try { localStorage.setItem(LV_KEY, JSON.stringify(LV)); } catch (e) {} };
    const ordered = (cols) => { const o = pref.value.order; if (!o) return cols; const id = cols.find(c => c.identity), at = (c) => { const i = o.indexOf(c.key); return i < 0 ? 99 : i; };
      return [id, ...cols.filter(c => c !== id).sort((a, b) => at(a) - at(b))]; };
    /* once a user has ordered the columns, the last ones are the first to go behind More; until then the module's priorities decide */
    const mine = (cols) => { const off = pref.value.off || []; const L = ordered(cols).filter(c => c.identity || !off.includes(c.key)); return pref.value.order ? L.map((c, i) => c.identity || c.hero ? c : { ...c, priority: i + 2 }) : L; };
    return { pref, save, reset, ordered, mine }; };
  const LM_MORE = ref((() => { try { return localStorage.getItem(LV_KEY + '-more') || 'accordion'; } catch (e) { return 'accordion'; } })());   // the draft compares two: under the row, or in a dialog
  watch(LM_MORE, v => { try { localStorage.setItem(LV_KEY + '-more', v); } catch (e) {} });
  const ColumnsPanel = {
    props: { list: Object, columns: Array, dialog: Object },
    setup(p) {
      const C = useListCols(p.list), rows = computed(() => C.ordered(p.columns)), off = computed(() => C.pref.value.off || []), drag = ref(null), root = ref(null);
      const shown = (c) => c.identity || !off.value.includes(c.key);
      const flip = (c) => C.save({ off: shown(c) ? [...off.value, c.key] : off.value.filter(k => k !== c.key) });
      const move = (key, to) => { const o = rows.value.filter(c => !c.identity).map(c => c.key), from = o.indexOf(key); if (to < 0 || to >= o.length || to === from) return; o.splice(to, 0, o.splice(from, 1)[0]); C.save({ order: o }); };
      /* one pointer drag for mouse and finger; the arrows do the same for the keyboard */
      const down = (e, c) => { drag.value = c.key; e.currentTarget.setPointerCapture(e.pointerId); };
      const over = (e) => { if (!drag.value) return; const li = [...root.value.querySelectorAll('li[data-col]')]; const i = li.findIndex(x => { const b = x.getBoundingClientRect(); return e.clientY >= b.top && e.clientY <= b.bottom; }); if (i >= 0) move(drag.value, i); };
      const up = () => { drag.value = null; };
      const compact = computed({ get: () => !!C.pref.value.compact, set: v => C.save({ compact: v }) });
      return { ...C, rows, shown, flip, move, down, over, up, drag, root, compact, LM_MORE };
    },
    template: `<div ref="root" class="grid gap-4 text-sm" data-testid="columns-panel">
      <div><div class="mb-1 flex items-center justify-between"><p class="text-xs font-medium text-muted-foreground">Tick the columns to show. Drag to change their order.</p><Button variant="ghost" size="sm" class="h-7" :disabled="!pref.order && !(pref.off || []).length" @click="save({ order: undefined, off: undefined })">Reset</Button></div>
      <ul class="rounded-lg border">
        <li v-for="(c, i) in rows" :key="c.key" :data-col="c.identity ? null : c.key" :class="['flex min-h-11 items-center gap-2 border-b px-2 last:border-b-0', drag===c.key && 'bg-accent']">
          <span v-if="c.identity" class="grid h-9 w-8 place-items-center text-muted-foreground/60"><Icon name="Lock" :size="13"/></span>
          <span v-else class="grid h-9 w-8 cursor-grab touch-none place-items-center rounded text-muted-foreground hover:bg-accent active:cursor-grabbing" data-grip aria-hidden="true" @pointerdown.prevent="down($event, c)" @pointermove="over" @pointerup="up" @pointercancel="up"><Icon name="GripVertical" :size="15"/></span>
          <div class="flex min-w-0 flex-1 items-center gap-2.5"><Checkbox :model-value="shown(c)" :disabled="!!c.identity" :aria-label="'Show ' + c.label" @update:model-value="flip(c)"/><span :class="['min-w-0 flex-1 break-words py-2.5', !c.identity && 'cursor-pointer', !shown(c) && 'text-muted-foreground']" @click="!c.identity && flip(c)">{{ c.label }}</span></div>
          <span v-if="c.identity" class="pr-2 text-xs text-muted-foreground">Always first</span>
          <template v-else><Button variant="ghost" size="icon-sm" :disabled="i<=1" :aria-label="'Move ' + c.label + ' up'" @click="move(c.key, i-2)"><Icon name="ChevronUp" :size="15"/></Button><Button variant="ghost" size="icon-sm" :disabled="i===rows.length-1" :aria-label="'Move ' + c.label + ' down'" @click="move(c.key, i)"><Icon name="ChevronDown" :size="15"/></Button></template></li></ul></div>
      <div class="grid gap-1.5"><p class="text-xs font-medium text-muted-foreground">Table rows</p><div class="grid grid-cols-2 gap-1 rounded-md bg-muted p-1" role="radiogroup" aria-label="Table rows"><button v-for="o in [[false, 'Comfortable', 'Rows2'], [true, 'Compact', 'Rows4']]" :key="o[1]" type="button" role="radio" :aria-checked="compact===o[0]" @click="compact=o[0]" :class="['flex h-8 items-center justify-center gap-1.5 rounded text-xs font-medium', compact===o[0] ? 'bg-background shadow' : 'text-muted-foreground']"><Icon :name="o[2]" :size="14"/>{{ o[1] }}</button></div></div>
      <div class="grid gap-1.5 rounded-lg border border-dashed p-3"><p class="text-xs font-medium text-muted-foreground">Only in this draft, to compare: where "more" opens</p><div class="grid grid-cols-2 gap-1 rounded-md bg-muted p-1" role="radiogroup" aria-label="Where more opens"><button v-for="o in [['accordion', 'Under the row'], ['dialog', 'In a dialog']]" :key="o[0]" type="button" role="radio" :aria-checked="LM_MORE===o[0]" @click="LM_MORE=o[0]" :class="['h-8 rounded text-xs font-medium', LM_MORE===o[0] ? 'bg-background shadow' : 'text-muted-foreground']">{{ o[1] }}</button></div></div>
    </div>` };
  const ListViewSwitch = {
    props: { list: Object },
    setup(p) { const { view, setView } = useListView(p.list); const card = inject('listCard', null); const columns = () => openDialog({ kind: 'info', title: 'Columns', closeLabel: 'Done', size: 'sm', component: ColumnsPanel, props: { list: p.list, columns: card && card.cols ? card.cols() : [] } }); const pick = (it) => it.id === '__cols' ? columns() : setView(it.id); const cur = computed(() => LIST_VIEWS.find(v => v.id === view.value)); const items = computed(() => LIST_VIEWS.map(v => ({ id: v.id, label: v.label, icon: v.icon, checked: v.id === view.value })).concat([{ separator: true }, { id: '__cols', label: 'Columns', icon: 'SlidersHorizontal' }])); return { columns, pick, view, setView, cur, items, LIST_VIEWS }; },
    template: `<div class="flex shrink-0 items-center gap-1" data-testid="list-view">
      <Button variant="ghost" size="sm" class="hidden px-2 sm:inline-flex" title="Columns: show, hide and order" aria-label="Columns" data-testid="columns-btn" @click="columns"><Icon name="SlidersHorizontal" :size="15"/><span class="hidden lg:inline">Columns</span></Button>
      <div class="hidden gap-0.5 rounded-md bg-muted p-0.5 sm:flex" role="radiogroup" aria-label="View">
        <button v-for="v in LIST_VIEWS" :key="v.id" type="button" role="radio" :aria-checked="view===v.id" :aria-label="v.label" :title="v.label + ': ' + v.hint" :data-view="v.id" @click="setView(v.id)" :class="['grid h-7 w-8 place-items-center rounded', view===v.id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground']"><Icon :name="v.icon" :size="15"/></button></div>
      <div class="sm:hidden"><DropdownMenu :items="items" label="View" align="end" @select="pick"><template #trigger><Button variant="ghost" size="sm" class="px-2" :aria-label="'View: ' + cur.label"><Icon :name="cur.icon" :size="15"/></Button></template></DropdownMenu></div>
    </div>`
  };
  const LT_PROPS = { list: Object, rows: Array, columns: Array, rowKey: { type: Function, default: (r) => r.id }, baseMeta: { type: Function, default: null }, metaLabel: { type: String, default: 'Details' }, actionsWidth: { type: Number, default: 40 }, empty: { type: String, default: '' }, clickable: { type: Boolean, default: true }, rowClass: { type: Function, default: () => '' }, compact: Boolean };
  const ltRight = (c) => c.hero || c.right;
  const ltHas = (c, r) => { const t = c.text(r); return t !== '' && t != null; };
  /* the line under the name in the old row is a column here, with its own label; it is the first to fold */
  const ltCols = (p) => computed(() => { const has = p.compact && p.baseMeta && (p.rows || []).some(r => p.baseMeta(r)); return has ? p.columns.flatMap(c => c.identity ? [c, { key: '__meta', label: p.metaLabel, priority: 50, muted: true, text: r => p.baseMeta(r) || '' }] : [c]) : p.columns; });
  function ltRows(p, emit) {   // what a press does: the same in every view
    const bOn = computed(() => !!(p.list && p.list.batch && p.list.batch.on));
    const onRow = (e, r) => { if (bOn.value) { if (e.target.closest('a,[data-stop]')) return; p.list.batch.tick(r); return; } if (!p.clickable || e.target.closest('button,a,input,select,textarea,label,[role=combobox],[data-stop]')) return; emit('open', r); };
    const sortBy = (c) => { const L = p.list; if (!L || !c.sort) return; if (L.S.sort === c.sort) L.S.dir = L.S.dir === 'asc' ? 'desc' : 'asc'; else { L.S.sort = c.sort; L.S.dir = 'asc'; } L.refresh(); };
    const open = reactive({}); const toggle = (k) => { open[k] = !open[k]; };
    const idc = computed(() => p.columns.find(c => c.identity) || p.columns[0]);
    let t = null, held = false;   // P99: a long press starts batch mode with that row ticked
    const pressStart = (e, r) => { if (!p.list || !p.list.batch || bOn.value || !p.list.batch.usable() || e.pointerType === 'mouse') return; held = false; t = setTimeout(() => { held = true; p.list.batch.start(r); }, 500); };
    const pressEnd = () => clearTimeout(t);
    return { bOn, sortBy, open, toggle, idc, pressStart, pressEnd, onRow: (e, r) => { if (held) { held = false; return; } onRow(e, r); } };
  }
  const LT_CELL = `<slot :name="'cell-' + c.key" :row="r"><Badge v-if="(c.status || c.fold === 'badge') && ltHas(c, r)" :variant="c.variant ? c.variant(r) : (c.status ? 'secondary' : 'outline')" :class="c.mono && 'font-mono font-medium'">{{ c.text(r) }}</Badge><template v-else>{{ c.text(r) }}</template></slot>`;
  /* a row's other columns, label and value: under the row (accordion) or in a dialog, the same list */
  const LT_MORE = (cols) => `<dl><div v-for="c in ${cols}" :key="c.key"><dt>{{ c.label }}</dt><dd :class="ltRight(c) && 'tnum'"><template v-if="ltHas(c, r) || slots['cell-' + c.key]">${LT_CELL}</template><template v-else>–</template></dd></div></dl>`;
  const MoreDialog = { props: { r: Object, cols: Array, slots: Object, meta: String }, setup: () => ({ ltRight, ltHas }), components: { SlotOf: { props: ['fn', 'row'], render() { return this.fn({ row: this.row }); } } },
    template: `<div class="lm-dialog"><p v-if="meta" class="mb-2 text-xs text-muted-foreground">{{ meta }}</p><dl><div v-for="c in cols" :key="c.key"><dt>{{ c.label }}</dt><dd :class="ltRight(c) && 'tnum'"><SlotOf v-if="slots['cell-' + c.key]" :fn="slots['cell-' + c.key]" :row="r"/><Badge v-else-if="(c.status || c.fold === 'badge') && ltHas(c, r)" :variant="c.variant ? c.variant(r) : 'outline'">{{ c.text(r) }}</Badge><template v-else>{{ ltHas(c, r) ? c.text(r) : '–' }}</template></dd></div></dl></div>` };
  const openMore = (p, slots, r, idc, cols, open) => openDialog({ kind: 'info', title: String(idc.text(r)), size: 'sm', component: MoreDialog, props: { r, cols, slots, meta: (p.baseMeta && p.baseMeta(r)) || '' }, actions: open ? [{ label: 'Open', primary: true, run: () => open(r) }] : [] });
  const LT_TICK = `<span :class="['grid h-4 w-4 shrink-0 place-items-center rounded border', list.batch.isTicked(r) ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-background']" aria-hidden="true" data-tick><Icon v-if="list.batch.isTicked(r)" name="Check" :size="11"/></span>`;
  const ListTable = {
    props: { ...LT_PROPS, fit: Boolean }, emits: ['open'],
    setup(p, { slots, emit }) {
      const root = ref(null), W = ref(0), nat = ref(null); let ro = null;
      const cols = ltCols(p), R = ltRows(p, emit);
      /* each column's own width is read from the page once per set of rows, with every column shown, before anything is painted */
      const sig = computed(() => p.fit + '|' + p.compact + '|' + R.bOn.value + '|' + cols.value.map(c => c.key + c.label).join() + '|' + (p.rows || []).map(r => p.rowKey(r) + cols.value.map(c => c.text(r)).join('~')).join());
      const read = () => { const el = root.value; if (!el || !el.clientWidth) return; const m = {}; el.querySelectorAll('thead th[data-k]').forEach(th => { m[th.dataset.k] = Math.ceil(th.getBoundingClientRect().width); }); W.value = el.clientWidth; nat.value = m; };
      const again = () => { nat.value = null; nextTick(read); };
      onMounted(() => { read(); ro = new ResizeObserver(() => { const w = root.value ? root.value.clientWidth : 0; if (w && !nat.value) read(); else if (w) W.value = w; }); ro.observe(root.value); if (document.fonts && document.fonts.ready) document.fonts.ready.then(again); });
      onBeforeUnmount(() => { if (ro) ro.disconnect(); });
      watch(sig, again);
      const P = computed(() => {
        const all = cols.value, n = nat.value; if (!p.fit || !n) return { live: all, folded: [], idMax: 0 };
        const live = new Set(all.map(c => c.key)), w = (c) => n[c.key] || 0, id = R.idc.value;
        const fixed = () => (p.compact && live.size < all.length ? 32 : 0) + (n.__act || 0) + (n.__tick || 0);
        const idW = Math.min(w(id), Math.max(160, W.value * .45));   // a very long name wraps before it takes the other columns' room
        const sum = () => fixed() + all.filter(c => live.has(c.key)).reduce((s, c) => s + (c === id ? idW : w(c)), 0);
        while (sum() > W.value) { const c = all.filter(c => live.has(c.key) && !c.identity && !c.hero).sort((a, b) => b.priority - a.priority)[0]; if (!c) break; live.delete(c.key); }
        return { live: all.filter(c => live.has(c.key)), folded: all.filter(c => !live.has(c.key)).sort((a, b) => a.priority - b.priority), idMax: Math.max(90, W.value - sum() + idW - 30) };
      });
      const allOpen = computed(() => (p.rows || []).length > 0 && p.rows.every(r => R.open[p.rowKey(r)]));
      const toggleAll = () => { const v = !allOpen.value; p.rows.forEach(r => { R.open[p.rowKey(r)] = v; }); };
      const more = (r) => { if (LM_MORE.value === 'dialog') openMore(p, slots, r, R.idc.value, cols.value.filter(c => !c.identity), p.clickable && (x => emit('open', x))); else R.toggle(p.rowKey(r)); };
      const isOpen = (r) => P.value.folded.length > 0 && LM_MORE.value === 'accordion' && !!R.open[p.rowKey(r)];
      const sub = (r) => (!p.compact && p.baseMeta && p.baseMeta(r)) || '';
      const span = computed(() => P.value.live.length + 1 + (R.bOn.value ? 1 : 0) + (slots.actions ? 1 : 0));
      return { root, nat, P, cols, more, isOpen, sub, LM_MORE, slots, ltRight, ltHas, allOpen, toggleAll, span, LT_LONG, ...R };
    },
    template: `<div ref="root" :class="['lt', fit ? 'lt-fit' : 'lt-full', fit && !nat && 'lt-read', compact ? 'lt-compact' : 'lt-roomy']" :data-view-is="fit ? 'fit' : 'full'">
      <table>
        <thead><tr>
          <th v-if="bOn" data-k="__tick" class="lt-tick"></th>
          <th v-if="compact && P.folded.length" class="lt-more"><button v-if="LM_MORE==='accordion'" type="button" class="lt-arrow" :aria-expanded="allOpen" :aria-label="allOpen ? 'Hide the other columns of every row' : 'Show the other columns of every row'" @click="toggleAll"><Icon name="ChevronRight" :size="14" :class="['transition-transform', allOpen && 'rotate-90']"/></button></th>
          <th v-for="c in P.live" :key="c.key" :data-k="c.key" scope="col" :class="[c.identity && 'lt-id', ltRight(c) && 'text-right']" :aria-sort="list && c.sort && list.S.sort===c.sort ? (list.S.dir==='asc' ? 'ascending' : 'descending') : null">
            <button v-if="c.sort && list" type="button" class="inline-flex items-center gap-1 hover:text-foreground" @click="sortBy(c)" :aria-label="'Sort by ' + c.label">{{ c.label }}<Icon v-if="list.S.sort===c.sort" :name="list.S.dir==='asc' ? 'ChevronUp' : 'ChevronDown'" :size="12"/></button><template v-else>{{ c.label }}</template></th>
          <th v-if="slots.actions" data-k="__act" class="lt-act"><span class="sr-only">Actions</span></th>
        </tr></thead>
        <tbody v-for="r in rows" :key="rowKey(r)" :class="rowClass(r)">
          <tr :class="[clickable && 'cursor-pointer', isOpen(r) && 'lt-open', bOn && list.batch.isTicked(r) && 'lt-ticked']" :tabindex="bOn || clickable ? 0 : null" @click="onRow($event, r)" @keydown.enter.self="onRow($event, r)" @keydown.space.self.prevent="bOn && onRow($event, r)" @pointerdown="pressStart($event, r)" @pointerup="pressEnd" @pointerleave="pressEnd" @pointercancel="pressEnd">
            <td v-if="bOn" class="lt-tick">${LT_TICK}</td>
            <td v-if="compact && P.folded.length" class="lt-more" data-stop><button type="button" class="lt-arrow" :aria-expanded="LM_MORE==='accordion' ? isOpen(r) : null" :aria-label="(isOpen(r) ? 'Hide' : 'Show') + ' the other columns of ' + idc.text(r)" @click="more(r)"><Icon :name="LM_MORE==='dialog' ? 'PanelTopOpen' : 'ChevronRight'" :size="14" :class="['transition-transform', isOpen(r) && 'rotate-90']"/></button></td>
            <td v-for="c in P.live" :key="c.key" :class="[c.identity && 'lt-id', ltRight(c) && 'tnum text-right', c.hero && 'font-semibold', c.muted && 'text-muted-foreground']">
              <div v-if="c.identity" class="flex items-center gap-2" :style="{ paddingLeft: c.indent ? c.indent(r) * (compact ? .7 : 1) + 'px' : null, maxWidth: P.idMax ? P.idMax + 'px' : LT_LONG + 'px' }"><span v-if="slots.icon" class="lt-icon shrink-0"><slot name="icon" :row="r"/></span><div class="min-w-0"><div :class="['lt-text font-medium', c.mono && 'font-mono']">${LT_CELL}</div><p v-if="!compact && (sub(r) || P.folded.length)" class="lt-meta">{{ sub(r) }}<button v-if="P.folded.length"  type="button" :class="['lt-pill', !sub(r) && '!ml-0']" :aria-expanded="LM_MORE==='accordion' ? isOpen(r) : null" @click.stop="more(r)">{{ isOpen(r) ? 'Show less' : '+' + P.folded.length + ' more' }}</button></p></div></div>
              <div v-else :class="['lt-text', ltRight(c) && 'ml-auto', c.mono && 'font-mono text-xs']" :style="{ maxWidth: (fit ? LT_LONG : LT_LONG * 2) + 'px' }">${LT_CELL}</div></td>
            <td v-if="slots.actions" class="lt-act" data-stop><div v-if="!bOn" class="flex items-center justify-end gap-0.5"><slot name="actions" :row="r"/></div></td>
          </tr>
          <tr v-if="isOpen(r)" class="lt-detail"><td :colspan="span + 1" :class="slots.icon && 'lt-under'">${LT_MORE('P.folded')}</td></tr>
        </tbody>
      </table>
      <p v-if="!rows.length" class="grid h-32 place-items-center px-4 text-center text-sm text-muted-foreground">{{ empty || 'Nothing matches.' }}</p>
    </div>`
  };
  const ListCards = {
    props: LT_PROPS, emits: ['open'],
    setup(p, { slots, emit }) {
      const cols = ltCols(p), R = ltRows(p, emit);
      const V = computed(() => { const all = cols.value, status = all.find(c => c.status), hero = all.find(c => c.hero), meta = p.baseMeta;
        return { status, hero, meta, badges: all.filter(c => c.fold === 'badge' && !c.status), rest: all.filter(c => !c.identity && !c.hero && !c.status && c.fold !== 'badge').sort((a, b) => a.priority - b.priority) }; });
      const lines = (r) => { const has = V.value.rest.filter(c => ltHas(c, r)); const isOpen = LM_MORE.value === 'accordion' && !!R.open[p.rowKey(r)]; const few = has.length <= LC_LINES + 1;   // one more line is shorter than a button that hides it
        return { shown: few || isOpen ? has : has.slice(0, LC_LINES), more: few ? 0 : has.length - LC_LINES, isOpen }; };
      const more = (r) => { if (LM_MORE.value === 'dialog') openMore(p, slots, r, R.idc.value, V.value.rest, p.clickable && (x => emit('open', x))); else R.toggle(p.rowKey(r)); };
      return { V, lines, slots, ltHas, more, LM_MORE, ...R };
    },
    template: `<div class="lc-wrap" data-view-is="cards">
      <p v-if="!rows.length" class="grid h-32 place-items-center px-4 text-center text-sm text-muted-foreground">{{ empty || 'Nothing matches.' }}</p>
      <div v-else-if="slots.card" class="lc-grid lc-own"><slot v-for="r in rows" :key="rowKey(r)" name="card" :row="r"/></div>
      <div v-else class="lc-grid">
        <article v-for="r in rows" :key="rowKey(r)" :class="['lc-card', clickable && 'cursor-pointer hover:bg-accent/50', bOn && list.batch.isTicked(r) && 'lc-ticked', rowClass(r)]" :tabindex="bOn || clickable ? 0 : null" :aria-label="idc.text(r)" @click="onRow($event, r)" @keydown.enter.self="onRow($event, r)" @keydown.space.self.prevent="bOn && onRow($event, r)" @pointerdown="pressStart($event, r)" @pointerup="pressEnd" @pointerleave="pressEnd" @pointercancel="pressEnd">
          <div class="flex items-start gap-3">
            <span v-if="bOn" class="mt-1">${LT_TICK}</span>
            <div v-if="slots.icon" class="shrink-0"><slot name="icon" :row="r"/></div>
            <div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-x-1.5 gap-y-1"><span :class="['min-w-0 break-words font-medium', idc.mono && 'font-mono text-[13px]']"><slot :name="'cell-' + idc.key" :row="r">{{ idc.text(r) }}</slot></span><template v-for="c in V.badges" :key="c.key"><template v-if="ltHas(c, r)">${LT_CELL}</template></template></div>
              <p v-if="V.meta && V.meta(r)" class="mt-0.5 text-xs text-muted-foreground [overflow-wrap:anywhere]">{{ V.meta(r) }}</p></div>
            <div v-if="slots.actions && !bOn" class="-mr-2 -mt-1 flex shrink-0 items-center justify-end gap-1" data-stop><slot name="actions" :row="r"/></div>
          </div>
          <div v-if="(V.status && ltHas(V.status, r)) || V.hero" class="mt-2 flex items-center justify-between gap-3"><span><template v-for="c in V.status ? [V.status] : []" :key="c.key">${LT_CELL}</template></span><span v-if="V.hero" class="tnum ml-auto text-right font-semibold" data-fig><slot :name="'cell-' + V.hero.key" :row="r">{{ V.hero.text(r) }}</slot></span></div>
          <template v-for="L in [lines(r)]" :key="'l'"><dl v-if="L.shown.length" class="lc-lines"><div v-for="c in L.shown" :key="c.key"><dt>{{ c.label }}</dt><dd :class="(c.right) && 'tnum'">${LT_CELL}</dd></div></dl>
          <button v-if="L.more" type="button" class="lc-more" :aria-expanded="L.isOpen" @click.stop="more(r)">{{ L.isOpen ? 'Show less' : 'Show ' + L.more + ' more' }}<Icon :name="L.isOpen ? 'ChevronUp' : 'ChevronDown'" :size="13"/></button></template>
        </article>
      </div>
    </div>`
  };
  const ListRows = {
    components: { ListTable, ListCards }, inheritAttrs: false,
    props: LT_PROPS, emits: ['open'],
    setup(p, { slots }) { const { view } = useListView(p.list), C = useListCols(p.list); const card = inject('listCard', null); if (card) { card.n++; card.cols = () => p.columns; onBeforeUnmount(() => { card.n--; }); }
      const pass = computed(() => ({ ...p, columns: C.mine(p.columns), compact: !!C.pref.value.compact })); return { view, slots, pass }; },
    template: `<component :is="view === 'cards' ? 'ListCards' : 'ListTable'" :key="view" v-bind="pass" :fit="view === 'cards' ? undefined : view === 'fit'" @open="r => $emit('open', r)"><template v-for="(_, n) in slots" #[n]="s"><slot :name="n" v-bind="s"/></template></component>`
  };

  /* ---------------------------------------------------------------- the example: a list with many columns */
  const INV_ROWS = (() => { const who = ['Baraka Hardware', 'Neema Mwakasege', 'Kariakoo Building Supplies and General Traders', 'Safari Lodge', 'Upendo Pharmacy', 'Mwanza Fresh Foods', 'Tumaini School', 'Zawadi Textiles'], by = ['Amina Juma', 'Omari Mwinyi', 'Rehema Mrema'], loc = ['Arusha Branch', 'Dodoma Branch', 'Kilima Retail'], how = ['Cash', 'Bank transfer', 'Mobile money'], st = ['Paid', 'Draft', 'Sent', 'Overdue', 'Part paid'];
    const amt = [450000, 12500, 7850000, 100000000, 96000, 1240000, 3300000, 58000];
    return Array.from({ length: 24 }, (_, i) => { const total = amt[i % 8] + i * 1500, s = st[(i * 3) % 5], paid = s === 'Paid' ? total : s === 'Part paid' ? Math.round(total / 2) : 0; return { id: 'i' + i, no: 'INV-2026-' + String(148 - i).padStart(4, '0'), who: who[i % 8], date: daysAgo(i), due: daysAgo(i - 14), s, total, vat: Math.round(total * .18), paid, left: total - paid, how: how[i % 3], by: by[i % 3], loc: loc[(i + 1) % 3], ref: 'PO-' + (7012 + i * 7), note: i % 4 === 1 ? 'Deliver before noon' : '' }; }); })();
  const InvoicesPage = {
    setup() {
      const f = (n) => n.toLocaleString('en-US'), d = (x) => new Date(x).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      const LS = useList({ noun: 'invoices', rows: () => INV_ROWS, search: (r, s) => (r.no + r.who + r.ref).toLowerCase().includes(s), sort: 'date', dir: 'desc', sorts: [{ value: 'date', label: 'Date', get: r => r.date }, { value: 'who', label: 'Customer', get: r => r.who }, { value: 'total', label: 'Total', get: r => r.total }],
        fields: () => [{ key: 's', label: 'Status', type: 'select', options: ['Paid', 'Draft', 'Sent', 'Overdue', 'Part paid'].map(v => ({ value: v, label: v })), get: r => r.s }] });
      const B = useBatch(LS, { noun: 'invoices', label: r => r.no, actions: [{ key: 'send', label: 'Send', icon: 'Send', apply: () => {} }] });
      const tone = { Paid: 'success', Draft: 'outline', Sent: 'secondary', Overdue: 'destructive', 'Part paid': 'warning' };
      const cols = [{ key: 'who', label: 'Customer', identity: true, priority: 1, sort: 'who', text: r => r.who }, { key: 'no', label: 'Number', priority: 3, fold: 'badge', mono: true, text: r => r.no }, { key: 'date', label: 'Date', priority: 4, sort: 'date', text: r => d(r.date) }, { key: 's', label: 'Status', status: true, priority: 2, text: r => r.s, variant: r => tone[r.s] }, { key: 'total', label: 'Total', hero: true, priority: 1, sort: 'total', text: r => f(r.total) },
        { key: 'left', label: 'Balance', right: true, priority: 5, text: r => f(r.left) }, { key: 'due', label: 'Due', priority: 6, text: r => d(r.due) }, { key: 'paid', label: 'Paid', right: true, priority: 7, text: r => f(r.paid) }, { key: 'vat', label: 'VAT', right: true, priority: 8, text: r => f(r.vat) }, { key: 'how', label: 'Method', priority: 9, text: r => r.how }, { key: 'loc', label: 'Location', priority: 10, text: r => r.loc }, { key: 'by', label: 'Created by', priority: 11, text: r => r.by }, { key: 'ref', label: 'Order', mono: true, priority: 12, text: r => r.ref }, { key: 'note', label: 'Note', priority: 13, text: r => r.note }];
      const menu = [{ id: 'print', label: 'Print', icon: 'Printer' }, { id: 'send', label: 'Send', icon: 'Send' }];
      return { LS, cols, menu, toast };
    },
    template: `<div class="mx-auto grid w-full grid-cols-[minmax(0,1fr)] gap-4">
      <SysHead title="Invoices" sub="An example with 14 columns. Try the three views in the toolbar."/>
      <ListCard :list="LS"><template #actions><Button size="sm"><Icon name="Plus" :size="15"/>New</Button></template>
        <ListRows :list="LS" :rows="LS.rows.value" :columns="cols" :base-meta="r => r.how + ' · ' + r.loc" meta-label="Paid by" empty="No invoices match." @open="r => toast('Opens ' + r.no, r.who, 'ArrowUpRight')">
          <template #actions="{ row: r }"><DropdownMenu :items="menu" @select="it => toast(it.label, r.no, it.icon)"><template #trigger><Button variant="ghost" size="icon-sm" :aria-label="'Actions for ' + r.no"><Icon name="EllipsisVertical" :size="16"/></Button></template></DropdownMenu></template>
        </ListRows></ListCard></div>`
  };
  G.p173 = (v) => { if (v === 'forms') return nav('forms'); if (v === 'accordion' || v === 'dialog') { LM_MORE.value = v; v = LV_PHONE.value ? 'cards' : 'fit'; } if (v === 'columns') { nav('invoices'); setTimeout(() => { const b = document.querySelector('[data-testid=columns-btn]'); if (b) b.click(); }, 500); return; } nav('invoices'); if (v) { LV[(LV_PHONE.value ? 'phone:' : '') + 'invoices:invoices'] = v; } };

