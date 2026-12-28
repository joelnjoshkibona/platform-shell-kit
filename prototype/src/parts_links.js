
  /* ================================================================ LINKS: every view has an address (P24 + P26, P39)
     #/locations/DSM-01?tab=users&q=amina&sort=-since&f[from][op]=in&f[from][value]=here
     The route, the record, the tab and the active list's search, filters and sort are kept in the address.
     Back/forward and pasted links restore the same view; Copy link copies it. */
  /* EXTENSION POINT: defineModule (below). Writing LINK_DETAIL.customer = { path, get, set } directly still works but gives no RecordLink preview. */
  /* P81, P85: ONE REGISTRY. A module registers itself once with defineModule; links, deep links, Back and RecordLink all read it.
     defineModule({ key, route, path, label, plural, perm, get, set, linkId, find, preview, backParent })
       key        'Locations' (what RecordLink's module prop names)     route  'location' (the details route)
       path       'locations' (the URL segment)                          perm   the permission that opens it
       get / set  the open record's id in the link, and open one by it (set returns false when it does not exist)
       linkId     record id -> the id shown in the link (a code or a number)
       find       record id -> { label, sub, deleted } or null (in the app the API sends this with the row)
       preview    the component RecordLink shows in its sheet        backParent  the list Back falls back to (P49)
       tabs       [{ key, label, perm? }] the record's tabs (P101): a link may open one, in a dialog, from any module
       page       the details page, which can draw one tab inside a record dialog (embedId, embedTab)   resolve  link id -> record id
       sees       record id -> may this user see it (their locations, their own records); left out, the permission is enough
       refreshes  ['Clients'] the modules it belongs to (P169): a change to it is announced to them too, so an open parent refreshes
     LINK_DETAIL, LINK_PATHS and BACK_PARENT stay as views of it, so products that write to them directly keep working. */
  const MODULES = {}; const LINK_DETAIL = {}; const LINK_PATHS = {}; const BACK_PARENT = {};
  /* P101: may this user open that record? The permission is asked before the record is looked up, so the answer never tells whether it exists;
     one outside their reach gets the same words as one that does not exist */
  const mayOpen = (m) => !m || !m.perm || myPerms.value.includes(m.perm);
  const seesRecord = (key, id) => { const m = MODULES[key]; return !!m && mayOpen(m) && (!m.sees || m.sees(id)) && (!m.find || !!m.find(id)); };
  const noRecord = () => toast("We couldn't find that record", "It no longer exists, or you can't see it.", 'TriangleAlert');
  function defineModule(m) {
    MODULES[m.key] = m; LINK_DETAIL[m.route] = { path: m.path, get: m.get, set: m.set }; LINK_PATHS[m.path] = m.route;
    if (m.backParent) BACK_PARENT[m.route] = m.backParent;
    m.open = (id, tab) => { if (!mayOpen(m)) nav(m.route); else if ((!m.sees || m.sees(id)) && m.set(m.linkId ? m.linkId(id) : id)) nav(m.route, tab); else noRecord(); };   // without the permission the page says so (No access)
    return m;
  }
  defineModule({ key: 'Roles', route: 'role', path: 'roles', label: 'Role', plural: 'roles', perm: 'Roles.list', backParent: 'roles', preview: RolePreview, page: RolePage,
    tabs: [{ key: 'overview', label: 'Overview' }, { key: 'perms', label: 'Permissions' }, { key: 'menus', label: 'Menus' }, { key: 'users', label: 'Users' }, { key: 'history', label: 'History' }],
    get: () => G.roleId, set: (v) => { const r = roleById(v); if (r) G.roleId = r.id; return !!r; },
    find: (id) => { const r = roleById(id); return r ? { label: r.name, sub: r.system ? 'Built-in role' : 'Custom role' } : null; } });
  defineModule({ key: 'Locations', route: 'location', path: 'locations', label: 'Location', plural: 'locations', perm: 'Locations.list', backParent: 'locations', preview: LocationPreview, page: LocationPage,
    tabs: [{ key: 'overview', label: 'Overview' }, { key: 'details', label: 'Details' }, { key: 'users', label: 'Users' }, { key: 'forms', label: 'Forms' }, { key: 'history', label: 'History' }],
    resolve: (v) => { const l = locsOf().find(x => x.code === v || x.id === v); return l ? l.id : null; },
    get: () => { const l = locById(G.locId); return l && (l.code || l.id); }, set: (v) => { const l = locsOf().find(x => x.code === v || x.id === v); if (l) G.locId = l.id; return !!l; },
    linkId: (id) => { const l = locById(id); return l ? (l.code || l.id) : id; },
    sees: (id) => inScope(id),
    find: (id) => { const l = locById(id); return l ? { label: l.name, sub: l.code, deleted: l.status === 'deleted' } : null; } });
  /* A user's page: #/users/<username, or the phone's digits> */
  const userByLink = (v) => USERS.find(x => x.username === v || (x.phone && x.phone.replace(/\D/g, '') === v) || userKey(x) === v);
  defineModule({ key: 'Users', route: 'user', path: 'users', label: 'User', plural: 'users', perm: 'Users.list', backParent: 'users', preview: null,
    get: () => { const m = USERS.find(x => userKey(x) === G.userId); return m && (m.username || m.phone.replace(/\D/g, '')); }, set: (v) => { const m = userByLink(v); if (m) G.userId = userKey(m); return !!m; },
    linkId: (id) => { const m = USERS.find(x => userKey(x) === id); return m ? (m.username || m.phone.replace(/\D/g, '')) : id; },
    resolve: (v) => { const m = userByLink(v); return m ? userKey(m) : null; },
    find: (id) => { const m = USERS.find(x => userKey(x) === id); return m ? { label: m.name, sub: ROLE[m.role] } : null; } });
  defineModule({ key: 'Reports', route: 'report', path: 'reports', label: 'Report', plural: 'reports', perm: 'Reports.list', backParent: 'reports', preview: null,
    get: () => G.reportId, set: (v) => { const r = REPORTS.find(x => x.id === v); if (r) G.reportId = r.id; return !!r; }, find: (id) => { const r = REPORTS.find(x => x.id === id); return r ? { label: r.name } : null; } });
  defineModule({ key: 'Help', route: 'help-article', path: 'help', label: 'Guide', plural: 'guides', backParent: 'help', preview: null,   /* P98: #/help/<article id> */
    get: () => G.helpId, set: (v) => { const a = helpById(v); if (a) G.helpId = a.id; return !!a; }, find: (id) => { const a = helpById(id); return a ? { label: a.title, sub: a.module } : null; } });
  defineModule({ key: 'Jobs', route: 'job', path: 'jobs', label: 'Background job', plural: 'background jobs', backParent: 'my-jobs', preview: JobPreview,
    get: () => { const j = jobById(G.jobId); return j && (j.no || j.id); }, set: (v) => { const j = JOBRUNS.find(x => x.no === v || x.id === v); if (j) G.jobId = j.id; return !!j; },
    linkId: (id) => { const j = jobById(id); return j ? j.no : id; }, find: (id) => { const j = jobById(id); return j ? { label: j.no + ' ' + j.title } : null; } });
  defineModule({ key: 'Requests', route: 'request', path: 'requests', label: 'Approval request', plural: 'approval requests', perm: 'Requests.list', backParent: 'approvals', preview: RequestPreview,
    get: () => { const r = reqById(G.reqId); return r && (r.no || r.id); }, set: (v) => { const r = reqsOf().find(x => x.no === v || x.id === v); if (r) G.reqId = r.id; return !!r; },
    linkId: (id) => { const r = reqById(id); return r ? (r.no || r.id) : id; },
    find: (id) => { const r = reqById(id); return r ? { label: r.no, sub: r.subject.label } : null; } });
  const LIST_STACK = reactive([]); const ACT = computed(() => { for (let i = LIST_STACK.length - 1; i >= 0; i--) if (isOn(LIST_STACK[i])) return LIST_STACK[i]; return null; }); let PENDING_LIST = null, applying = false;   // the list registered last owns the address; closing it hands back to the one below
  G.tab = null;

  /* a list on screen registers itself; the one registered last owns the address */
  function registerUrlList(LS, q, active) {
    const entry = markRaw({ LS, q, active });
    onMounted(() => { LIST_STACK.push(entry); if (PENDING_LIST && isOn(entry)) { const p = PENDING_LIST; PENDING_LIST = null; applyListState(entry, p); } });
    onBeforeUnmount(() => { const i = LIST_STACK.indexOf(entry); if (i >= 0) LIST_STACK.splice(i, 1); });
    return entry;
  }
  const isOn = (e) => !e.active || e.active();
  function applyListState(entry, st) {
    applying = true;
    entry.LS.S.filters = st.filters || {};
    if (st.sort && entry.LS.sorts.some(s => s.value === st.sort)) { entry.LS.S.sort = st.sort; entry.LS.S.dir = st.dir || 'asc'; }
    if (entry.q) entry.q.set(st.q || '');
    nextTick(() => { applying = false; write(false); });
  }
  const enc = encodeURIComponent;
  function buildHash() {
    const r = G.route || 'dashboard'; const d = LINK_DETAIL[r];
    let path = r === 'dashboard' ? '/' : d ? '/' + d.path + '/' + enc(d.get() || '') : '/' + r;
    const qs = [];
    if (r === 'form' && pageFormPath()) { path = pageFormPath(); qs.push(...formSettingsQs(G.formPage.ctx, true)); }   // P174
    if (G.tab && G.tab !== 'overview') qs.push('tab=' + enc(G.tab));   // details tabs, and page-level tabs (e.g. the count's History)
    const ds = DIALOGS.filter(d => d.link && MODULES[d.link.module]);   // P101: open record dialogs, bottom first
    if (ds.length) qs.push('open=' + enc(ds.map(d => { const m = MODULES[d.link.module]; return m.path + '/' + (m.linkId ? m.linkId(d.link.id) : d.link.id) + '/' + (d.tab || 'overview'); }).join(',')));
    const fd = DIALOGS.find(d => d.formLink);   // P100: the open form and its context (P169: the first one; a form on top from a picker is not in the link)
    if (fd) { const c = fd.formLink.ctx; const m = MODULES[fd.formLink.module]; qs.push('form=' + enc((m ? m.path : fd.formLink.module.toLowerCase()) + '.' + c.mode));
      qs.push(...formSettingsQs(c)); }
    const L = ACT.value;
    if (L) {
      const q = L.q ? L.q.get() : ''; if (q) qs.push('q=' + enc(q));
      const def = L.LS.S._defSort; if (L.LS.S.sort !== (def && def.sort) || L.LS.S.dir !== (def && def.dir)) qs.push('sort=' + (L.LS.S.dir === 'desc' ? '-' : '') + enc(L.LS.S.sort));
      Object.entries(L.LS.S.filters).forEach(([k, f]) => { qs.push('f[' + enc(k) + '][op]=' + enc(f.op)); if (f.value !== '' && f.value !== undefined) qs.push('f[' + enc(k) + '][value]=' + enc(Array.isArray(f.value) ? f.value.join(',') : f.value)); });
    }
    return path + (qs.length ? '?' + qs.join('&') : '');
  }
  function parseHash(h) {
    h = (h || '').replace(/^#/, ''); if (!h) return null;
    const [path, query] = h.split('?'); const seg = path.split('/').filter(Boolean).map(decodeURIComponent);
    const out = { route: 'dashboard', id: null, tab: null, list: { filters: {}, q: '', sort: null, dir: 'asc' }, form: null, fctx: {} };
    if (seg.length) { if (LINK_PATHS[seg[0]] && seg[1]) { out.route = LINK_PATHS[seg[0]]; out.id = seg[1]; } else out.route = seg[0]; }
    (query || '').split('&').filter(Boolean).forEach(kv => { const i = kv.indexOf('='); const k = decodeURIComponent(kv.slice(0, i)), v = decodeURIComponent(kv.slice(i + 1));
      const fm = k.match(/^(prefill|lock|hide|disable)\[(.+)\]$/);
      if (fm) { (out.fctx[fm[1]] = out.fctx[fm[1]] || {})[fm[2]] = v; } else if (k === 'form') out.form = v; else if (k === 'ftitle') out.fctx.title = v; else if (k === 'after') out.fctx.after = v;
      else if (k === 'open') out.open = v.split(',').filter(Boolean).map(x => x.split('/')); else if (k === 'tab') out.tab = v; else if (k === 'q') out.list.q = v; else if (k === 'sort') { out.list.dir = v[0] === '-' ? 'desc' : 'asc'; out.list.sort = v.replace(/^-/, ''); }
      else { const m = k.match(/^f\[(.+)\]\[(op|value)\]$/); if (m) { const f = out.list.filters[m[1]] || (out.list.filters[m[1]] = { op: 'eq', value: '' }); if (m[2] === 'op') f.op = v; else f.value = v; } } });
    Object.values(out.list.filters).forEach(f => { if (['in', 'nin'].includes(f.op)) f.value = f.value ? f.value.split(',') : []; else if (f.op === 'between') f.value = f.value.split(','); });
    return out;
  }
  /* P101: make the open record dialogs match a link (a pasted link, Back, Forward): keep the ones that match, close the rest top first, open the missing */
  async function syncDialogs(list, form, fctx) {
    const want = (list || []).map(([path, id, tab]) => { const key = Object.keys(MODULES).find(k => MODULES[k].path === path); const m = MODULES[key]; return key ? { key, id: m.resolve ? m.resolve(id) : id, tab } : null; }).filter(Boolean);
    const have = DIALOGS.filter(d => d.link); let n = 0;
    while (n < have.length && n < want.length && have[n].link.module === want[n].key && String(have[n].link.id) === String(want[n].id)) { if (want[n].tab) have[n].tab = want[n].tab; n++; }
    for (let i = have.length - 1; i >= n; i--) { if (!(await closeDialog(have[i]))) return; }
    for (let i = n; i < want.length; i++) if (want[i].id) openRecord(want[i].key, want[i].id, want[i].tab);
    const fo = DIALOGS.find(d => d.formLink);   // P100: a form in the link opens with its context; a link without one closes it (its draft is kept)
    if (form && !fo) { const [path, mode] = form.split('.'); const key = Object.keys(FORM_DEFS || {}).find(k => (MODULES[k] ? MODULES[k].path : k.toLowerCase()) === path); if (key) openForm(key, { ...fctx, mode: mode || 'create' }); }
    else if (!form && fo) await closeDialog(fo);
  }
  let lastHash = '';
  function write(push) {
    if (applying || G.booting) return; const h = buildHash(); if (h === lastHash) return; lastHash = h;
    try { if (push) history.pushState(null, '', '#' + h); else history.replaceState(null, '', '#' + h); } catch (e) { try { applying = true; location.hash = h; setTimeout(() => { applying = false; }, 0); } catch (e2) { applying = false; } }
  }
  function openLink(h) {
    const pf = pageFormOf(h); if (pf) { openForm(pf.key, pf.ctx); return true; }   // P174
    const st = parseHash(h); if (!st) return false;
    const d = LINK_DETAIL[st.route]; const m = Object.values(MODULES).find(x => x.route === st.route); const moving = G.route !== st.route || (d && d.get() !== (LINK_DETAIL[st.route] && st.id));
    if (d && mayOpen(m) && ((m && m.sees && !m.sees(m.resolve ? m.resolve(st.id) : st.id)) || !d.set(st.id))) { noRecord(); return false; }
    if (moving) { const norm = '/' + h.replace(/^#?\/?/, ''); try { history.pushState(null, '', '#' + norm); lastHash = norm; } catch (e) {} }   // a link to another page is a new history entry
    applying = true; PENDING_LIST = st.list; G.tab = st.tab;
    if (G.route === st.route) { if (st.tab) G.pendingTab = st.tab; if (ACT.value && !st.tab) { const p = PENDING_LIST; PENDING_LIST = null; applyListState(ACT.value, p); } }
    else nav(st.route, st.tab || undefined);
    setTimeout(() => syncDialogs(st.open, st.form, st.fctx), moving ? 700 : 0);
    setTimeout(() => { applying = false; write(false); }, 1200);
    return true;
  }
  G.openLink = (text) => { const t = String(text || '').trim(); const i = t.indexOf('#'); return openLink(i >= 0 ? t.slice(i) : t.startsWith('/') ? t : '/' + t.replace(/^https?:\/\/[^/]+/, '')); };
  function copyLink() {
    const h = buildHash(); const top = (() => { try { return window.top === window && location.protocol !== 'about:'; } catch (e) { return false; } })();
    const url = top ? location.href.split('#')[0] + '#' + h : 'https://' + PRODUCT.domain + '/' + G.org.slug + h;
    copyText(url, 'Link copied');
  }
  /* write on every change of route, record, tab or the active list's state */
  // sync: reset the tab the moment the route/record changes, before the new page mounts and sets its own tab
  watch(() => [G.route, ...Object.values(LINK_DETAIL).map(d => d.get())], () => { G.tab = G.pendingTab || null; nextTick(() => write(true)); }, { flush: 'sync' });
  watch(() => G.tab, () => write(true), { flush: 'sync' });
  watch(() => DIALOGS.map(d => d.link ? d.id + ':' + d.tab : d.formLink ? 'f' + d.id : '').join(), () => write(true));   // P101: opening, closing or switching a record dialog's tab is a history entry   // a tab change is a new history entry: push before the list watcher replaces
  watch(() => ACT.value && [ACT.value.LS, JSON.stringify(ACT.value.LS.S.filters), ACT.value.LS.S.sort, ACT.value.LS.S.dir, ACT.value.q ? ACT.value.q.get() : ''], () => write(false));
  window.addEventListener('popstate', () => { const h = location.hash; if (h && h !== '#' + lastHash) { lastHash = h.slice(1); openLink(h); } });
  window.addEventListener('hashchange', () => { if (applying) return; const h = location.hash; if (h && h !== '#' + lastHash) { lastHash = h.slice(1); openLink(h); } });
  setTimeout(() => { const h = location.hash; if (h && h.length > 2) openLink(h); }, 600);

  /* ================================================================ BACK (P49): every record page starts its breadcrumb with Back.
     A trail of the screens visited (route + its record + tab); Back returns to the one you came from (a list with its
     filters, another record, Home…) and, with no trail (a pasted link, a reload), goes to the record's list.
     EXTENSION POINT: defineModule({ ..., backParent }) (P81); BACK_PARENT stays writable for products written before it. */
  /* BACK_PARENT is filled by defineModule (above); a product may still add BACK_PARENT.customer = 'customers' directly. */
  const TRAIL = []; let here = null, backing = false;
  const snapNow = () => ({ route: G.route, rec: LINK_DETAIL[G.route] ? LINK_DETAIL[G.route].get() : null, tab: G.tab });
  watch(() => { const s = snapNow(); return s.route + '|' + s.rec; }, () => {
    const now = snapNow();
    if (backing) { backing = false; here = now; return; }
    if (here && AREA(here.route) !== 'auth') { TRAIL.push(here); if (TRAIL.length > 30) TRAIL.shift(); }
    here = now;
  }, { immediate: true });
  function goBack() {
    let i = TRAIL.length - 1;
    while (i >= 0 && TRAIL[i].route === G.route && TRAIL[i].rec === snapNow().rec) i--;
    const prev = i >= 0 ? TRAIL[i] : null;
    // the whole step runs only once the page lets go: unsaved edits ask first, and Stay keeps the record and the trail
    const go = () => {
      TRAIL.length = Math.max(0, i);
      if (!prev) { nav(BACK_PARENT[G.route] || 'dashboard'); return; }
      backing = true;
      if (prev.rec != null && LINK_DETAIL[prev.route]) LINK_DETAIL[prev.route].set(prev.rec);
      nav(prev.route, prev.tab);
    };
    if (G.leaveGuard && G.leaveGuard(prev ? prev.route : (BACK_PARENT[G.route] || 'dashboard'), prev && prev.tab, go)) return;
    go();
  }
  const BackButton = {
    setup() {
      const label = computed(() => { const p = TRAIL[TRAIL.length - 1]; return ROUTE_LABEL[p ? p.route : (BACK_PARENT[G.route] || 'dashboard')]; });
      return { goBack, label };
    },
    template: `<button type="button" @click="goBack" class="-ml-1.5 mr-1.5 inline-flex h-7 items-center gap-1 rounded-md border bg-card px-2 text-xs font-medium text-foreground shadow-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" :aria-label="'Back to ' + label"><Icon name="ArrowLeft" :size="14"/>Back</button>`
  };
