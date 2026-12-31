  /* ================================================================ P152: IMPORT — a module declares its fields, a wizard maps the file
     An import spec is the list's copy of the module's `import` block (module.json):
       { module, noun, perm, fields, match, fixed?, rowCheck?, find(key, value), apply(rows, ifExists), example? }
       fields  [{ key, label, label_sw, required?, plural?, check?(cell) -> error,
                  by?: ['name', 'code'] (a reference: what a cell may name it by), choices?: true (a workflow's or a field's values),
                  options?() -> [{ value, label, keys: [what a cell may say] }] }]
       match   the fields that find a record that exists (Users: email, phone)
       fixed   { key: { value, label } }: from a scoped list (a location's Users tab) every row gets it and its column is not offered
     ListShare puts Import in the list's More menu when given one (importSpec) and the user holds spec.perm.
     openImport(spec) opens ImportWizard in an AppDialog: Upload · Map · Values · Check, then startJobRun({ kind: 'import' }).
     The last mapping is kept per user and module (localStorage here; on the user's account in the app). */
  const IMPORT_ROWS_LIMIT = 10000;   // the import_rows_limit setting
  const IMPORT_MB = 10;
  const impNorm = (s) => String(s == null ? '' : s).toLowerCase().replace(/\*/g, '').replace(/\s+/g, '');
  const impSame = (s) => String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ' ');

  /* CSV (UTF-8, comma or semicolon): rows of cells, blank lines dropped. Excel is read by the API (its first sheet). */
  function parseCsv(text) {
    text = String(text).replace(/^﻿/, '');
    const first = text.split(/\r?\n/, 1)[0] || '';
    const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
      if (c === '"') q = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(c => String(c).trim() !== ''));
  }

  /* what a reference or choice cell means: one record, none, or several (never guessed) */
  function resolveCell(f, cell) {
    const s = impSame(cell); if (!s) return { ok: true, value: '' };
    const opts = f.options();
    const exact = opts.filter(o => o.keys.some(k => impSame(k) === s));
    if (exact.length === 1) return { ok: true, value: exact[0].value, label: exact[0].label };
    const near = exact.length ? exact : opts.filter(o => o.keys.some(k => impSame(k).startsWith(s + ' ')));
    return { ok: false, many: near.length > 1, candidates: near };
  }
  const listOf = (opts) => opts.slice(0, 6).map(o => o.label).join(', ') + (opts.length > 6 ? ', …' : '');

  /* the dry run: every row checked against the mapping and the values settled in step 3; nothing is written */
  function importCheck(spec, W) {
    const fields = spec.fields.filter(f => !(spec.fixed || {})[f.key]);
    const col = {}; W.map.forEach((k, i) => { if (k) col[k] = i; });
    return W.rows.map((cells, i) => {
      const rec = {}, errs = [];
      Object.entries(spec.fixed || {}).forEach(([k, v]) => { rec[k] = v.value; });
      fields.forEach(f => {
        if (col[f.key] === undefined) return;
        const raw = String(cells[col[f.key]] == null ? '' : cells[col[f.key]]).trim();
        if (!raw) { if (f.required) errs.push(f.label + ' is empty: it is required.'); return; }
        if (f.options) {
          const r = resolveCell(f, raw);
          if (r.ok) { rec[f.key] = r.value; return; }
          const pick = W.values[f.key + '|' + impSame(raw)];
          if (pick) { rec[f.key] = pick; return; }
          errs.push(r.many ? 'The ' + f.label.toLowerCase() + ' "' + raw + '" matches ' + r.candidates.length + ' ' + (f.plural || f.label).toLowerCase() + ': ' + listOf(r.candidates) + '.'
            : 'The ' + f.label.toLowerCase() + ' "' + raw + '" does not exist. ' + (f.plural || f.label) + ': ' + listOf(f.options()) + '.');
          return;
        }
        const e = f.check ? f.check(raw) : ''; if (e) { errs.push(e); return; }
        rec[f.key] = raw;
      });
      if (!errs.length && spec.rowCheck) { const e = spec.rowCheck(rec); if (e) errs.push(e); }
      let exists = null, by = '';
      (spec.match || []).some(k => { if (col[k] === undefined || !rec[k]) return false; exists = spec.find(k, rec[k]); by = k; return !!exists; });
      return { no: i + 2, cells, rec, why: errs.join(' '), status: errs.length ? 'wrong' : exists ? 'exists' : 'new', exists, by };
    });
  }

  /* the platform's own Users list declares its import block like this (the API's Users module.json) */
  function usersImport(fixedLoc) {
    const mainRoles = () => ROLES.filter(r => r.system && !r.locked && roleOffered(r.id)).map(r => ({ value: r.id, label: r.name, keys: [r.name, r.id] }));
    const locs = () => locsOf().map(l => ({ value: l.id, label: l.name, keys: [l.name, l.code] }));
    const fields = [
      { key: 'name', label: 'Name', label_sw: 'Jina', required: true, example: 'Zawadi Mollel' },
      { key: 'email', label: 'Email', label_sw: 'Barua pepe', example: 'zawadi.mollel@kilimaretail.example', check: v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? '' : 'The email "' + v + '" is not a valid email address.' },
      { key: 'phone', label: 'Phone', label_sw: 'Simu', example: '+255 700 023 551', check: v => v.replace(/\D/g, '').length >= 10 ? '' : 'The phone "' + v + '" is too short.' },
      { key: 'role', label: 'Main role', label_sw: 'Jukumu kuu', plural: 'Main roles', required: true, choices: true, options: mainRoles, example: 'Editor' },
      { key: 'location_id', label: 'Location', label_sw: 'Eneo', plural: 'Locations', by: ['name', 'code'], options: locs, example: 'Arusha Branch' },
    ];
    return { module: 'Users', noun: 'users', perm: 'Users.import', fields, match: ['email', 'phone'],
      fixed: fixedLoc ? { location_id: { value: fixedLoc.id, label: fixedLoc.name } } : null,
      rowCheck: r => r.email || r.phone ? '' : 'An email or a phone is needed to sign in.',
      find: (k, v) => USERS.find(m => k === 'phone' ? (m.phone || '').replace(/\D/g, '') === v.replace(/\D/g, '') : impSame(m[k]) === impSame(v)),
      /* each row goes through the module's own invite (create) and edit: here, the same changes the Invite dialog makes */
      apply(rows, ifExists) {
        const assign = (email, loc) => { if (!loc || !email || assignsOf().some(a => a.email === email && a.loc === loc)) return; assignsOf().push({ id: ulid('ul'), email, loc, roles: [], primary: !assignsOf().some(a => a.email === email), granted: [], denied: [], since: 'Today' }); };
        rows.forEach(r => {
          if (r.status === 'new' && !this.find('email', r.rec.email || '-') && !(r.rec.phone && this.find('phone', r.rec.phone))) {
            USERS.push({ name: r.rec.name, email: r.rec.email || '', phone: r.rec.phone || '', username: '', role: r.rec.role, twofa: false, active: 'Invited', invited: true });
            assign(r.rec.email, r.rec.location_id);
          } else if (r.status === 'exists' && ifExists === 'update' && r.exists) {
            ['name', 'phone', 'role'].forEach(k => { if (r.rec[k] && !(k === 'role' && r.exists.role === 'owner')) r.exists[k] = r.rec[k]; });   // never a blank cell over a value
            assign(r.exists.email, r.rec.location_id);
          }
        });
      },
      example: { name: 'new-staff.csv', csv: [
        'Name,Email,Phone,Role,Branch,Notes',
        'Zawadi Mollel,zawadi.mollel@kilimaretail.example,+255 700 023 551,Editor,Arusha Branch,Starts Monday',
        'Rehema Mrema,rehema.mrema@kilimaretail.example,+255 700 012 844,Editor,Mwanza Branch,',
        'Juma Kweka,juma.kweka@kilimaretail.example,+255 700 024 688,Cashier,Kariakoo Branch,',
        'Tumaini Laizer,tumaini.laizer@kilimaretail.example,+255 700 025 825,Cashier,Arusa,Night shift',
        'Elia Massawe,elia.massawe@kilimaretail.example,+255 700 026 962,viewer,Arusa,',
        'Subira Ngowi,subira.ngowi@kilimaretail.example,+255 700 027 199,Editor,Arusha,',
        'Anna Mollel,anna@,+255 700 028 336,Viewer,Moshi Branch,',
        ',daudi.temba@kilimaretail.example,+255 700 029 473,Viewer,MSH-01,Name missing',
        'Hamisi Swai,hamisi.swai@kilimaretail.example,+255 700 030 610,Admin,Arusha Branch,Promoted',
        'Lightness Kimaro,lightness.kimaro@kilimaretail.example,+255 71,Editor,DAR-02,',
      ].join('\n') } };
  }

  function openImport(spec = usersImport()) {
    return openDialog({ kind: 'form', size: 'lg', title: 'Import ' + spec.noun, sub: spec.module, closeLabel: 'Cancel', prefKey: 'import:' + spec.module, component: ImportWizard, props: { spec } });
  }
  G.openImport = openImport;
  /* Design system only: a module whose create waits for approval (P164), with its own small file */
  G.openImportThatWaits = () => {
    const types = () => Object.entries(LTYPES).filter(([k]) => k !== 'org').map(([value, t]) => ({ value, label: t.label || t.name || value, keys: [t.label || t.name || value, value] }));
    G.switchApprovalOn('Locations.create');
    return openImport({ module: 'Locations', noun: 'locations', perm: null, asks: { create: 'Locations.create', edit: 'Locations.edit' }, match: ['code'], fixed: null,
      fields: [{ key: 'name', label: 'Name', required: true, example: 'Babati Branch' }, { key: 'code', label: 'Code', required: true, example: 'BBT-01' }, { key: 'type', label: 'Type', plural: 'Types', required: true, choices: true, options: types, example: 'Branch' }],
      find: (k, v) => locsOf().find(l => l.code === v),
      apply(rows) { rows.forEach(r => { if (!this.find('code', r.rec.code)) locsOf().push(L(ulid('loc'), r.rec.name, r.rec.code, r.rec.type, 'ho', { ward: '', address: '', phone: '', email: '' })); }); },
      example: { name: 'new-stores.csv', csv: ['Name,Code,Type', ...['Babati', 'Singida', 'Kondoa', 'Mbulu', 'Karatu', 'Same', 'Mwanga'].map((n, i) => n + ' Store,NEW-0' + (i + 1) + ',branch')].join('\n') } });
  };

  /* the template: the fields' labels as headers (required ones marked), one example row. In the app it is Excel with a
     second sheet listing each reference's and choice's values; the prototype gives the first sheet as CSV. */
  function downloadTemplate(spec) {
    const fs = spec.fields.filter(f => !(spec.fixed || {})[f.key]);
    downloadCsv(spec.noun + '-import-template.csv', [fs.map(f => f.label + (f.required ? ' *' : '')), fs.map(f => f.example || '')]);
  }

  const IMPORT_STEPS = ['Upload', 'Map', 'Values', 'Check'];
  const ImportWizard = {
    props: { spec: Object, dialog: Object },
    setup(p) {
      const spec = p.spec;
      const W = reactive({ step: 0, file: null, name: '', size: 0, error: '', headers: [], rows: [], map: [], restored: false, values: {}, ifExists: 'skip', ifWrong: 'nothing', tried: false });
      const fields = computed(() => spec.fields.filter(f => !(spec.fixed || {})[f.key]));
      const fixed = computed(() => Object.entries(spec.fixed || {}).map(([k, v]) => ({ label: (spec.fields.find(f => f.key === k) || {}).label || k, value: v.label })));
      const memKey = 'kit.importMap:' + ME.email + ':' + spec.module;   // on the user's account in the app
      const remembered = () => { try { return JSON.parse(localStorage.getItem(memKey) || '{}'); } catch (e) { return {}; } };

      /* Upload: read the file, refuse what is over the limits, with the count */
      function load(name, size, text) {
        W.error = ''; W.headers = []; W.rows = []; W.map = []; W.values = {}; W.name = name; W.size = size;
        if (size > IMPORT_MB * 1048576) { W.error = 'This file is ' + fmtSize(size) + '. The limit is ' + IMPORT_MB + ' MB.'; return; }
        const all = parseCsv(text);
        if (!all.length) { W.error = 'This file is empty.'; return; }
        if (all.length - 1 > IMPORT_ROWS_LIMIT) { W.error = 'This file has ' + (all.length - 1).toLocaleString() + ' rows. The limit is ' + IMPORT_ROWS_LIMIT.toLocaleString() + ': split it and import each part.'; return; }
        if (all.length < 2) { W.error = 'This file has headers but no rows.'; return; }
        W.headers = all[0].map(h => String(h).trim()); W.rows = all.slice(1);
        autoMap();
      }
      watch(() => W.file, (f) => {
        if (!f) { W.name = ''; W.error = ''; W.headers = []; W.rows = []; return; }
        if (/\.xlsx?$/i.test(f.name)) { W.name = f.name; W.headers = []; W.rows = []; W.error = 'The prototype reads CSV only. The app reads Excel\'s first sheet; here, save the sheet as CSV (UTF-8).'; return; }
        const rd = new FileReader(); rd.onload = () => load(f.name, f.size, rd.result); rd.readAsText(f);
      });
      const useExample = () => { W.file = null; nextTick(() => load(spec.example.name, spec.example.csv.length, spec.example.csv)); };

      /* Map: a header matches a field by its label in either language or its key, case and spaces ignored;
         a file with the headers of last time maps as last time */
      function autoMap() {
        const mem = remembered(); let kept = 0; const used = new Set();
        W.map = W.headers.map(h => {
          const n = impNorm(h);
          if (mem[n] !== undefined && (mem[n] === '' || fields.value.some(f => f.key === mem[n])) && !used.has(mem[n])) { kept++; if (mem[n]) used.add(mem[n]); return mem[n]; }
          const f = fields.value.find(f => !used.has(f.key) && [f.label, f.label_sw, f.key].some(x => x && impNorm(x) === n));
          if (f) { used.add(f.key); return f.key; }
          return '';
        });
        W.restored = kept === W.headers.length;   // every column mapped as last time
      }
      const mapOpts = computed(() => [{ value: '', label: 'Don\'t import' }, ...fields.value.map(f => ({ value: f.key, label: f.label + (f.required ? ' (required)' : '') }))]);
      function setMap(i, k) { if (k) W.map.forEach((x, j) => { if (x === k && j !== i) W.map[j] = ''; }); W.map[i] = k; W.restored = false; }
      const missing = computed(() => fields.value.filter(f => f.required && !W.map.includes(f.key)));
      const samples = (i) => [...new Set(W.rows.map(r => String(r[i] == null ? '' : r[i]).trim()).filter(Boolean))].slice(0, 3).join(' · ');

      /* Values: each distinct cell of a reference or choice that does not resolve, once, with its row count */
      const pending = computed(() => {
        const out = [];
        W.map.forEach((k, i) => {
          const f = fields.value.find(x => x.key === k); if (!f || !f.options) return;
          const seen = {};
          W.rows.forEach(r => { const raw = String(r[i] == null ? '' : r[i]).trim(); if (!raw) return; const s = impSame(raw); if (seen[s]) { seen[s].count++; return; }
            const res = resolveCell(f, raw); if (res.ok) return; seen[s] = { id: f.key + '|' + s, field: f, raw, count: 1, many: res.many, candidates: res.candidates }; out.push(seen[s]); });
        });
        return out;
      });
      const valueOpts = (v) => [{ value: '', label: 'Leave it (those rows are wrong)' },
        ...(v.candidates.length ? [{ group: v.many ? 'It matches these' : 'Close to', value: '__g1' }, ...v.candidates.map(o => ({ value: o.value, label: o.label }))] : []),
        { group: 'All ' + (v.field.plural || v.field.label).toLowerCase(), value: '__g2' }, ...v.field.options().filter(o => !v.candidates.includes(o)).map(o => ({ value: o.value, label: o.label }))];
      const pendingBy = computed(() => { const g = []; pending.value.forEach(v => { let x = g.find(y => y.field === v.field); if (!x) g.push(x = { field: v.field, items: [] }); x.items.push(v); }); return g; });

      /* Check: the dry run */
      const checked = computed(() => W.step === 3 ? importCheck(spec, W) : []);
      const count = (s) => checked.value.filter(r => r.status === s).length;
      const matchMapped = computed(() => (spec.match || []).filter(k => W.map.includes(k)).map(k => spec.fields.find(f => f.key === k).label));
      const writes = computed(() => W.ifWrong === 'nothing' && count('wrong') ? 0 : count('new') + (W.ifExists === 'update' && matchMapped.value.length ? count('exists') : 0));

      function next() {
        W.tried = true;
        if (W.step === 0 && (!W.rows.length || W.error)) { if (!W.error) W.error = 'Pick a file first.'; return false; }
        if (W.step === 1) { if (missing.value.length) return false;
          const mem = {}; W.headers.forEach((h, i) => { mem[impNorm(h)] = W.map[i]; }); try { localStorage.setItem(memKey, JSON.stringify(mem)); } catch (e) {} }
        W.tried = false; W.step++;
      }
      function back() { W.tried = false; if (W.step > 0) W.step--; }
      function start() {
        const rows = importCheck(spec, W);
        const ifExists = matchMapped.value.length ? W.ifExists : 'skip';
        const nothing = W.ifWrong === 'nothing';
        const stop = nothing && rows.some(r => r.status === 'wrong');
        const out = rows.map(r => ({ no: r.no, cells: r.cells,
          status: r.status === 'wrong' ? 'wrong' : stop ? 'held' : r.status === 'new' ? 'imported' : ifExists === 'update' ? 'updated' : 'skipped',
          why: r.status === 'wrong' ? r.why : r.status === 'exists' && ifExists === 'skip' ? 'Already exists (same ' + (spec.fields.find(f => f.key === r.by) || {}).label.toLowerCase() + '): skipped, as asked.' : '' }));
        const c = (s) => out.filter(r => r.status === s).length;
        const imp = { headers: W.headers, nothing, held: c('held'), counts: { imported: c('imported'), updated: c('updated'), skipped: c('skipped'), wrong: c('wrong') }, rows: out.filter(r => r.status === 'skipped' || r.status === 'wrong') };
        /* P164: while creating or changing these waits, the file is one request; it imports once approved. Both wait: one after the other */
        const run = () => startJobRun({ kind: 'import', title: 'Import ' + spec.noun + ': ' + W.name, format: /\.xlsx?$/i.test(W.name) ? 'Excel' : 'CSV', rows: rows.length, imp,
          apply: stop ? null : () => spec.apply(rows.filter(r => r.status !== 'wrong'), ifExists),
          params: [['Module', spec.module], ['File', W.name + ' (' + rows.length + ' rows)'],
            ['Columns', W.headers.map((h, i) => W.map[i] ? h + ' → ' + spec.fields.find(f => f.key === W.map[i]).label : null).filter(Boolean).join(' · ')],
            ...fixed.value.map(x => [x.label, x.value + ' (every row)']),
            ...(Object.keys(W.values).filter(k => W.values[k]).length ? [['Values', pending.value.filter(v => W.values[v.id]).map(v => '"' + v.raw + '" → ' + ((v.field.options().find(o => o.value === W.values[v.id]) || {}).label)).join(' · ')]] : []),
            ['If it exists', ifExists === 'update' ? 'Update it' : 'Skip it'], ['If a row is wrong', nothing ? 'Import nothing' : 'Skip it']] });
        if (!asks.value.length) { run(); return; }
        if (stop) { toast('Nothing to ask for', 'A row is wrong and you chose Import nothing: fix it, or choose Skip it.', 'TriangleAlert'); return; }
        const rowsIn = rows.filter(r => r.status === 'new' || (r.status === 'exists' && ifExists === 'update'));
        const f1 = spec.fields[0].key;
        const ask = (left) => ({ kind: 'import', id: ulid('imp'), label: W.name + ', ' + rowsIn.length + ' ' + spec.noun, loc: 'ho', noun: spec.noun, meta: left.length > 1 ? 'Changing the ones that exist is asked for next, once this is approved.' : '',
          rows: rowsIn.map(r => ({ label: r.rec[f1], sub: (r.status === 'new' ? 'New' : 'Changed') + ' · row ' + r.no })),
          start: markRaw((req) => { if (left.length > 1) { G.askAgain(req, left[1], ask(left.slice(1))); return; } req.job = run().id; }) });
        G.approvalGate(asks.value[0], ask(asks.value), () => {});
      }

      /* which of the module's create and edit wait, for what this file does */
      const asks = computed(() => { const a = spec.asks || {}, on = (k) => k && G.approvalNeeded(k, 'ho'); return W.step < 3 ? [] : [...(count('new') && on(a.create) ? [a.create] : []), ...(count('exists') && W.ifExists === 'update' && matchMapped.value.length && on(a.edit) ? [a.edit] : [])]; });
      useDialogFooter(p.dialog, {
        status: () => W.step === 3 ? asks.value.length ? 'Nothing is written until it is approved.' : 'Nothing is written until you press Import.' : 'Step ' + (W.step + 1) + ' of 4',
        actions: () => [...(W.step ? [{ label: 'Back', keepOpen: true, run: back }] : []),
          W.step < 3 ? { label: 'Next', primary: true, keepOpen: true, run: next } : { label: writes.value ? (asks.value.length ? 'Request to import ' : 'Import ') + writes.value + ' ' + (writes.value === 1 ? spec.noun.replace(/s$/, '') : spec.noun) : 'Import', primary: true, run: start }],
      });
      return { W, spec, fields, fixed, mapOpts, setMap, missing, samples, pendingBy, pending, valueOpts, checked, count, matchMapped, writes, useExample, downloadTemplate, fmtSize, IMPORT_STEPS, IMPORT_ROWS_LIMIT, IMPORT_MB };
    },
    template: `<div class="grid grid-cols-[minmax(0,1fr)] gap-4" data-testid="import-wizard" :data-step="IMPORT_STEPS[W.step]">
      <ol class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" aria-label="Steps">
        <template v-for="(s, i) in IMPORT_STEPS" :key="s"><li :class="['flex items-center gap-1.5', i === W.step ? 'font-semibold text-foreground' : 'text-muted-foreground']" :aria-current="i === W.step ? 'step' : null">
          <span :class="['grid h-5 w-5 place-items-center rounded-full text-[11px]', i < W.step ? 'bg-primary text-primary-foreground' : i === W.step ? 'border-2 border-primary text-primary' : 'border']"><Icon v-if="i < W.step" name="Check" :size="11" stroke-width="3"/><template v-else>{{ i + 1 }}</template></span>{{ s }}</li>
          <Icon v-if="i < 3" name="ChevronRight" :size="12" class="text-muted-foreground/60"/></template></ol>

      <template v-if="W.step === 0">
        <FilePicker v-model="W.file" local :extensions="['csv', 'xlsx', 'xls']" :max-size="IMPORT_MB" label="File" :help="'CSV (UTF-8, comma or semicolon) or Excel\\'s first sheet, up to ' + IMPORT_ROWS_LIMIT.toLocaleString() + ' rows. The first row holds the column names.'"/>
        <p v-if="W.error" class="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert"><Icon name="TriangleAlert" :size="15" class="mt-0.5 shrink-0"/>{{ W.error }}</p>
        <div v-else-if="W.rows.length" class="flex items-center gap-3 rounded-lg border bg-muted/30 px-3 py-2 text-sm" data-testid="import-file"><Icon name="FileSpreadsheet" :size="18" class="text-success"/><span class="min-w-0 flex-1"><span class="block truncate font-medium">{{ W.name }}</span><span class="text-xs text-muted-foreground">{{ W.rows.length }} rows · {{ W.headers.length }} columns · {{ fmtSize(W.size) }}</span></span><Badge variant="success">Read</Badge></div>
        <div class="flex flex-wrap items-center gap-3 rounded-lg border p-3 text-sm"><span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Icon name="FileDown" :size="16"/></span>
          <span class="min-w-0 flex-1"><span class="block font-medium">Start from the template</span><span class="block text-xs text-muted-foreground">The columns {{ spec.module }} takes, required ones marked with *, and an example row. In the app it is an Excel file with a second sheet of the values each column may hold.</span></span>
          <Button size="sm" variant="outline" @click="downloadTemplate(spec)"><Icon name="Download" :size="14"/>Template</Button></div>
        <LockedField v-for="x in fixed" :key="x.label" :label="x.label" :value="x.value" sub="Every row gets it: its column is not offered"/>
        <p v-if="spec.example" class="text-xs text-muted-foreground">No file at hand? <button type="button" class="font-medium text-primary underline-offset-4 hover:underline" data-testid="import-example" @click="useExample">Use the prototype's example file</button> (10 rows: a typo, a name that matches two locations, a role that does not exist, users who exist, wrong rows).</p>
      </template>

      <template v-else-if="W.step === 1">
        <p class="text-sm text-muted-foreground">Each column of <b class="text-foreground">{{ W.name }}</b> goes into a field, or is not imported. Columns were matched by their names; change any that is wrong.</p>
        <p v-if="W.restored" class="flex items-center gap-2 text-xs text-muted-foreground"><Icon name="History" :size="13"/>Mapped as your last {{ spec.noun }} import: same column names.</p>
        <div class="divide-y rounded-lg border">
          <div class="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_13rem] gap-3 bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground sm:grid"><span>Column in the file</span><span>First values</span><span>Goes into</span></div>
          <div v-for="(h, i) in W.headers" :key="i" class="grid grid-cols-[minmax(0,1fr)] gap-1.5 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_13rem] sm:items-center sm:gap-3">
            <span class="min-w-0 truncate text-sm font-medium">{{ h || '(no name)' }}</span>
            <span class="min-w-0 truncate text-xs text-muted-foreground">{{ samples(i) || 'Empty' }}</span>
            <Select size="sm" :model-value="W.map[i]" :options="mapOpts" :aria-label="'Field for the column ' + h" @update:model-value="k => setMap(i, k)"/></div></div>
        <div v-if="missing.length" :class="['flex items-start gap-2 rounded-lg border px-3 py-2 text-sm', W.tried ? 'border-destructive/40 bg-destructive/5 text-destructive' : 'bg-muted/30']" role="status" data-testid="import-missing"><Icon name="CircleAlert" :size="15" class="mt-0.5 shrink-0"/><span>{{ missing.map(f => f.label).join(', ') }} {{ missing.length > 1 ? 'are' : 'is' }} required: pick the column that holds {{ missing.length > 1 ? 'them' : 'it' }}.</span></div>
        <LockedField v-for="x in fixed" :key="x.label" :label="x.label" :value="x.value" sub="Every row gets it: its column is not offered"/>
      </template>

      <template v-else-if="W.step === 2">
        <div v-if="!pending.length" class="grid place-items-center gap-2 rounded-lg border border-dashed p-8 text-center"><Icon name="CircleCheck" :size="22" class="text-success"/><p class="font-medium">Every value matches</p><p class="text-sm text-muted-foreground">Each role, location and choice in the file names exactly one.</p></div>
        <template v-else>
          <p class="text-sm text-muted-foreground">Each of these values names no record, or more than one. Pick what each one means, or leave it: its rows are then wrong, and the check says why. A name that matches two is never guessed.</p>
          <section v-for="g in pendingBy" :key="g.field.key" class="grid gap-1.5"><h3 class="text-sm font-semibold">{{ g.field.label }}</h3>
            <div class="divide-y rounded-lg border">
              <div v-for="v in g.items" :key="v.id" class="grid grid-cols-[minmax(0,1fr)] gap-1.5 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_15rem] sm:items-center sm:gap-3" data-testid="import-value">
                <span class="min-w-0"><span class="font-medium">"{{ v.raw }}"</span><span class="text-muted-foreground">: {{ v.count }} {{ v.count === 1 ? 'row' : 'rows' }}</span>
                  <span class="block text-xs" :class="v.many ? 'text-warning' : 'text-muted-foreground'">{{ v.many ? 'Matches ' + v.candidates.length + ' ' + (g.field.plural || '').toLowerCase() + ': ' + v.candidates.map(c => c.label).join(', ') : v.candidates.length ? 'No exact match' : 'Matches nothing' }}</span></span>
                <Select size="sm" v-model="W.values[v.id]" :options="valueOpts(v)" placeholder="Leave it (those rows are wrong)" :aria-label="'What ' + v.raw + ' means'"/></div></div></section>
        </template>
      </template>

      <template v-else>
        <div class="grid grid-cols-3 gap-2" data-testid="import-counts">
          <div class="rounded-lg border p-3"><p class="text-xs text-muted-foreground">New</p><p class="tnum text-2xl font-semibold">{{ count('new') }}</p><p class="text-[11px] text-muted-foreground">will be created</p></div>
          <div class="rounded-lg border p-3"><p class="text-xs text-muted-foreground">Already exist</p><p class="tnum text-2xl font-semibold">{{ count('exists') }}</p><p class="text-[11px] text-muted-foreground">found by {{ matchMapped.join(' or ').toLowerCase() || '—' }}</p></div>
          <div :class="['rounded-lg border p-3', count('wrong') && 'border-destructive/40 bg-destructive/5']"><p class="text-xs text-muted-foreground">Wrong</p><p :class="['tnum text-2xl font-semibold', count('wrong') && 'text-destructive']">{{ count('wrong') }}</p><p class="text-[11px] text-muted-foreground">listed below</p></div></div>
        <div class="grid gap-4 sm:grid-cols-2">
          <fieldset class="grid gap-2"><legend class="mb-1 text-sm font-medium">If it exists</legend>
            <template v-if="matchMapped.length"><label v-for="o in [['skip', 'Skip it', 'Leave the record as it is'], ['update', 'Update it', 'Write the mapped columns; a blank cell never clears a value']]" :key="o[0]" class="flex cursor-pointer items-start gap-2 text-sm"><RadioGroupItem class="mt-0.5" :checked="W.ifExists === o[0]" @select="W.ifExists = o[0]"/><span>{{ o[1] }}<span class="block text-xs text-muted-foreground">{{ o[2] }}</span></span></label></template>
            <p v-else class="text-xs text-muted-foreground">No column finds an existing record: map {{ spec.match.map(k => spec.fields.find(f => f.key === k).label).join(' or ') }} to find them. Every row is new.</p></fieldset>
          <fieldset class="grid gap-2"><legend class="mb-1 text-sm font-medium">If a row is wrong</legend>
            <label v-for="o in [['nothing', 'Import nothing', 'One wrong row stops the whole file'], ['skip', 'Skip it', 'Import the others; the job page gives the wrong ones back']]" :key="o[0]" class="flex cursor-pointer items-start gap-2 text-sm"><RadioGroupItem class="mt-0.5" :checked="W.ifWrong === o[0]" @select="W.ifWrong = o[0]"/><span>{{ o[1] }}<span class="block text-xs text-muted-foreground">{{ o[2] }}</span></span></label></fieldset></div>
        <p v-if="W.ifWrong === 'nothing' && count('wrong')" class="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm"><Icon name="TriangleAlert" :size="15" class="mt-0.5 shrink-0 text-warning"/>With {{ count('wrong') }} wrong {{ count('wrong') === 1 ? 'row' : 'rows' }}, Import nothing imports nothing. Fix them in the file, or choose Skip it.</p>
        <div v-if="count('wrong')" class="grid gap-1.5"><h3 class="text-sm font-semibold">Wrong rows</h3>
          <ul class="max-h-64 divide-y overflow-y-auto rounded-lg border" data-testid="import-wrong"><li v-for="r in checked.filter(x => x.status === 'wrong')" :key="r.no" class="flex gap-3 px-3 py-2 text-sm"><span class="w-14 shrink-0 font-mono text-xs text-muted-foreground">Row {{ r.no }}</span><span class="min-w-0">{{ r.why }}</span></li></ul></div>
      </template>
    </div>`
  };

  /* the job page's Download these rows: the skipped and wrong rows in the file's own columns, plus Why */
  function downloadImportRows(j) {
    const imp = j.imp; if (!imp || !imp.rows.length) { toast('Nothing to download', 'Every row went in.', 'CircleCheck'); return; }
    const base = (j.params.find(p => p[0] === 'File') || ['', j.title])[1].replace(/\s*\(.*\)$/, '').replace(/\.(csv|xlsx?)$/i, '');
    downloadCsv(base + ' - not imported.csv', [[...imp.headers, 'Why'], ...imp.rows.map(r => [...imp.headers.map((h, i) => r.cells[i] == null ? '' : r.cells[i]), r.why])]);
  }
