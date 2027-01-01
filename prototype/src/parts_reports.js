
  /* ================================================================ P96: REPORTS AND THE CHART BUILDER (kit 1.16.0)
     A report is a definition over a module's data. The viewer: filters, paged or all rows, columns the user shows, hides,
     orders and pins, a header and pinned columns that stay put while the table scrolls both ways, totals of the rows shown in
     a footer, an aggregate strip over EVERY filtered row (ignoring pages; the server computes it in the app), group by with
     subtotals, saved views (mine or shared), exports as background jobs (P95: Excel, CSV, PDF made by the server), and a chart
     builder on HIGHCHARTS ONLY (owner, 2026-11-07): type, X axis, measures with their aggregate, series, top N; chart images
     (PNG, SVG, PDF) and the chart's data are made in the browser by Highcharts' offline exporting.
     Highcharts needs a license for commercial use: each product records it in its decision log (P96). */
  const HC_VER = '11.4.8';
  let hcPromise = null;
  function loadHighcharts() {
    if (window.Highcharts && window.Highcharts.exportChartLocal !== undefined) return Promise.resolve(window.Highcharts);
    if (hcPromise) return hcPromise;
    const base = 'https://cdn.jsdelivr.net/npm/highcharts@' + HC_VER + '/';
    const files = ['highcharts.js', 'modules/exporting.js', 'modules/offline-exporting.js', 'modules/export-data.js', 'modules/accessibility.js'];
    hcPromise = files.reduce((p, f) => p.then(() => new Promise((ok, bad) => { const s = document.createElement('script'); s.src = base + f; s.onload = ok; s.onerror = () => bad(new Error('Could not load ' + f)); document.head.appendChild(s); })), Promise.resolve()).then(() => window.Highcharts);
    hcPromise = hcPromise.then(() => { window.Highcharts.setOptions(chartMotion()); return window.Highcharts; });   // motion: one shared option set for every chart
    hcPromise.catch(() => { hcPromise = null; });
    return hcPromise;
  }

  /* ---- demo data: one month of sales lines across the branches (deterministic) */
  const RP_BRANCH = ['Arusha Branch', 'Mwanza Branch', 'Kariakoo Branch', 'Dodoma Branch', 'Mbeya Branch'];
  const RP_PRODUCT = [['Solar lantern', 'Solar', 45000], ['Solar panel 100W', 'Solar', 210000], ['Phone charger', 'Accessories', 12000], ['Power bank', 'Accessories', 38000], ['Radio', 'Electronics', 52000], ['LED bulb', 'Lighting', 4500], ['Extension cable', 'Accessories', 15000], ['Inverter 500W', 'Solar', 340000]];
  const RP_PAY = ['Cash', 'M-Pesa', 'Card', 'Credit'];
  const RP_CASHIER = ['Rehema Mrema', 'Baraka Mushi', 'Hamisi Swai', 'Neema Kimaro'];
  const SALES_ROWS = (() => { let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const out = [];
    for (let i = 0; i < 240; i++) { const d = 1 + Math.floor(rnd() * 31); const pr = RP_PRODUCT[Math.floor(rnd() * RP_PRODUCT.length)]; const qty = 1 + Math.floor(rnd() * (pr[2] > 100000 ? 2 : 8));
      out.push({ id: 'S-' + String(4100 + i), date: '2026-10-' + String(d).padStart(2, '0'), branch: RP_BRANCH[Math.floor(rnd() * RP_BRANCH.length)], product: pr[0], category: pr[1], qty, price: pr[2], total: qty * pr[2], pay: RP_PAY[Math.floor(rnd() * RP_PAY.length)], cashier: RP_CASHIER[Math.floor(rnd() * RP_CASHIER.length)] }); }
    return out.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0); })();
  const RP_MONEY = (n) => { const v = Math.round(n * 100) / 100; return 'TZS ' + v.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 }); };   // to the cent (P177)
  /* EXTENSION POINT (P96): a product's reports. P109: a report names its quick-tab field (quick: 'key', or { key, values } to
     fix the tabs' order; none = no quick tabs) and its sorts ([{ value, label, get(row) }]; none = its date, money and number
     fields in field order). The report page names no field of its own. */
  const RP_SORTS = [{ value: 'date', label: 'Date', get: r => r.date }, { value: 'total', label: 'Total', get: r => r.total || 0 }, { value: 'qty', label: 'Qty', get: r => r.qty || 0 }];
  const REPORTS = reactive([
    { id: 'sales', name: 'Sales lines', module: 'Sales', desc: 'Every item sold, with its branch, product, payment and cashier.', rows: () => SALES_ROWS,
      quick: { key: 'pay', values: RP_PAY }, sorts: RP_SORTS,
      fields: [
        { key: 'id', label: 'Sale', type: 'text', w: 104 }, { key: 'date', label: 'Date', type: 'date', w: 112, group: true },
        { key: 'branch', label: 'Branch', type: 'text', w: 160, group: true }, { key: 'product', label: 'Product', type: 'text', w: 170, group: true },
        { key: 'category', label: 'Category', type: 'text', w: 128, group: true }, { key: 'qty', label: 'Qty', type: 'number', w: 80, agg: 'sum' },
        { key: 'price', label: 'Unit price', type: 'money', w: 136, agg: 'avg' }, { key: 'total', label: 'Total', type: 'money', w: 150, agg: 'sum' },
        { key: 'pay', label: 'Payment', type: 'text', w: 112, group: true }, { key: 'cashier', label: 'Cashier', type: 'text', w: 150, group: true },
      ],
      views: [
        { id: 'v1', name: 'All sales', owner: 'Amina Juma', shared: 'Everyone', def: true, cols: ['id', 'date', 'branch', 'product', 'qty', 'price', 'total', 'pay', 'cashier'], pinned: ['id'], groupBy: '', chart: { type: 'column', x: 'branch', bucket: 'month', ys: [{ key: 'total', agg: 'sum' }], series: '', top: 0, labels: false } },
        { id: 'v2', name: 'Solar by branch', owner: 'Neema Kimaro', shared: 'Branch supervisors', cols: ['date', 'branch', 'product', 'qty', 'total'], pinned: ['date'], groupBy: 'branch', chart: { type: 'bar', x: 'branch', bucket: 'month', ys: [{ key: 'total', agg: 'sum' }], series: 'category', top: 0, labels: true } },
        { id: 'v3', name: 'Daily takings', owner: 'Amina Juma', shared: 'Just me', cols: ['date', 'branch', 'total', 'pay'], pinned: ['date'], groupBy: 'date', chart: { type: 'line', x: 'date', bucket: 'day', ys: [{ key: 'total', agg: 'sum' }], series: '', top: 0, labels: false } },
      ] },
    { id: 'staff', name: 'Sales by cashier', module: 'Sales', desc: 'Who sold what, for commissions and coaching.', rows: () => SALES_ROWS,
      quick: { key: 'pay', values: RP_PAY }, sorts: RP_SORTS,
      fields: [{ key: 'cashier', label: 'Cashier', type: 'text', w: 160, group: true }, { key: 'branch', label: 'Branch', type: 'text', w: 160, group: true }, { key: 'date', label: 'Date', type: 'date', w: 112, group: true }, { key: 'qty', label: 'Qty', type: 'number', w: 80, agg: 'sum' }, { key: 'total', label: 'Total', type: 'money', w: 150, agg: 'sum' }],
      views: [{ id: 'v1', name: 'By cashier', owner: 'Amina Juma', shared: 'Everyone', def: true, cols: ['cashier', 'branch', 'date', 'qty', 'total'], pinned: ['cashier'], groupBy: 'cashier', chart: { type: 'pie', x: 'cashier', bucket: 'month', ys: [{ key: 'total', agg: 'sum' }], series: '', top: 0, labels: true } }] },
  ]);
  const AGG = { sum: ['Sum', a => a.reduce((s, v) => s + v, 0)], avg: ['Average', a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0], count: ['Count', a => a.length], min: ['Min', a => a.length ? Math.min(...a) : 0], max: ['Max', a => a.length ? Math.max(...a) : 0] };
  /* P109: what the report page needs from a report, read from the report itself */
  const rpSorts = (rep) => rep.sorts && rep.sorts.length ? rep.sorts : (() => { const s = rep.fields.filter(f => ['date', 'money', 'number'].includes(f.type)).map(f => ({ value: f.key, label: f.label, get: r => r[f.key] == null ? '' : r[f.key] })); return s.length ? s : [{ value: rep.fields[0].key, label: rep.fields[0].label, get: r => r[rep.fields[0].key] }]; })();
  const rpQuick = (rep) => !rep.quick ? null : typeof rep.quick === 'string' ? { key: rep.quick, values: null } : rep.quick;
  const rpFmt = (f, v) => v == null || v === '' ? '–' : f.type === 'money' ? RP_MONEY(v) : f.type === 'number' ? Math.round(v * 100) / 100 + '' : f.type === 'date' ? fmtDay(v) : v;
  const rpBucket = (iso, b) => { if (b === 'day') return iso; const d = new Date(iso); if (b === 'week') { const t = new Date(d); t.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return 'Week of ' + t.toISOString().slice(5, 10); } return iso.slice(0, 7); };
  function openReport(id) { G.reportId = id; nav('report'); }
  if (!G.reportId) G.reportId = 'sales';
  G.reports = REPORTS;   /* the P96 extension point, also for product code outside the shell module */

  /* ---------------------------------------------------------------- the list of reports */
  const ReportsPage = {
    setup() {
      const LS = useList({ noun: 'reports', rows: () => REPORTS, search: (r, s) => (r.name + ' ' + r.desc + ' ' + r.module).toLowerCase().includes(s), sorts: [{ value: 'name', label: 'Name', get: r => r.name }], fields: () => [{ key: 'module', label: 'Module', type: 'select', options: [...new Set(REPORTS.map(r => r.module))].map(m => ({ value: m, label: m })), get: r => r.module }] });
      registerUrlList(LS, { get: () => G.search || '', set: (v) => { G.search = v; } });
      const cols = [{ key: 'name', label: 'Report', identity: true, priority: 1, text: r => r.name }, { key: 'module', label: 'Module', priority: 4, fold: 'badge', text: r => r.module, variant: () => 'outline' }, { key: 'views', label: 'Saved views', priority: 2, text: r => r.views.length + (r.views.length === 1 ? ' view' : ' views') }, { key: 'rows', label: 'Rows', priority: 3, text: r => r.rows().length.toLocaleString() + ' rows' }];
      return { G, LS, cols, openReport };
    },
    template: `<div class="mx-auto grid w-full grid-cols-[minmax(0,1fr)] gap-4">
      <div><h2 class="text-xl font-semibold tracking-tight sm:text-2xl">Reports</h2><p class="text-sm text-muted-foreground">Shape the numbers yourself: columns, totals, grouping and charts. Save a view for yourself or your team.</p></div>
      <ListCard :list="LS"><ListRows :list="LS" :rows="LS.rows.value" :columns="cols" :row-key="r => r.id" :base-meta="r => r.desc" meta-label="Description" empty="No reports match." @open="r => openReport(r.id)">
        <template #icon><span class="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><Icon name="ChartColumn" :size="16"/></span></template></ListRows></ListCard>
    </div>`
  };

  /* ---------------------------------------------------------------- the report viewer */
  const ReportPage = {
    setup() {
      const rep = computed(() => REPORTS.find(r => r.id === G.reportId) || REPORTS[0]);
      const F = (k) => rep.value.fields.find(f => f.key === k);
      const R = reactive({ viewId: '', cols: [], pinned: [], groupBy: '', aggs: {}, footer: true, strip: false, all: false, page: 1, size: 25, q: '', range: 'all', collapsed: {}, groupFolded: false, saveName: '', saveShare: 'me', showChart: true,
        panel: false, part: 'chart', wide: innerWidth >= 1024, rename: '', renameTo: '',   /* P185: everything that shapes the report is in one panel */
        chart: { type: 'column', x: '', bucket: 'month', ys: [], series: '', top: 0, labels: false }, chartErr: '', chartReady: false });
      const view = computed(() => rep.value.views.find(v => v.id === R.viewId));
      const viewOpts = computed(() => rep.value.views.map(v => ({ value: v.id, label: v.name + (v.shared === 'Just me' ? ' (mine)' : ' · ' + v.shared) })));
      /* filters (the list contract's in the app) */
      /* the list page design: the list contract's filters (simple and advanced), sort, the report's quick tabs, search, chips (P24, P39, P40, P87) */
      const LS = useList({ noun: 'rows', rows: () => rep.value.rows(), query: () => R.q, search: (r, q) => Object.values(r).join(' ').toLowerCase().includes(q), dir: 'desc',
        sorts: rpSorts(rep.value),   /* P109: the report's own sorts */
        fields: () => rep.value.fields.filter(f => f.key !== 'id').map(f => f.type === 'date' ? { key: f.key, label: f.label, type: 'date', get: r => r[f.key] } : ['number', 'money'].includes(f.type) ? { key: f.key, label: f.label, type: 'number', get: r => r[f.key] } : { key: f.key, label: f.label, type: 'select', options: [...new Set(rep.value.rows().map(r => r[f.key]))].sort().map(v => ({ value: v, label: v })), get: r => r[f.key] }) });
      registerUrlList(LS, { get: () => R.q, set: (v) => { R.q = v; } });
      /* P185: what a saved view keeps (P96): filters, sort, columns, pins, grouping, totals and the chart. The search is not kept. */
      const copy = (x) => JSON.parse(JSON.stringify(x));
      const ownAggs = () => Object.fromEntries(rep.value.fields.filter(f => f.agg).map(f => [f.key, f.agg]));
      const sent = (v) => copy({ filters: v.filters || {}, sort: v.sort || LS.S._defSort.sort, dir: v.dir || LS.S._defSort.dir, cols: v.cols, pinned: v.pinned, groupBy: v.groupBy || '', folded: !!v.folded, aggs: v.aggs || ownAggs(), footer: v.footer !== false, strip: !!v.strip, all: !!v.all, showChart: v.showChart !== false, chart: v.chart });
      const now = () => copy({ filters: LS.S.filters, sort: LS.S.sort, dir: LS.S.dir, cols: R.cols, pinned: R.pinned, groupBy: R.groupBy, folded: !!R.groupBy && R.groupFolded, aggs: R.aggs, footer: R.footer, strip: R.strip, all: R.all, showChart: R.showChart, chart: R.chart });
      const same = (x) => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, y]) => y !== '').sort(([a], [b]) => a < b ? -1 : 1)) : v);
      function applyView(v) { const o = sent(v); R.viewId = v.id; LS.S.filters = o.filters; LS.S.sort = o.sort; LS.S.dir = o.dir; R.cols = o.cols; R.pinned = o.pinned; R.groupBy = o.groupBy; R.groupFolded = o.folded; R.aggs = o.aggs; R.footer = o.footer; R.strip = o.strip; R.all = o.all; R.showChart = o.showChart; R.chart = o.chart; R.page = 1; R.rename = ''; foldGroups(); }
      const foldGroups = () => { R.collapsed = {}; if (R.groupBy && R.groupFolded) [...new Set(LS.rows.value.map(x => x[R.groupBy]))].forEach(k => { R.collapsed[k] = true; }); };
      watch(() => rep.value.id, () => applyView(rep.value.views.find(v => v.def) || rep.value.views[0]), { immediate: true });
      watch(() => [R.groupBy, R.groupFolded], foldGroups);
      const changed = computed(() => !!view.value && same(sent(view.value)) !== same(now()));
      /* P109: the quick tabs are "All" plus the values of the report's quick field, with counts; no quick field, no tabs */
      const QK = computed(() => rpQuick(rep.value));
      const quick = computed({ get: () => { const f = QK.value && LS.S.filters[QK.value.key]; return !f ? 'all' : (f.op === 'in' && f.value.length === 1) ? f.value[0] : ''; }, set: v => { if (QK.value) LS.setFilter(QK.value.key, v === 'all' ? null : { op: 'in', value: [v] }); } });
      const quickTabs = computed(() => { const q = QK.value; if (!q) return null; const rows = rep.value.rows(); const vals = q.values || [...new Set(rows.map(r => r[q.key]))].filter(v => v != null && v !== '').sort();
        return [{ value: 'all', label: 'All', count: rows.length }, ...vals.map(v => ({ value: v, label: String(v), count: rows.filter(r => r[q.key] === v).length }))]; });
      const filtered = computed(() => LS.rows.value);   /* the list page design (owner, 2026-11-07): the list contract filters the report */
      const shown = computed(() => R.cols.map(F).filter(Boolean));
      const ordered = computed(() => [...shown.value.filter(f => R.pinned.includes(f.key)), ...shown.value.filter(f => !R.pinned.includes(f.key))]);
      const left = computed(() => { let x = 0; const o = {}; ordered.value.forEach(f => { if (R.pinned.includes(f.key)) { o[f.key] = x; x += f.w; } }); return o; });
      const tableW = computed(() => ordered.value.reduce((s, f) => s + f.w, 0));
      const aggOf = (rows, f) => { const a = R.aggs[f.key]; if (!a || !['number', 'money'].includes(f.type)) return null; return AGG[a][1](rows.map(r => r[f.key])); };
      /* groups or pages */
      const groups = computed(() => { if (!R.groupBy) return null; const m = new Map(); filtered.value.forEach(r => { const k = r[R.groupBy]; if (!m.has(k)) m.set(k, []); m.get(k).push(r); }); return [...m.entries()].map(([k, rows]) => ({ k, rows })).sort((a, b) => R.groupBy === 'date' ? (a.k < b.k ? 1 : -1) : b.rows.length - a.rows.length); });
      const pages = computed(() => R.all ? 1 : Math.max(1, Math.ceil((groups.value ? groups.value.length : filtered.value.length) / R.size)));
      const pageRows = computed(() => { const s = (R.page - 1) * R.size; return R.all ? filtered.value : filtered.value.slice(s, s + R.size); });
      const pageGroups = computed(() => { if (!groups.value) return null; const s = (R.page - 1) * R.size; return R.all ? groups.value : groups.value.slice(s, s + R.size); });
      const visibleRows = computed(() => pageGroups.value ? pageGroups.value.flatMap(g => g.rows) : pageRows.value);
      watch(() => [filtered.value.length, R.q, R.groupBy, R.all], () => { R.page = 1; });
      const numFields = computed(() => rep.value.fields.filter(f => ['number', 'money'].includes(f.type)));
      const groupFields = computed(() => rep.value.fields.filter(f => f.group));
      /* the column chooser */
      const toggleCol = (k) => { const i = R.cols.indexOf(k); if (i >= 0) { if (R.cols.length > 1) R.cols.splice(i, 1); R.pinned = R.pinned.filter(x => x !== k); } else R.cols.push(k); };
      const moveCol = (k, d) => { const i = R.cols.indexOf(k), j = i + d; if (i < 0 || j < 0 || j >= R.cols.length) return; R.cols.splice(j, 0, R.cols.splice(i, 1)[0]); };
      const togglePin = (k) => { if (R.pinned.includes(k)) R.pinned = R.pinned.filter(x => x !== k); else if (R.cols.includes(k)) R.pinned.push(k); };
      const chooserList = computed(() => [...R.cols.map(F), ...rep.value.fields.filter(f => !R.cols.includes(f.key))].filter(Boolean));
      /* views */
      const saveView = () => { if (!R.saveName.trim()) return; const v = { id: ulid('v'), name: R.saveName.trim(), owner: ME.name, shared: R.saveShare === 'me' ? 'Just me' : 'Everyone', ...now() };
        rep.value.views.push(v); R.viewId = v.id; toast('View saved', v.name + ' · ' + v.shared, 'Bookmark'); R.saveName = ''; };
      const mine = (v) => v.owner === ME.name;
      const keepView = () => { Object.assign(view.value, now()); toast('View saved', view.value.name, 'Bookmark'); };
      const viewMenu = (v) => [{ id: 'first', label: 'Open the report with it', icon: 'Star', disabled: !!v.def }, ...(mine(v) ? [{ id: 'rename', label: 'Rename', icon: 'Pencil' }, { id: 'share', label: v.shared === 'Just me' ? 'Share with everyone' : 'Keep it for me only', icon: 'Users' }, ...(rep.value.views.length > 1 ? [{ separator: true }, { id: 'drop', label: 'Delete', icon: 'Trash2', destructive: true }] : [])] : [])];
      const onView = (v, it) => { const a = rep.value.views;
        if (it.id === 'first') { a.forEach(x => { x.def = x === v; }); toast('The report opens with this view', v.name, 'Star'); }
        if (it.id === 'rename') { R.rename = v.id; R.renameTo = v.name; }
        if (it.id === 'share') { v.shared = v.shared === 'Just me' ? 'Everyone' : 'Just me'; toast(v.shared === 'Just me' ? 'Only you see it now' : 'Everyone who can open this report sees it', v.name, 'Users'); }
        if (it.id === 'drop') { a.splice(a.indexOf(v), 1); if (v.def) a[0].def = true; if (R.viewId === v.id) applyView(a[0]); toast('View deleted', v.name, 'Trash2'); } };
      const endRename = (v) => { if (R.renameTo.trim()) v.name = R.renameTo.trim(); R.rename = ''; };
      /* P185: the panel. Beside the report from 1024px, and it stays while the page scrolls; below that it comes from the bottom,
         the page behind it stays lit and usable, and what it changes moves into the room above it */
      const PARTS = [['chart', 'Chart', 'ChartColumn'], ['table', 'Table', 'Table2'], ['views', 'Saved views', 'Bookmark']];
      const openPanel = (part) => { if (!part && R.panel) { R.panel = false; return; } if (part) R.part = part; R.panel = true; };
      const closePanel = () => { R.panel = false; nextTick(() => { const b = document.querySelector('[data-testid=report-panel-open]'); if (b) b.focus({ preventScroll: true }); }); };
      watch(() => G.reportPart, (v) => { if (v) { openPanel(v); G.reportPart = ''; } }, { immediate: true });   // the Screens menu opens the page on one part
      const onSize = () => { R.wide = innerWidth >= 1024; }; addEventListener('resize', onSize);
      const onEsc = (e) => { if (e.key === 'Escape' && R.panel && !e.defaultPrevented && !document.querySelector('[role=listbox],[role=menu],[role=dialog]')) closePanel(); }; addEventListener('keydown', onEsc);
      onBeforeUnmount(() => { removeEventListener('resize', onSize); removeEventListener('keydown', onEsc); });
      watch(() => [R.panel, R.part, R.showChart], ([open, part]) => { nextTick(() => { if (chart) chart.reflow(); if (!open || R.wide || part === 'views') return;
        const el = document.querySelector(part === 'chart' ? '[data-testid=report-chart]' : '[data-testid=report-scroll]'); if (el && el.offsetParent) el.scrollIntoView({ block: 'start' }); }); });
      /* P185: what the chart shows, in words: "Total by branch", "Average of unit price by week, split by category" */
      const chartSays = computed(() => { const c = R.chart, x = F(c.x); if (!x || !c.ys.length) return 'Chart'; const low = (t) => t.charAt(0).toLowerCase() + t.slice(1);
        const y = c.ys.map(m => m.agg === 'sum' ? low(F(m.key).label) : low(AGG[m.agg][0]) + ' of ' + low(F(m.key).label)).join(' and '); const say = y.charAt(0).toUpperCase() + y.slice(1);
        return c.type === 'kpi' ? say : say + ' by ' + (x.type === 'date' ? c.bucket : low(x.label)) + (c.top && x.type !== 'date' ? ', top ' + c.top : '') + (c.series ? ', split by ' + low(F(c.series).label) : ''); });
      /* exports of the table: the server makes them over every filtered row, as a background job (P95) */
      const exportItems = [{ id: 'xlsx', label: 'Excel (.xlsx)', icon: 'Sheet' }, { id: 'csv', label: 'CSV', icon: 'FileText' }, { id: 'pdf', label: 'PDF', icon: 'FileDown' }];
      const exportTable = (it) => startJobRun({ kind: 'report', title: rep.value.name + (view.value ? ': ' + view.value.name : ''), format: { xlsx: 'Excel', csv: 'CSV', pdf: 'PDF' }[it.id], rows: filtered.value.length,
        columns: ordered.value.slice(0, 4).map(f => f.label), preview: filtered.value.slice(0, 4).map(r => ordered.value.slice(0, 4).map(f => String(rpFmt(f, r[f.key])))),
        params: [['Report', rep.value.name], ['View', view.value ? view.value.name : 'Unsaved'], ['Filters', (LS.chips().map(c => c.text).join(' · ') || 'None') + (R.q ? ' · search "' + R.q + '"' : '')], ['Columns', ordered.value.map(f => f.label).join(', ')], ['Grouping', R.groupBy ? F(R.groupBy).label : 'None'], ['Totals', Object.entries(R.aggs).filter(([, a]) => a).map(([k, a]) => AGG[a][0] + ' of ' + F(k).label).join(', ') || 'None']] });
      /* the chart builder (Highcharts) */
      const chartEl = ref(null); let chart = null;
      const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
      function chartData() {
        const c = R.chart, xf = F(c.x); if (!xf) return { cats: [], series: [] };
        const key = (r) => xf.type === 'date' ? rpBucket(r[c.x], c.bucket) : r[c.x];
        const cats = [...new Set(filtered.value.map(key))]; if (xf.type === 'date') cats.sort();
        const series = [];
        if (c.series) { const sv = [...new Set(filtered.value.map(r => r[c.series]))]; const y = c.ys[0]; sv.forEach(s => series.push({ name: s, data: cats.map(k => AGG[y.agg][1](filtered.value.filter(r => key(r) === k && r[c.series] === s).map(r => r[y.key]))) })); }
        else c.ys.forEach(y => series.push({ name: AGG[y.agg][0] + ' of ' + F(y.key).label, data: cats.map(k => AGG[y.agg][1](filtered.value.filter(r => key(r) === k).map(r => r[y.key]))) }));
        let order = cats.map((_, i) => i);
        if (xf.type !== 'date') { const tot = cats.map((_, i) => series.reduce((s, x) => s + x.data[i], 0)); order.sort((a, b) => tot[b] - tot[a]); if (c.top) order = order.slice(0, c.top); }
        return { cats: order.map(i => cats[i]), series: series.map(s => ({ ...s, data: order.map(i => Math.round(s.data[i] * 100) / 100) })) };
      }
      async function draw() {
        if (!chartEl.value) return;
        let H; try { H = await loadHighcharts(); } catch (e) { R.chartErr = 'The chart library could not load. Check the connection and try again.'; return; }
        R.chartErr = ''; R.chartReady = true;
        const fg = getComputedStyle(document.body).color, muted = css('--muted-foreground') ? 'hsl(' + css('--muted-foreground') + ')' : fg, grid = css('--border') ? 'hsl(' + css('--border') + ')' : '#e5e7eb';
        const colors = ['--c1', '--c2', '--c3', '--c4', '--c5'].map(css).filter(Boolean);
        const { cats, series } = chartData(); const c = R.chart; const money = c.ys.some(y => F(y.key).type === 'money');
        const kpi = c.type === 'kpi';
        const opts = { chart: { type: c.type === 'kpi' ? 'column' : c.type, backgroundColor: 'transparent', style: { fontFamily: 'inherit' }, height: innerWidth < 640 ? 210 : 320 },
          colors, title: { text: null },   /* P185: the line above the chart says it */
          credits: { enabled: false }, legend: { enabled: series.length > 1 || c.type === 'pie', itemStyle: { color: fg, fontWeight: '500' } },
          xAxis: { categories: cats, labels: { style: { color: muted } }, lineColor: grid, tickColor: grid },
          yAxis: { title: { text: null }, gridLineColor: grid, labels: { style: { color: muted }, formatter() { return money ? (this.value >= 1e9 ? (this.value / 1e9) + 'B' : this.value >= 1e6 ? (this.value / 1e6) + 'M' : this.value >= 1e3 ? (this.value / 1e3) + 'k' : this.value) : this.value; } } },
          tooltip: { valuePrefix: money ? 'TZS ' : '', valueDecimals: 0 },
          plotOptions: { series: { dataLabels: { enabled: !!c.labels, style: { color: fg, textOutline: 'none', fontWeight: '500' } }, stacking: c.series && ['column', 'bar', 'area'].includes(c.type) ? 'normal' : undefined }, pie: { dataLabels: { enabled: true, style: { color: fg, textOutline: 'none' } } } },
          series: c.type === 'pie' ? [{ name: series[0] ? series[0].name : '', data: cats.map((k, i) => ({ name: String(k), y: series[0] ? series[0].data[i] : 0 })) }] : c.type === 'scatter' ? series.map(s => ({ ...s, data: s.data.map((v, i) => [i, v]) })) : series,
          exporting: { enabled: false, fallbackToExportServer: false, filename: rep.value.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') }, accessibility: { enabled: true } };
        if (kpi) { R.kpi = series[0] ? series[0].data.reduce((s, v) => s + v, 0) : 0; if (chart) { chart.destroy(); chart = null; } return; }
        /* motion: the same kind of chart with new numbers moves to them (update); a new kind draws in; a theme change redraws still */
        const themeOnly = chart && lastDraw.theme !== G.theme && lastDraw.type === opts.chart.type;
        if (chart && !themeOnly && lastDraw.type === opts.chart.type && lastDraw.stack === String(opts.plotOptions.series.stacking)) chart.update(opts, true, true);
        else { if (chart) chart.destroy(); if (themeOnly) opts.plotOptions.series.animation = false; chart = H.chart(chartEl.value, opts); }
        lastDraw = { type: opts.chart.type, theme: G.theme, stack: String(opts.plotOptions.series.stacking) };
      }
      let lastDraw = {};
      const chartSeen = useDrawIn(chartEl);   // motion: a chart below the fold draws when it is scrolled into view, once
      watch(() => [JSON.stringify(R.chart), filtered.value.length, G.theme], () => { if (chartSeen.value) nextTick(draw); });
      watch(chartSeen, (v) => { if (v) nextTick(draw); });
      watch(chartEl, (el) => { if (el && chartSeen.value) nextTick(draw); });   // the chart area appears later (a tab, a layout switch)
      onBeforeUnmount(() => { if (chart) { chart.destroy(); chart = null; } });
      /* P185: one Export menu: the table's files, then the chart's */
      const allExports = computed(() => [...exportItems, ...(R.showChart && R.chart.type !== 'kpi' ? [{ separator: true }, { id: 'chart-png', label: 'Chart as a picture (PNG)', icon: 'Image' }, { id: 'chart-svg', label: 'Chart as a drawing (SVG)', icon: 'PenTool' }, { id: 'chart-pdf', label: 'Chart as a PDF', icon: 'FileDown' }, { id: 'chart-csv', label: 'The chart\'s data (CSV)', icon: 'FileText' }] : [])]);
      const exportAny = (it) => it.id.startsWith('chart-') ? exportChart({ id: it.id.slice(6) }) : exportTable(it);
      const exportChart = (it) => { if (!chart) return; if (it.id === 'csv') chart.downloadCSV(); else chart.exportChartLocal({ type: { png: 'image/png', svg: 'image/svg+xml', pdf: 'application/pdf' }[it.id] }); toast('Chart downloaded', { png: 'PNG', svg: 'SVG', pdf: 'PDF', csv: 'CSV' }[it.id] + ', made in your browser.', 'Download'); };
      const addY = () => { const f = numFields.value.find(n => !R.chart.ys.some(y => y.key === n.key)) || numFields.value[0]; R.chart.ys.push({ key: f.key, agg: 'sum' }); R.chart.series = ''; };
      const types = [['column', 'Column', 'ChartColumn'], ['bar', 'Bar', 'ChartBar'], ['line', 'Line', 'ChartLine'], ['area', 'Area', 'ChartArea'], ['pie', 'Pie', 'ChartPie'], ['scatter', 'Scatter', 'ChartScatter'], ['kpi', 'Number', 'Hash']];
      return { G, R, rep, view, viewOpts, F, filtered, shown, ordered, left, tableW, aggOf, groups, pages, pageRows, pageGroups, visibleRows, numFields, groupFields, toggleCol, moveCol, togglePin, chooserList, saveView, applyView, changed, mine, keepView, viewMenu, onView, endRename,
        PARTS, openPanel, closePanel, chartSays, allExports, exportAny, LS, quick, quickTabs, chartEl, addY, types, rpFmt, AGG, nav, RP_MONEY };
    },
    template: `<div class="mx-auto grid w-full grid-cols-[minmax(0,1fr)] gap-4">
      <nav class="flex flex-wrap items-center gap-1 text-xs text-muted-foreground" aria-label="Breadcrumb"><BackButton/><button type="button" class="hover:text-foreground" @click="nav('reports')">Reports</button><Icon name="ChevronRight" :size="12"/><span class="text-foreground">{{ rep.name }}</span></nav>
      <div class="flex flex-wrap items-start gap-3"><div class="min-w-0 flex-1"><h2 class="text-xl font-semibold tracking-tight sm:text-2xl">{{ rep.name }}</h2><p class="text-sm text-muted-foreground">{{ rep.desc }}</p></div>
        <div class="flex w-full items-center gap-2 sm:w-auto"><Select class="min-w-0 flex-1 sm:w-64 sm:flex-none" aria-label="Saved view" :model-value="R.viewId" @update:model-value="id => applyView(rep.views.find(v => v.id === id))" :options="viewOpts"/>
          <Button v-if="changed" variant="outline" data-testid="view-changed" @click="openPanel('views')"><Icon name="Bookmark" :size="15"/>Save</Button>
          <Button :variant="R.panel ? 'secondary' : 'outline'" class="max-lg:px-2.5" :aria-expanded="R.panel" aria-controls="report-panel" aria-label="Chart and table" data-testid="report-panel-open" @click="openPanel()"><Icon name="Settings" :size="16"/><span class="hidden lg:inline">Chart and table</span></Button></div></div>
      <div :class="['grid grid-cols-[minmax(0,1fr)] items-start gap-4', R.panel && 'lg:grid-cols-[minmax(0,1fr)_340px]']"><div class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4" :style="R.panel && !R.wide ? { paddingBottom: '56dvh' } : null">
      <Card v-show="R.showChart" class="min-w-0 scroll-mt-16" data-testid="report-chart"><div class="grid grid-cols-[minmax(0,1fr)] gap-1 px-3 pb-3 pt-2 sm:px-4">
          <button type="button" class="-ml-2 inline-flex min-h-9 max-w-full items-center gap-1.5 justify-self-start rounded-md px-2 text-left text-sm font-semibold hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" data-testid="chart-says" :aria-label="chartSays + '. Change the chart'" @click="openPanel('chart')"><span class="min-w-0">{{ chartSays }}</span><Icon name="ChevronDown" :size="14" class="shrink-0 text-muted-foreground"/></button>
          <p v-if="R.chartErr" class="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{{ R.chartErr }}</p>
          <div v-if="R.chart.type==='kpi'" class="grid place-items-center rounded-lg border bg-muted/30 py-10 text-center"><p class="text-xs text-muted-foreground">{{ AGG[R.chart.ys[0].agg][0] }} of {{ F(R.chart.ys[0].key).label.toLowerCase() }}</p><p class="mt-1 text-3xl font-semibold tnum">{{ rpFmt(F(R.chart.ys[0].key), R.kpi || 0) }}</p></div>
          <div v-show="R.chart.type!=='kpi'" ref="chartEl" class="min-h-[210px] sm:min-h-[320px]" data-testid="chart" aria-label="Chart"></div>
          </div></Card>
      <ListCard :list="LS" :tabs="quickTabs" :quick="quick" :search="R.q" placeholder="Search the report" @update:quick="v => quick = v" @update:search="v => R.q = v">
        <template #actions><DropdownMenu :items="allExports" @select="exportAny"><template #trigger><Button size="sm"><Icon name="FileDown" :size="15"/><span class="hidden sm:inline">Export</span></Button></template></DropdownMenu></template>
        <template #summary><div class="grid gap-3 px-3 py-2.5 sm:px-4">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm"><span class="tnum text-muted-foreground">{{ filtered.length.toLocaleString() }} of {{ rep.rows().length.toLocaleString() }} rows</span>
            <span v-if="R.groupBy" class="inline-flex max-w-full items-center gap-1 rounded-full border bg-background py-0.5 pl-1 pr-1 text-xs" data-testid="group-chip"><button type="button" class="inline-flex min-w-0 items-center gap-1 rounded-full px-1.5 hover:underline" @click="openPanel('table')"><Icon name="Layers" :size="12" class="shrink-0"/><span class="min-w-0 break-words">Grouped by {{ F(R.groupBy).label.toLowerCase() }}</span></button><button type="button" class="grid h-5 w-5 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Remove the grouping" @click="R.groupBy = ''"><Icon name="X" :size="12"/></button></span></div>
          <div v-if="R.strip" class="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Totals of every filtered row" data-testid="agg-strip">
            <div class="rounded-lg border bg-background p-2.5"><p class="text-xs text-muted-foreground">Rows matching</p><p class="text-lg font-semibold tnum">{{ filtered.length.toLocaleString() }}</p></div>
            <div v-for="f in numFields.filter(n => R.aggs[n.key])" :key="f.key" class="rounded-lg border bg-background p-2.5"><p class="text-xs text-muted-foreground">{{ AGG[R.aggs[f.key]][0] }} of {{ f.label.toLowerCase() }}</p><p class="truncate text-lg font-semibold tnum">{{ rpFmt(f, aggOf(filtered, f)) }}</p></div></div></div></template>
        <div class="max-h-[560px] scroll-mt-16 overflow-auto" data-testid="report-scroll" tabindex="0" aria-label="Report table">
          <table class="border-separate border-spacing-0 text-sm" :style="{ width: tableW + 'px', minWidth: '100%' }">
            <thead><tr><th v-for="f in ordered" :key="f.key" scope="col" :style="{ width: f.w + 'px', minWidth: f.w + 'px', left: R.pinned.includes(f.key) ? left[f.key] + 'px' : null }"
              :class="['sticky top-0 border-b bg-muted px-3 py-2 text-left text-xs font-medium text-muted-foreground', R.pinned.includes(f.key) ? 'z-30' : 'z-20', ['number','money'].includes(f.type) && 'text-right']"><span class="inline-flex items-center gap-1"><Icon v-if="R.pinned.includes(f.key)" name="Pin" :size="11"/>{{ f.label }}</span></th></tr></thead>
            <tbody>
              <template v-if="pageGroups"><template v-for="g in pageGroups" :key="g.k">
                <tr class="cursor-pointer" @click="R.collapsed[g.k] = !R.collapsed[g.k]"><td v-for="(f, i) in ordered" :key="f.key" :style="{ left: R.pinned.includes(f.key) ? left[f.key] + 'px' : null }" :class="['border-b bg-accent px-3 py-2 font-medium', R.pinned.includes(f.key) && 'sticky z-10', ['number','money'].includes(f.type) && 'text-right tnum']">
                  <template v-if="i === 0"><span class="inline-flex items-center gap-1.5 whitespace-nowrap"><Icon :name="R.collapsed[g.k] ? 'ChevronRight' : 'ChevronDown'" :size="14"/>{{ rpFmt(F(R.groupBy), g.k) }} <span class="text-xs font-normal text-muted-foreground">· {{ g.rows.length }}</span></span></template>
                  <template v-else-if="aggOf(g.rows, f) !== null">{{ rpFmt(f, aggOf(g.rows, f)) }}</template></td></tr>
                <template v-if="!R.collapsed[g.k]"><tr v-for="r in g.rows" :key="r.id" class="hover:[&>td]:bg-accent/50"><td v-for="f in ordered" :key="f.key" :style="{ left: R.pinned.includes(f.key) ? left[f.key] + 'px' : null }" :class="['border-b bg-card px-3 py-1.5', R.pinned.includes(f.key) && 'sticky z-10', ['number','money'].includes(f.type) && 'text-right tnum']">{{ rpFmt(f, r[f.key]) }}</td></tr></template>
              </template></template>
              <tr v-else v-for="r in pageRows" :key="r.id" class="hover:[&>td]:bg-accent/50"><td v-for="f in ordered" :key="f.key" :style="{ left: R.pinned.includes(f.key) ? left[f.key] + 'px' : null }" :class="['border-b bg-card px-3 py-1.5', R.pinned.includes(f.key) && 'sticky z-10', ['number','money'].includes(f.type) && 'text-right tnum', f.key==='id' && 'font-mono text-xs']">{{ rpFmt(f, r[f.key]) }}</td></tr>
              <tr v-if="!filtered.length"><td :colspan="ordered.length" class="px-3 py-10 text-center text-muted-foreground">No rows match these filters.</td></tr>
            </tbody>
            <tfoot v-if="R.footer && filtered.length"><tr><td v-for="(f, i) in ordered" :key="f.key" :style="{ left: R.pinned.includes(f.key) ? left[f.key] + 'px' : null }" :class="['sticky bottom-0 border-t-2 bg-muted px-3 py-2 font-semibold', R.pinned.includes(f.key) ? 'z-30' : 'z-20', ['number','money'].includes(f.type) && 'text-right tnum']">
              <template v-if="i === 0"><span class="text-xs font-medium text-muted-foreground">{{ R.all ? 'All rows' : 'This page' }}</span></template><template v-else-if="aggOf(visibleRows, f) !== null">{{ rpFmt(f, aggOf(visibleRows, f)) }}</template></td></tr></tfoot>
          </table></div>
          <div v-if="!R.all && pages > 1" class="flex items-center justify-between gap-2 border-t px-3 py-2 text-sm"><span class="text-muted-foreground tnum">Page {{ R.page }} of {{ pages }} · {{ filtered.length.toLocaleString() }} rows</span>
            <span class="flex gap-1"><Button variant="outline" size="sm" :disabled="R.page <= 1" @click="R.page--" aria-label="Previous page"><Icon name="ChevronLeft" :size="15"/></Button><Button variant="outline" size="sm" :disabled="R.page >= pages" @click="R.page++" aria-label="Next page"><Icon name="ChevronRight" :size="15"/></Button></span></div></ListCard>
      </div>
      <Teleport to="body" :disabled="R.wide"><aside v-if="R.panel" id="report-panel" role="region" aria-label="Chart and table" data-testid="report-panel"
        :class="R.wide ? 'sticky top-[4.5rem] flex max-h-[calc(100dvh-5.5rem)] min-w-0 flex-col overflow-hidden rounded-xl border bg-card shadow-sm' : 'fixed inset-x-0 bottom-0 z-40 flex h-[56dvh] flex-col overflow-hidden rounded-t-2xl border-t bg-card text-card-foreground shadow-[0_-8px_24px_rgba(0,0,0,.18)]'" style="padding-bottom:env(safe-area-inset-bottom,0px)">
        <div class="flex items-center gap-1 border-b p-2"><div class="flex min-w-0 gap-1 overflow-x-auto" role="tablist" aria-label="What to change"><button v-for="t in PARTS" :key="t[0]" type="button" role="tab" :aria-selected="R.part === t[0]" :data-part="t[0]" @click="R.part = t[0]" :class="['inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring', R.part === t[0] ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent']"><Icon :name="t[2]" :size="15"/>{{ t[1] }}</button></div>
          <Button variant="ghost" size="icon-sm" class="ml-auto shrink-0" aria-label="Close" @click="closePanel"><Icon name="X" :size="16"/></Button></div>
        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 text-sm" role="tabpanel">
          <div v-if="R.part === 'chart'" class="grid content-start gap-3" data-testid="chart-builder">
            <label class="flex items-center justify-between gap-3"><span>Show the chart</span><Switch v-model="R.showChart" aria-label="Show the chart"/></label>
            <template v-if="R.showChart">
          <div class="flex flex-wrap gap-1" role="radiogroup" aria-label="Chart type"><button v-for="t in types" :key="t[0]" type="button" role="radio" :aria-checked="R.chart.type===t[0]" @click="R.chart.type = t[0]" :class="['inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium', R.chart.type===t[0] ? 'border-primary bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent']"><Icon :name="t[2]" :size="13"/>{{ t[1] }}</button></div>
          <div class="grid grid-cols-2 gap-2 text-sm"><label class="grid gap-1"><span class="text-xs text-muted-foreground">{{ R.chart.type==='pie' ? 'Slices' : 'X axis' }}</span><Select size="sm" v-model="R.chart.x" :options="groupFields.map(f => ({ value: f.key, label: f.label }))"/></label>
            <label v-if="F(R.chart.x) && F(R.chart.x).type==='date'" class="grid gap-1"><span class="text-xs text-muted-foreground">By</span><Select size="sm" v-model="R.chart.bucket" :options="[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]"/></label>
            <label v-else class="grid gap-1"><span class="text-xs text-muted-foreground">Show</span><Select size="sm" :model-value="String(R.chart.top)" @update:model-value="v => R.chart.top = +v" :options="[{ value: '0', label: 'All' }, { value: '5', label: 'Top 5' }, { value: '10', label: 'Top 10' }]"/></label></div>
          <div class="grid gap-1.5"><span class="text-xs text-muted-foreground">{{ R.chart.type==='pie' || R.chart.type==='kpi' ? 'Measure' : 'Y axis: measures' }}</span>
            <div v-for="(y, i) in R.chart.ys" :key="i" class="flex items-center gap-2"><Select class="flex-1" size="sm" v-model="y.agg" :options="Object.entries(AGG).map(([k, v]) => ({ value: k, label: v[0] }))"/><span class="text-xs text-muted-foreground">of</span><Select class="flex-1" size="sm" v-model="y.key" :options="numFields.map(f => ({ value: f.key, label: f.label }))"/><Button v-if="R.chart.ys.length > 1" variant="ghost" size="icon-sm" aria-label="Remove measure" @click="R.chart.ys.splice(i, 1)"><Icon name="X" :size="14"/></Button></div>
            <Button v-if="!['pie','kpi'].includes(R.chart.type) && !R.chart.series && R.chart.ys.length < numFields.length" variant="ghost" size="sm" class="justify-self-start" @click="addY"><Icon name="Plus" :size="14"/>Add a measure</Button></div>
          <div v-if="!['pie','kpi','scatter'].includes(R.chart.type)" class="grid grid-cols-2 gap-2 text-sm"><label class="grid gap-1"><span class="text-xs text-muted-foreground">Split by (series)</span><Select size="sm" :model-value="R.chart.series" @update:model-value="v => { R.chart.series = v; if (v) R.chart.ys.splice(1) }" :options="[{ value: '', label: 'Nothing' }, ...groupFields.filter(f => f.key !== R.chart.x && f.type !== 'date').map(f => ({ value: f.key, label: f.label }))]"/></label>
            <label class="flex items-end gap-2 pb-1.5"><Switch v-model="R.chart.labels" aria-label="Show values"/><span class="text-sm">Values</span></label></div>
            </template>
            <p class="text-xs text-muted-foreground">Charts use Highcharts; pictures and the chart's data are made in your browser.</p></div>
          <div v-else-if="R.part === 'table'" class="grid content-start gap-3" data-testid="table-settings">
            <label class="grid gap-1.5"><span class="font-medium">Group by</span><Select size="sm" v-model="R.groupBy" aria-label="Group by" :options="[{ value: '', label: 'No grouping' }, ...groupFields.map(f => ({ value: f.key, label: f.label + ' · ' + new Set(filtered.map(x => x[f.key])).size + ' groups' }))]"/></label>
            <label v-if="R.groupBy" class="flex items-center justify-between gap-3"><span>Only the subtotals</span><Switch v-model="R.groupFolded" aria-label="Only the subtotals"/></label>
            <label class="flex items-center justify-between gap-3"><span>Totals of this page, under the table</span><Switch v-model="R.footer" aria-label="Totals of this page, under the table"/></label>
            <label class="flex items-center justify-between gap-3"><span>Totals of every matching row, above it</span><Switch v-model="R.strip" aria-label="Totals of every matching row, above it"/></label>
            <label class="flex items-center justify-between gap-3"><span>All rows on one page</span><Switch v-model="R.all" aria-label="All rows on one page"/></label>
            <div class="grid gap-1.5 pt-1"><div><p class="font-medium">Columns</p><p class="text-xs text-muted-foreground">Tick what to show, in this order. A pinned column stays while you scroll sideways. A number column can show a total.</p></div>
              <ul class="grid min-w-0 gap-1" data-testid="columns-list"><li v-for="f in chooserList" :key="f.key" class="flex min-w-0 flex-wrap items-center gap-x-1.5 rounded-md border px-2.5 py-1">
          <Checkbox :model-value="R.cols.includes(f.key)" @update:model-value="toggleCol(f.key)" :aria-label="'Show ' + f.label"/><span class="min-w-[7rem] flex-1">{{ f.label }}</span>
          <Button variant="ghost" size="icon-sm" :aria-label="(R.pinned.includes(f.key) ? 'Unpin ' : 'Pin ') + f.label" :disabled="!R.cols.includes(f.key)" @click="togglePin(f.key)"><Icon :name="R.pinned.includes(f.key) ? 'PinOff' : 'Pin'" :size="14" :class="R.pinned.includes(f.key) && 'text-primary'"/></Button>
          <Button variant="ghost" size="icon-sm" :aria-label="'Move ' + f.label + ' up'" :disabled="!R.cols.includes(f.key)" @click="moveCol(f.key, -1)"><Icon name="ArrowUp" :size="14"/></Button>
          <Button variant="ghost" size="icon-sm" :aria-label="'Move ' + f.label + ' down'" :disabled="!R.cols.includes(f.key)" @click="moveCol(f.key, 1)"><Icon name="ArrowDown" :size="14"/></Button>
          <Select v-if="R.cols.includes(f.key) && ['number','money'].includes(f.type)" :aria-label="'Total of ' + f.label.toLowerCase()" class="mb-1 ml-6 w-36" size="sm" :model-value="R.aggs[f.key] || ''" @update:model-value="v => R.aggs[f.key] = v" :options="[{ value: '', label: 'No total' }, ...Object.entries(AGG).map(([k, v]) => ({ value: k, label: v[0] }))]"/></li></ul></div></div>
          <div v-else class="grid content-start gap-4" data-testid="views-settings">
            <div v-if="changed && view" class="grid gap-2 rounded-lg border bg-muted/40 p-3"><p>You changed <b class="font-medium">{{ view.name }}</b>.<template v-if="!mine(view)"> It belongs to {{ view.owner }}: save yours under a name of its own.</template></p><div class="flex flex-wrap gap-2"><Button v-if="mine(view)" size="sm" data-testid="view-keep" @click="keepView">Save the changes</Button><Button size="sm" variant="ghost" data-testid="view-undo" @click="applyView(view)">Undo</Button></div></div>
            <ul class="grid gap-1.5" data-testid="views-list"><li v-for="v in rep.views" :key="v.id" :class="['flex min-w-0 items-center gap-1 rounded-lg border pr-1', R.viewId === v.id && 'border-primary bg-primary/5']">
              <form v-if="R.rename === v.id" class="flex min-w-0 flex-1 gap-1 p-1.5" @submit.prevent="endRename(v)"><Input v-model="R.renameTo" aria-label="New name" class="h-8"/><Button size="sm" type="submit">Save</Button></form>
              <template v-else><button type="button" class="min-w-0 flex-1 px-3 py-2 text-left" :aria-pressed="R.viewId === v.id" @click="applyView(v)"><span class="flex items-center gap-1.5 font-medium"><span class="min-w-0 break-words">{{ v.name }}</span><Icon v-if="v.def" name="Star" :size="12" class="shrink-0 text-primary" aria-label="The report opens with it"/></span><span class="block text-xs text-muted-foreground">{{ v.shared }}<template v-if="!mine(v)"> · {{ v.owner }}</template></span></button>
                <DropdownMenu :items="viewMenu(v)" @select="it => onView(v, it)"><template #trigger><Button variant="ghost" size="icon-sm" :aria-label="'More for ' + v.name"><Icon name="Ellipsis" :size="15"/></Button></template></DropdownMenu></template></li></ul>
            <form class="grid gap-2 border-t pt-4" @submit.prevent="saveView"><div><p class="font-medium">Save what you see as a new view</p><p class="text-xs text-muted-foreground">Its filters, sort, columns, grouping, totals and chart.</p></div><Input v-model="R.saveName" aria-label="Name of the view" placeholder="Solar this month"/>
              <label class="flex items-center justify-between gap-3"><span>Share with everyone</span><Switch :model-value="R.saveShare === 'all'" @update:model-value="v => R.saveShare = v ? 'all' : 'me'" aria-label="Share with everyone"/></label>
              <Button type="submit" size="sm" class="justify-self-start" :disabled="!R.saveName.trim()" data-testid="view-save"><Icon name="Bookmark" :size="15"/>Save view</Button></form></div>
        </div></aside></Teleport></div>
    </div>`
  };
