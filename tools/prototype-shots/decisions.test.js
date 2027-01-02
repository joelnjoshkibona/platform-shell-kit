/*
 * Browser checks for the decisions' "Tests (kit check)" sections (docs/platform/P1xx-*.md), run against the built prototype.
 * What a shared file must not name is checked in the source by tools/kit-check.py.
 *
 *   npm run css && node decisions.test.js      # every check
 *   node decisions.test.js --only P107,P111    # some of them
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { routeProto } = require('./serve');
const L = require('./layout');

const args = process.argv.slice(2);
const ONLY = args.includes('--only') ? (args[args.indexOf('--only') + 1] || '').split(',').filter(Boolean) : [];
let failed = 0, passed = 0;
const fail = (m) => { failed++; console.log('FAIL', m); };
const ok = (cond, m) => cond ? passed++ : fail(m);

async function open(b, route, o = {}) {
  const ctx = await b.newContext({ viewport: { width: o.w || 1280, height: o.h || 900 }, colorScheme: o.dark ? 'dark' : 'light', isMobile: !!o.phone, hasTouch: !!o.phone, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { window.__SLOW_PAGE = false; });
  await routeProto(ctx, route);
  if (o.html) {   // the prototype with a change (P110: another product registry); same page shell as serve.js
    const css = fs.readFileSync(path.resolve(__dirname, '.tw.css'), 'utf8'), html = o.html(fs.readFileSync(L.HTML, 'utf8'));
    await ctx.route('http://proto/', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>' + css + '</style></head><body><script>window.__INIT_ROUTE=' + JSON.stringify(route) + '</script>' + html + '</body></html>' }));
  }
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://proto/'); await p.waitForTimeout(1500);
  await p.evaluate(() => { G.curtainOn = false; });
  return { ctx, p, errs, done: async (tag) => { errs.forEach(e => fail(`${tag}: page error ${e}`)); await ctx.close(); } };
}
const go = async (p, fn, arg) => { await p.evaluate(fn, arg); await p.waitForTimeout(700); };
async function decide(p, id, mode) {
  await go(p, (id) => G.openReq(id), id);
  const label = mode === 'approve' ? 'Approve' : 'Reject';
  await p.locator(`main button:has-text("${label}")`).first().click(); await p.waitForTimeout(300);
  const dlg = p.locator('[role=dialog]').last();
  if (mode !== 'approve') await dlg.locator('textarea').fill('Not this time');
  await dlg.locator(`button:has-text("${label}")`).last().click(); await p.waitForTimeout(500);
}

/* P173: put the page's list in a view, in the View panel */
const viewPanel = async (p) => { await p.locator('main [data-testid=view-btn]').first().click(); await p.waitForTimeout(400); };
const viewDone = async (p) => { await p.getByRole('button', { name: 'Done', exact: true }).last().click(); await p.waitForTimeout(400); };
const fromMore = async (p, item) => { await p.locator('main [data-testid=list-more]').first().click(); await p.waitForTimeout(200); await p.getByRole('menuitem', { name: item }).click(); await p.waitForTimeout(300); };
const setView = async (p, v) => { if (!await p.locator('main [data-testid=view-btn]').count()) return; await viewPanel(p); await p.locator(`[role=dialog] [data-view=${v}]`).click(); await viewDone(p); };

const TESTS = {
  /* P107: the action's own apply / reject run once, when the request is decided */
  async P107(b) {
    const { p, done } = await open(b, 'approvals');
    await p.evaluate(() => { window.__fx = { apply: 0, reject: 0 }; for (const a of Object.values(G.approvalActions)) { const ap = a.apply; a.apply = (r) => { __fx.apply++; if (ap) ap(r); }; a.reject = () => { __fx.reject++; }; } });
    await decide(p, 'rq14', 'approve');   // Publish a form, its last step
    let fx = await p.evaluate(() => ({ ...__fx }));
    ok(fx.apply === 1 && fx.reject === 0, `P107: approving the last step ran apply ${fx.apply}×, reject ${fx.reject}× (want 1, 0)`);
    await go(p, () => nav('forms'));
    ok((await p.locator('main').innerText()).includes('No close date'), 'P107: the approved form did not go live (the example\'s apply)');
    await decide(p, 'rq13', 'reject');    // Export responses, step 1
    fx = await p.evaluate(() => ({ ...__fx }));
    ok(fx.apply === 1 && fx.reject === 1, `P107: rejecting ran apply ${fx.apply}×, reject ${fx.reject}× in all (want 1, 1)`);
    await done('P107');
  },
  /* P108: the subject brings its own location (and a note); New request picks from the action's own source */
  async P108(b) {
    const { p, done } = await open(b, 'approvals');
    const need = await p.evaluate(() => [G.approvalNeeded('Forms.publish', 'aru'), G.approvalNeeded('Forms.publish', undefined), G.approvalNeeded('Responses.export', 'aru'), G.approvalNeeded('Responses.export', undefined)]);
    ok(need.join() === 'true,false,true,true', `P108: approvalNeeded by location gave ${need} (want a location-scoped workflow only with a location; an all-records one always)`);
    await p.evaluate(() => { window.__ran = 0; G.approvalGate('Forms.publish', { kind: 'form', id: 'f6', label: 'Fire Safety Drill Quiz', loc: 'aru', note: 'Before the drill on Friday' }, () => __ran++); }); await p.waitForTimeout(400);
    const d = p.locator('[role=dialog]').last();
    ok((await d.locator('textarea').inputValue()) === 'Before the drill on Friday', 'P108: the gate did not prefill the note');
    ok((await d.innerText()).includes('Location: Arusha Branch'), 'P108: the route preview is not at the record\'s location');
    await d.locator('button:has-text("Send for approval")').click(); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const r = G.openRequestFor('Forms.publish', { kind: 'form', id: 'f6' }); return r && { loc: r.loc, note: r.note, ran: __ran }; });
    ok(r && r.loc === 'aru' && r.note === 'Before the drill on Friday' && r.ran === 0, `P108: the request was not made at the record's location with its note (${JSON.stringify(r)})`);
    await p.evaluate(() => G.approvalGate('Forms.publish', { kind: 'form', id: 'f1', label: 'Customer Service Assessment Q4' }, () => __ran++)); await p.waitForTimeout(200);
    ok(await p.evaluate(() => __ran) === 1, 'P108: a record with no location should not need the location-scoped workflow');
    // New request: the action's pick source, the picked record's location
    await go(p, () => nav('approvals'));
    await p.locator('main button:has-text("New request")').first().click(); await p.waitForTimeout(400);
    const d2 = p.locator('[role=dialog]').last();
    await d2.locator('button:has-text("Choose a form")').first().click(); await p.waitForTimeout(1600);
    await p.locator('[role=option]:has-text("Branch Opening Checklist")').first().click(); await p.waitForTimeout(300);
    ok((await d2.innerText()).includes('Location: Arusha Branch'), 'P108: New request does not route at the picked record\'s location');
    await d2.locator('button:has-text("Send for approval")').click(); await p.waitForTimeout(800);
    ok(await p.locator('main dd button:has-text("Branch Opening Checklist")').count() === 1, 'P108: the new request\'s About is not a link to the record (pick.open)');
    await done('P108');
  },
  /* P109: a report declares its quick tabs and sorts */
  async P109(b) {
    const { p, done } = await open(b, 'report');
    await p.waitForTimeout(1500);
    const tabs = (await p.locator('main .lc-tabs [role=tab]').allInnerTexts()).map(t => t.split('\n')[0]);
    ok(tabs.join() === 'All,Cash,M-Pesa,Card,Credit', `P109: the demo report's quick tabs are ${tabs} (want All, Cash, M-Pesa, Card, Credit)`);
    const sorts = async () => { await p.locator('main button:has-text("Sort")').first().click(); await p.waitForTimeout(250); const t = await p.locator('[role=menu]').last().innerText(); await p.keyboard.press('Escape'); await p.waitForTimeout(150); return t.split('\n').filter(x => x && !['Sort by', 'Ascending', 'Descending'].includes(x)); };
    ok((await sorts()).join() === 'Date,Total,Qty', 'P109: the demo report\'s declared sorts are not offered');
    await p.evaluate(() => { G.reports.push({ id: 'p109', name: 'Plain', module: 'Test', desc: '', rows: () => [{ id: 'a', n: 2, d: '2026-10-01', s: 'Open' }, { id: 'b', n: 1, d: '2026-10-02', s: 'Done' }, { id: 'c', n: 5, d: '2026-10-03', s: 'Open' }],
      fields: [{ key: 'id', label: 'Id', type: 'text' }, { key: 's', label: 'Status', type: 'text', group: true }, { key: 'd', label: 'Day', type: 'date' }, { key: 'n', label: 'Count', type: 'number', agg: 'sum' }],
      views: [{ id: 'v', name: 'All', owner: 'Amina Juma', shared: 'Everyone', def: true, cols: ['id', 's', 'd', 'n'], pinned: [], groupBy: '', chart: { type: 'column', x: 's', bucket: 'month', ys: [{ key: 'n', agg: 'sum' }], series: '', top: 0, labels: false } }] }); G.reportId = 'p109'; });
    await p.waitForTimeout(900);
    ok(await p.locator('main .lc-tabs').count() === 0, 'P109: a report without quick shows quick tabs');
    ok((await sorts()).join() === 'Day,Count', 'P109: a report without sorts does not sort by its date and number fields');
    await p.evaluate(() => { G.reports.find(r => r.id === 'p109').quick = 's'; G.reportId = 'sales'; }); await p.waitForTimeout(300);
    await p.evaluate(() => { G.reportId = 'p109'; }); await p.waitForTimeout(900);
    const qt = (await p.locator('main .lc-tabs [role=tab]').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim());
    ok(qt.join() === 'All 3,Done 1,Open 2', `P109: quick: 's' gave tabs ${qt} (want All 3, Done 1, Open 2)`);
    await done('P109');
  },
  /* P110: the product registry feeds the shell's permissions, roles, route check and page titles */
  async P110(b) {
    const registry = (body) => (h) => { const i = h.indexOf('const PRODUCT_REGISTRY = {'), j = h.indexOf('\n  };\n', i); if (i < 0 || j < 0) throw new Error('no PRODUCT_REGISTRY in the prototype'); return h.slice(0, i) + 'const PRODUCT_REGISTRY = ' + body + ';' + h.slice(j + 5); };
    // an empty registry: the shell runs with the core modules only
    let s = await open(b, 'permissions', { html: registry('{ permissions: [], roles: {}, detailRoutes: [] }') });
    let t = await s.p.locator('main').innerText();
    ok(t.includes('Users.list') && !t.includes('Forms.list'), 'P110: with an empty registry the catalog is not the core one');
    await go(s.p, () => nav('dashboard'));
    ok(!(await s.p.locator('aside').first().innerText()).includes('Forms'), 'P110: with an empty registry the product\'s menu still shows (no role gets Forms.list)');
    /* 2.32.0: no product record in the search, no Recent */
    ok(!/\bRecent\b/i.test(await s.p.locator('aside').first().innerText()), 'P110: with an empty registry the sidebar still has Recent');
    const find = async (p, q) => { await p.locator('header input[role=combobox]').first().fill(q); await p.waitForTimeout(500); return await p.locator('body').innerText(); };
    ok((await find(s.p, 'supplier eval')).includes('Nothing matches'), 'P110: with an empty registry the search finds a product record');
    await s.done('P110 empty registry');
    /* 2.32.0: a product takes core permissions away from Admin; the shell's buttons follow; the Owner keeps everything */
    s = await open(b, 'users', { html: registry("{ permissions: [], roles: { admin: { core: ['Users.list', 'Notifications.list'] } }, detailRoutes: [] }") });
    const invite = () => s.p.locator('main').getByRole('button', { name: 'Invite', exact: true }).count();   // the button, not a row's "Invited" (P170 shows more columns)
    ok(await invite() === 1, 'P110: the Owner lost Invite');
    await go(s.p, () => { G.org.role = 'admin'; });
    ok(await invite() === 0, 'P110: an Admin without Users.invite still has the Invite button');
    const side = await s.p.locator('aside').first().innerText(); ok(!side.includes('Configuration') && !side.includes('Reports') && side.includes('Users and access'), 'P110: the menu does not follow an Admin\'s core list: ' + side.replace(/\n/g, ' '));
    await go(s.p, () => nav('settings')); ok((await s.p.locator('main').innerText()).includes('Settings.manage'), 'P110: an Admin without Settings.manage opens Settings');
    await s.done('P110 core');
    // the example's registry: its catalog and role defaults
    s = await open(b, 'roles');
    t = await s.p.locator('main').innerText();
    ok(t.includes('Reads results and reports only.'), 'P110: the registry\'s role description is not used');
    ok(/Recent\s+Customer Service/i.test(await s.p.locator('aside').first().innerText()), 'P110: the example\'s Recent is not in the sidebar');
    await go(s.p, () => nav('dashboard')); t = await find(s.p, 'customer'); ok(t.includes('Customer Service Assessment Q4') && !t.includes('Nothing matches'), 'P110: the example\'s forms are not in the search');
    await s.done('P110 example');
    // a detail route: inside the shell with its title and its parent's menu item; one not listed is not
    s = await open(b, 'users', { html: registry("{ permissions: [], roles: {}, detailRoutes: [{ route: 'thing', title: () => 'Thing T-1', parent: 'users' }] }") });
    const r = await s.p.evaluate(() => [G.isShell('thing'), G.isShell('nothing')]);
    ok(r.join() === 'true,false', `P110: isShell for a listed / an unlisted route gave ${r}`);
    await go(s.p, () => nav('thing'));
    ok((await s.p.locator('header, main').first().innerText()).includes('Thing T-1') || (await s.p.title()).includes('Thing T-1') || (await s.p.locator('body').innerText()).includes('Thing T-1'), 'P110: a detail route does not get its title');
    ok(await s.p.evaluate(() => G.navRoute) === 'users', 'P110: a detail route does not highlight its parent menu item');
    await s.done('P110 detail route');
  },
  /* P183: a product leaves Editor out of the pickers and chooses the role an invitation starts with; who is an Editor stays one */
  async P183(b) {
    const registry = (body) => (h) => { const i = h.indexOf('const PRODUCT_REGISTRY = {'), j = h.indexOf('\n  };\n', i); return h.slice(0, i) + 'const PRODUCT_REGISTRY = ' + body + ';' + h.slice(j + 5); };
    const invited = async (p) => {   // what Invite's Main role starts with, and what it offers
      await p.locator('main').getByRole('button', { name: 'Invite', exact: true }).click(); await p.waitForTimeout(500);
      const pick = p.locator('[role=dialog]').last().locator('span:text-is("Main role") + div [role=combobox]'), first = (await pick.innerText()).trim();
      await pick.click(); await p.waitForTimeout(300);
      const offered = (await p.getByRole('option').allInnerTexts()).map(x => x.trim());
      await p.keyboard.press('Escape'); await p.waitForTimeout(200); return { first, offered };
    };
    let s = await open(b, 'users', { html: registry("{ permissions: [], roles: { editor: { hidden: true }, cashier: { name: 'Cashier', desc: 'Sells.', perms: [] } }, inviteRole: 'cashier', detailRoutes: [] }") });
    await s.p.waitForTimeout(1500);
    ok((await s.p.locator('main').innerText()).includes('Editor'), 'P183: a user who is an Editor no longer shows as one');
    let r = await invited(s.p);
    ok(r.first === 'Cashier', `P183: Invite starts with ${r.first}, not the product's role`);
    ok(!r.offered.includes('Editor') && r.offered.includes('Cashier') && r.offered.includes('Admin'), `P183: with Editor left out, Invite offers ${r.offered}`);
    await s.done('P183 hidden');
    s = await open(b, 'users'); r = await invited(s.p);
    ok(r.first === 'Editor' && r.offered.includes('Editor'), `P183: a product that says nothing no longer starts with Editor (${r.first}; ${r.offered})`);
    await s.done('P183 as before');
  },
  /* P184: a restored record offers its own page; one that cannot come back says why; a module may keep its records until deleted by hand */
  async P184(b) {
    const s = await open(b, 'trash'), p = s.p, main = p.locator('main');
    const act = async (label, item) => { await p.getByRole('button', { name: 'Actions for ' + label, exact: true }).click(); await p.waitForTimeout(250); await p.getByRole('menuitem', { name: item, exact: true }).click(); await p.waitForTimeout(450); };
    ok((await main.innerText()).includes('Kept until deleted'), 'P184: a record kept until deleted does not say so');
    await act('Dodoma Branch: Front desk', 'Restore');
    ok((await p.locator('body').innerText()).includes('Restore that first') && (await main.innerText()).includes('Dodoma Branch: Front desk'), 'P184: a record whose parent is in the trash came back, or did not say why not');
    await p.waitForTimeout(3600);
    await act('Seasonal staff', 'Restore');
    const d = p.locator('[role=dialog]').last();
    ok((await d.innerText()).includes('Seasonal staff is restored') && await d.getByRole('button', { name: 'Stay in Trash' }).count() === 1, 'P184: a restore does not ask whether to open the record');
    await d.getByRole('button', { name: 'Open role' }).click(); await p.waitForTimeout(500);
    ok(await p.evaluate(() => G.route) === 'roles', `P184: Open did not lead to the record's own module (${await p.evaluate(() => G.route)})`);
    await go(p, () => nav('trash'));
    await act('logo-old.png', 'Restore');
    await p.locator('[role=dialog]').last().getByRole('button', { name: 'Stay in Trash' }).click(); await p.waitForTimeout(300);
    ok(await p.evaluate(() => G.route) === 'trash' && !(await main.innerText()).includes('logo-old.png'), 'P184: Stay in Trash left the page, or the record is still listed');
    await main.getByRole('button', { name: 'Empty trash' }).click(); await p.waitForTimeout(900);
    await p.locator('#del-yes').fill('YES'); await p.locator('[role=dialog]').last().getByRole('button', { name: 'Delete', exact: true }).click(); await p.waitForTimeout(400);
    const left = await main.innerText();
    ok(left.includes('Stock count, Arusha, March') && !left.includes('Staff Satisfaction Survey'), 'P184: Empty trash took a record that is kept until deleted, or left one with days');
    ok(await main.getByRole('button', { name: 'Empty trash' }).count() === 0, 'P184: Empty trash is offered with nothing it may empty');
    await s.done('P184');
  },
  /* P185: a report opens without settings; one panel holds them; Save appears when anything a view keeps has changed */
  async P185(b) {
    const s = await open(b, 'report'), p = s.p; await p.waitForTimeout(1500);
    const gear = p.locator('[data-testid=report-panel-open]'), panel = p.locator('[data-testid=report-panel]'), save = p.locator('[data-testid=view-changed]');
    const part = async (k) => { if (!await panel.count()) await gear.click(); await p.locator(`[data-part=${k}]`).click(); await p.waitForTimeout(350); };
    const undo = async () => { await part('views'); await p.locator('[data-testid=view-undo]').click(); await p.waitForTimeout(350); };
    ok(await panel.count() === 0 && await p.locator('[data-testid=chart-builder]').count() === 0 && await save.count() === 0, 'P185: a report opens with its settings or Save on the page');
    ok(await p.locator('[data-testid=chart-says]').innerText() === 'Total by branch', 'P185: the line above the chart does not say what it shows');
    const wide = (await p.locator('[data-testid=report-chart]').boundingBox()).width, main = (await p.locator('main [data-list-card]').boundingBox()).width;
    ok(Math.abs(wide - main) < 2, 'P185: the chart is not as wide as the table');
    await p.locator('[data-testid=chart-says]').click(); await p.waitForTimeout(400);
    ok(await gear.getAttribute('aria-expanded') === 'true' && await p.locator('[data-testid=chart-builder]').count() === 1, 'P185: the line above the chart does not open its settings');
    await p.locator('[data-testid=chart-builder] [role=radio]:has-text("Number")').click(); await p.waitForTimeout(300);
    await p.locator('main button:has-text("Export")').click(); await p.waitForTimeout(250);
    ok(!(await p.locator('[role=menu]').innerText()).includes('Chart as'), 'P185: Export offers the files of a chart that is one number'); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    // everything a view keeps counts as a change, and Undo takes it back
    const kinds = [
      ['the chart', null],
      ['a filter', () => p.locator('main .lc-tabs [role=tab]:has-text("Cash")').click()],
      ['the sort', async () => { await p.locator('main button:has-text("Sort")').first().click(); await p.waitForTimeout(200); await p.locator('[role=menuitem]:has-text("Qty")').click(); }],
      ['the totals', async () => { await part('table'); await panel.getByRole('switch', { name: 'Totals of every matching row, above it' }).click(); }],
      ['the columns', async () => { await part('table'); await panel.getByRole('button', { name: 'Move Date down' }).click(); }],
      ['hiding the chart', async () => { await part('chart'); await panel.getByRole('switch', { name: 'Show the chart' }).click(); }],
    ];
    for (const [what, change] of kinds) { if (change) { await change(); await p.waitForTimeout(900); } ok(await save.count() === 1, `P185: Save is not offered after changing ${what}`); await undo(); await p.waitForTimeout(800); ok(await save.count() === 0, `P185: Undo did not take back ${what}`); }
    await p.locator('main input[placeholder="Search the report"]').fill('Solar'); await p.waitForTimeout(300);
    ok(await save.count() === 0, 'P185: a search counts as a change to the view'); await p.locator('main input[placeholder="Search the report"]').fill('');
    // another user's view is never overwritten; its grouping shows as a chip, which removes it
    await p.locator('[data-testid=views-list] button:has-text("Solar by branch")').first().click(); await p.waitForTimeout(500);
    const chip = p.locator('[data-testid=group-chip]'); ok((await chip.innerText()).trim() === 'Grouped by branch', 'P185: the grouping does not show as a chip');
    await chip.getByRole('button', { name: 'Remove the grouping' }).click(); await p.waitForTimeout(300);
    ok(await chip.count() === 0 && await save.count() === 1 && await p.locator('[data-testid=view-keep]').count() === 0 && await p.locator('[data-testid=view-undo]').count() === 1, "P185: another user's changed view can be overwritten, or not undone");
    // beside the report, in view after a scroll
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(300);
    const box = await panel.boundingBox(); ok(box.y >= 56 && box.y < 120, `P185: the panel does not stay in view while the page scrolls (top ${Math.round(box.y)})`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    ok(await panel.count() === 0 && await p.evaluate(() => document.activeElement.dataset.testid) === 'report-panel-open', 'P185: Escape does not close the panel and give the focus back');
    // a phone: from the bottom, nothing dimmed, what it changes above it
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500);
    await part('table'); await p.waitForTimeout(500);
    const m = await p.evaluate(() => { const a = document.querySelector('[data-testid=report-panel]').getBoundingClientRect(), t = document.querySelector('[data-testid=report-scroll]').getBoundingClientRect(), e = document.elementFromPoint(195, a.top - 40);
      return { bottom: Math.round(innerHeight - a.bottom), room: t.top < a.top - 120, page: !!e && !!e.closest('main'), over: document.documentElement.scrollWidth - innerWidth }; });
    ok(m.bottom === 0 && m.room && m.page && m.over <= 0, `P185: on a phone the panel is not at the bottom with a usable page and the table above it (${JSON.stringify(m)})`);
    await s.done('P185');
  },
  /* P111: a plain click on a RecordLink opens the record's details page in the record dialog; the sheet only without a page */
  async P111(b) {
    const { ctx, p, done } = await open(b, 'approvals');
    const dialogs = () => p.locator('[data-testid=app-dialog]');
    const sheets = () => p.locator('[role=dialog]:not([data-testid=app-dialog])');
    await go(p, () => G.openReq('rq14'));
    await p.locator('main a[aria-label="Open Arusha Branch"]').click(); await p.waitForTimeout(600);
    ok(await dialogs().count() === 1 && await sheets().count() === 0, 'P111: a plain click on a location link did not open one record dialog (and no sheet)');
    ok((await dialogs().last().locator('[role=tab][aria-selected=true]').allInnerTexts()).join() === 'Overview', 'P111: the record dialog did not open on Overview');
    await dialogs().last().locator('[data-testid=dialog-footer] button:has-text("Close")').click(); await p.waitForTimeout(400);
    await p.locator('main a[aria-label="Open Its users"]').click(); await p.waitForTimeout(600);
    ok((await dialogs().last().locator('[role=tab][aria-selected=true]').allInnerTexts()).join().startsWith('Users'), 'P111: a link with tab did not open that tab');
    await dialogs().last().locator('[data-testid=dialog-footer] button:has-text("Close")').click(); await p.waitForTimeout(400);
    // Ctrl/Cmd-click is the browser's (a new tab), not ours
    const popup = ctx.waitForEvent('page', { timeout: 3000 }).catch(() => null);
    await p.locator('main a[aria-label="Open Arusha Branch"]').click({ modifiers: ['ControlOrMeta'] });
    const np = await popup; await p.waitForTimeout(300);
    ok(await dialogs().count() === 0 && !!np, 'P111: Ctrl/Cmd-click was intercepted (want a new tab and no dialog)');
    if (np) await np.close();
    // a module with no page keeps the sheet preview (Requests, on the Design system page)
    await go(p, () => nav('design'));
    await p.locator('main [role=tab]:has-text("Components")').first().click(); await p.waitForTimeout(300);
    await p.locator('main input[placeholder="Search components"]').fill('Record link'); await p.waitForTimeout(400);
    const req = p.locator('main a[aria-label="Preview RQ-2026-0014"]').first();
    await req.scrollIntoViewIfNeeded(); await req.click(); await p.waitForTimeout(600);
    ok(await dialogs().count() === 0 && await p.locator('[role=dialog]:has-text("View full page")').count() === 1, 'P111: a link to a module with no page did not open its sheet preview');
    await done('P111');
  },
  /* P112: on a narrow list whose titles would not fit beside the status / hero, they sit under the title */
  /* P170: nothing in a list is cut, in any view (P173): no ellipsis or clamp, no text past its box, no page that scrolls sideways */
  async P170(b) {
    const src = fs.readFileSync(path.join(L.SRC, 'parts_listviews.js'), 'utf8');
    ok(src.length > 1000 && !/\btruncate\b|line-clamp/.test(src), 'P170: the list views have truncate or a line clamp in their source');
    const look = () => {
      const out = { cut: [], over: [], rows: 0 };
      for (const card of document.querySelectorAll('main [data-list-card]')) for (const e of card.querySelectorAll('*')) {
        const cs = getComputedStyle(e); if (cs.display === 'none' || e.closest('.sr-only')) continue;
        if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const t = e.textContent.trim().slice(0, 50);
        // a select's trigger inside a cell is a control, not the list's text
        if ((cs.textOverflow === 'ellipsis' || (cs.webkitLineClamp && cs.webkitLineClamp !== 'none')) && !e.closest('[role=combobox]')) out.cut.push(t);
        if (cs.display !== 'inline' && e.scrollWidth > e.clientWidth + 1) out.over.push(t + ' (' + e.scrollWidth + '>' + e.clientWidth + ')');
      }
      out.rows = document.querySelectorAll('main [data-lr-item]').length;
      const fit = document.querySelector('.lt-fit'), edge = fit && fit.getBoundingClientRect().right;   // what is drawn, not the invisible tap area around a button
      out.inner = fit ? Math.max(0, ...[...fit.querySelectorAll('th,td,button,.lt-text')].map(e => Math.round(e.getBoundingClientRect().right - edge))) : 0;
      out.sx = document.documentElement.scrollWidth - window.innerWidth;
      return out;
    };
    for (const w of [1200, 390]) {
      const { p, done } = await open(b, 'dashboard', { w, h: 900, phone: w < 500 });
      for (const v of ['fit', 'full', 'cards']) for (const r of ['p170', 'forms', 'roles', 'users', 'locations', 'approvals', 'scheduled-tasks', 'trash', 'queue', 'my-jobs']) {
        await go(p, (r) => { if (r === 'p170') G.p170(); else { G.search = ''; nav(r); } }, r);
        await setView(p, v); await p.waitForTimeout(250);
        const o = await p.evaluate(look), tag = `P170 ${w}px ${r} ${v}`;
        ok(o.cut.length === 0, `${tag}: text cut with "…" (${o.cut.slice(0, 3).join(' | ')})`);
        ok(o.over.length === 0, `${tag}: text runs out of its box (${o.over.slice(0, 3).join(' | ')})`);
        ok(o.sx <= 0 && o.inner <= 1, `${tag}: scrolls sideways (page ${o.sx}px, fit table ${o.inner}px)`);
        if (r === 'p170') {
          ok(o.rows === 3, `${tag}: the state shows ${o.rows} permissions (want the 3 of the long groups)`);
          await p.evaluate(() => document.querySelectorAll('main .lt-pill, main .lc-more, main td .lt-arrow').forEach(x => x.click())); await p.waitForTimeout(150);
          const all = await p.evaluate(() => [...document.querySelectorAll('main [data-lr-item]')].map(e => e.textContent).join(' | '));
          ok(all.includes('Stock transfers between branches') && all.includes('write-offs at every warehouse and branch'), `${tag}: a long group name is not whole on the row or behind more`);
        }
      }
      await done('P170 ' + w);
    }
  },
  /* P170 (2.35.0): a picture grid is a list too, its captions wrap; bars (the top bar, an AppDialog's title) keep one line */
  async P170grid(b) {
    const FILE = 'arusha-branch-front-entrance-after-the-renovation-of-the-shop-floor-and-the-new-signboard-2026.jpg';
    const TITLE = 'Customer Service Assessment for every branch, warehouse and delivery route in the fourth quarter';
    const look = (sel) => {
      const out = { cut: [], over: [], sx: document.documentElement.scrollWidth - window.innerWidth, n: 0, text: '' };
      for (const grid of document.querySelectorAll(sel)) {
        out.n++; out.text += grid.innerText + ' | ';
        for (const e of grid.querySelectorAll('*')) {
          const cs = getComputedStyle(e); if (cs.display === 'none') continue;
          if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
          const t = e.textContent.trim().slice(0, 50);
          if (cs.textOverflow === 'ellipsis' || (cs.webkitLineClamp && cs.webkitLineClamp !== 'none')) out.cut.push(t);
          if (cs.display !== 'inline' && e.scrollWidth > e.clientWidth + 1) out.over.push(t + ' (' + e.scrollWidth + '>' + e.clientWidth + ')');
        }
      }
      return out;
    };
    const check = (o, tag, whole) => {
      ok(o.n > 0, `P170 ${tag}: the grid is not there`);
      ok(o.cut.length === 0, `P170 ${tag}: a caption is cut with "…" (${o.cut.slice(0, 3).join(' | ')})`);
      ok(o.over.length === 0, `P170 ${tag}: a caption runs out of its box (${o.over.slice(0, 3).join(' | ')})`);
      ok(o.text.replace(/\s+/g, '').includes(whole.replace(/\s+/g, '')), `P170 ${tag}: the long name is not shown whole`);
      ok(o.sx <= 0, `P170 ${tag}: scrolls sideways by ${o.sx}px`);
    };
    for (const w of [1200, 390]) {
      const { p, done } = await open(b, 'dashboard', { w, h: 900, phone: w < 500 });
      await go(p, () => G.p170grid()); await p.waitForTimeout(400);
      check(await p.evaluate(look, 'main .kpi'), w + 'px Media page', FILE);
      // the Media library: Upload, then Media library, a grid of the same captions in a dialog
      await p.locator('main').getByRole('button', { name: 'Upload', exact: true }).click(); await p.waitForTimeout(400);
      await p.locator('[role=dialog]').getByRole('button', { name: 'Media library', exact: true }).click(); await p.waitForTimeout(500);
      check(await p.evaluate(look, '[role=listbox][aria-label=Files]'), w + 'px Media library', FILE);
      await p.keyboard.press('Escape'); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      // the Forms cards (the example module's Cards view): a long title wraps, never clamped to two lines
      await go(p, (t) => G.p170cards(t), TITLE); await setView(p, 'cards'); await p.waitForTimeout(400);
      check(await p.evaluate(look, 'main article.kpi'), w + 'px Forms cards', TITLE);
      // bars keep one line: the top bar's title and an AppDialog's title truncate
      const bar = await p.evaluate(() => { const h = document.querySelector('header h1'); const cs = h && getComputedStyle(h); return cs ? cs.textOverflow + ' ' + cs.whiteSpace : ''; });
      ok(bar === 'ellipsis nowrap', `P170 ${w}px: the top bar's title is not one line (${bar})`);
      await go(p, () => G.openRecord('Roles', 'editor', 'overview'));
      const dt = await p.evaluate(() => { const h = document.querySelector('[data-testid=app-dialog] header h2'); const cs = h && getComputedStyle(h); return cs ? cs.textOverflow + ' ' + cs.whiteSpace : 'none'; });
      ok(dt === 'ellipsis nowrap', `P170 ${w}px: an AppDialog's title is not one line (${dt})`);
      await done('P170grid ' + w);
    }
  },
  /* P170 on the phone app: its lists never cut text either; long names wrap, nothing scrolls sideways */
  async P170phone(b) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.resolve(__dirname, '../../prototype-phone/index.html')); await p.waitForTimeout(1500);
    const LONG = 'Mwanaisha Abdallah Kilimanjaro-Mwakyusa General Traders and Hardware Suppliers';
    await p.evaluate((L) => { S.role = 'owner'; CUSTOMERS[1].name = L; SUPPLIERS[0].name = L; }, LONG);
    for (const r of ['home', 'sales', 'payments', 'customers', 'suppliers', 'products', 'movements', 'deliveries', 'expenses', 'accounts', 'alerts', 'users', 'locations', 'messages', 'help', 'sync', 'profile']) {
      await p.evaluate((r) => { S.stack = []; S.sheet = null; S.dialog = null; S.drawer = false; S.route = r; }, r); await p.waitForTimeout(600);
      const o = await p.evaluate(() => {
        const app = document.querySelector('.app'), edge = app.getBoundingClientRect().right, out = { cut: [], over: [], wide: [] };
        for (const e of app.querySelectorAll('*')) {
          if (e.closest('header, [role=dialog], aside')) continue;   // a one-line header bar is not a list (P170)
          const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
          if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
          const t = e.textContent.trim().slice(0, 40);
          if (cs.textOverflow === 'ellipsis' || (cs.webkitLineClamp && cs.webkitLineClamp !== 'none')) out.cut.push(t);
          if (cs.display !== 'inline' && e.scrollWidth > e.clientWidth + 1) out.over.push(t);
          const q = e.getBoundingClientRect(); let s = e.parentElement, strip = false;
          while (s && s !== app) { if (/(auto|scroll)/.test(getComputedStyle(s).overflowX)) { strip = true; break; } s = s.parentElement; }   // a chip strip scrolls in its own row
          if (!strip && q.width && q.right > edge + 1) out.wide.push(t + ' +' + Math.round(q.right - edge));
        }
        return out;
      });
      ok(o.cut.length === 0, `P170 phone ${r}: text cut with "…" (${o.cut.slice(0, 3).join(' | ')})`);
      ok(o.over.length === 0, `P170 phone ${r}: text runs out of its box (${o.over.slice(0, 3).join(' | ')})`);
      ok(o.wide.length === 0, `P170 phone ${r}: reaches past the screen's edge (${o.wide.slice(0, 3).join(' | ')})`);
    }
    await p.evaluate(() => { S.stack = []; S.route = 'customers'; }); await p.waitForTimeout(600);
    ok((await p.locator('.app').innerText()).includes(LONG), 'P170 phone: a long customer name is not shown whole in Customers');
    // 2.35.0: a picture grid is a list too: the Till's product tiles wrap a long name, whole, nothing past the edge
    const PLONG = 'Sunlight washing powder, the family bag of five kilograms with the free measuring scoop';
    await p.evaluate((L) => { PRODUCTS[2].name = L; S.stack = []; S.sheet = null; S.cart = []; S.route = 'home'; }, PLONG); await p.waitForTimeout(300);
    await p.evaluate(() => { S.route = 'till'; }); await p.waitForTimeout(700);
    const till = await p.evaluate((L) => {
      const app = document.querySelector('.app'), edge = app.getBoundingClientRect().right, out = { cut: [], over: [], wide: [], whole: false };
      const tile = [...app.querySelectorAll('button[aria-label^="Add "]')].find(x => x.getAttribute('aria-label') === 'Add ' + L);
      if (!tile) return null;
      const grid = tile.closest('.grid'); out.whole = grid.innerText.includes(L);
      for (const e of grid.querySelectorAll('*')) {
        const cs = getComputedStyle(e); if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
        const t = e.textContent.trim().slice(0, 40);
        if (cs.textOverflow === 'ellipsis' || (cs.webkitLineClamp && cs.webkitLineClamp !== 'none')) out.cut.push(t);
        if (cs.display !== 'inline' && e.scrollWidth > e.clientWidth + 1) out.over.push(t);
        if (e.getBoundingClientRect().right > edge + 1) out.wide.push(t);
      }
      return out;
    }, PLONG);
    ok(till && till.whole, 'P170 phone Till: the long product name is not shown whole in its tile');
    ok(till && !till.cut.length && !till.over.length && !till.wide.length, `P170 phone Till: a tile's caption is cut or runs out (${till && [...till.cut, ...till.over, ...till.wide].slice(0, 3).join(' | ')})`);
    // bars keep one line: a pushed page's top bar with a long name, and a sheet's title, truncate on one line
    await p.evaluate(() => { S.stack = []; S.route = 'customers'; S.sheet = null; }); await p.waitForTimeout(300);
    await p.evaluate(() => go('customer', CUSTOMERS[1].id)); await p.waitForTimeout(700);
    const bar = await p.evaluate(() => { const h = document.querySelector('.app header h1'); if (!h) return null; const cs = getComputedStyle(h); return { t: h.textContent.trim(), cut: cs.textOverflow, ws: cs.whiteSpace, lines: h.getBoundingClientRect().height / (parseFloat(cs.lineHeight) || 24) }; });
    ok(bar && bar.t === LONG && bar.cut === 'ellipsis' && bar.ws === 'nowrap' && bar.lines < 1.6, `P170 phone: the top bar's title with a long name is not one line cut with "…" (${JSON.stringify(bar)})`);
    await p.evaluate(() => { S.stack = []; S.route = 'sales'; S.sheet = 'filter'; }); await p.waitForTimeout(600);
    const sh = await p.evaluate(() => { const h = document.querySelector('.app [role=dialog] h2'); if (!h) return null; const cs = getComputedStyle(h); return cs.textOverflow + ' ' + cs.whiteSpace; });
    ok(sh === 'ellipsis nowrap', `P170 phone: a sheet's title is not one line (${sh})`);
    ok(!errs.length, 'P170 phone: page errors: ' + errs.join(' | '));
    await p.close(); console.log('✓ P170 phone');
  },
  /* P161: an Owner switches an action's approval on, with no code: its delete then asks, and runs once approved (or says why it was not run) */
  async P161(b) {
    const { p, done } = await open(b, 'request-types');
    const on = (key) => p.locator(`main [data-action="${key}"] [role=switch]`);
    ok(await on('Locations.delete').getAttribute('aria-checked') === 'false', 'P161: Delete a location does not start off');
    await on('Locations.delete').click(); await p.waitForTimeout(400);
    ok(await on('Locations.delete').getAttribute('aria-checked') === 'true', 'P161: the switch did not turn the approval on');
    ok((await p.locator('main [data-action="Locations.delete"]').innerText()).includes('The owner'), 'P161: a first workflow does not start with the Owner as approver');
    ok(await p.evaluate(() => G.approvalNeeded('Locations.delete', 'aru') && !G.approvalNeeded('Roles.delete')), 'P161: the switch reached another action, or not its own');
    // a location with nothing under it: Delete asks instead of deleting
    const ask = async () => {
      for (const id of ['aruw', 'msh', 'shy', 'mlc', 'kko']) {
        await go(p, (id) => { G.locId = id; nav('location'); }, id);
        if (!await p.locator('main button[aria-label="More actions"]').count()) continue;
        await p.locator('main button[aria-label="More actions"]').first().click(); await p.waitForTimeout(300);
        await p.locator('[role=menuitem]:has-text("Request to delete")').click(); await p.waitForTimeout(900);
        const dlg = p.locator('[role=dialog]').last(), send = dlg.locator('button:has-text("Request to delete")');
        if (!await send.count()) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); continue; }
        ok(!await dlg.locator('#del-yes').count(), 'P161: a request to delete still asks to type YES');
        await send.click(); await p.waitForTimeout(400);
        await p.locator('[role=dialog] button:has-text("Send for approval")').click(); await p.waitForTimeout(400);
        return p.evaluate((id) => { const loc = G.locId; const r = G.openRequestFor('Locations.delete', { kind: 'location', id: loc }); if (r) r.requester = 'baraka.mushi@kilimaretail.example'; return r && { rq: r.id, loc, name: r.subject.label }; }, id);
      }
      return null;
    };
    const one = await ask();
    ok(!!one, 'P161: the delete did not become a request');
    if (one) {
      ok((await p.locator('main h2').first().innerText()).includes(one.name), 'P161: the record was deleted before it was approved');
      await decide(p, one.rq, 'approve');
      ok((await p.locator('main').innerText()).includes('The location is deleted'), 'P161: the approved delete does not say what happened');
      await go(p, (id) => { G.locId = id; nav('location'); }, one.loc);
      ok((await p.locator('main').innerText()).includes('Location not found'), 'P161: the approved delete did not run');
      // approved after the record went another way: the request says it was not run
      const two = await ask();
      if (two) { await p.evaluate(({ two, gone }) => { G.openRequestFor('Locations.delete', { kind: 'location', id: two.loc }).subject.id = gone; }, { two, gone: one.loc }); await decide(p, two.rq, 'approve'); ok((await p.locator('main').innerText()).includes('It was not run: the location is already gone.'), 'P161: a request that could not be run does not say why'); }
      else fail('P161: no second location to ask about');
    }
    await go(p, () => nav('request-types'));
    await on('Locations.delete').click(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => !G.approvalNeeded('Locations.delete', 'aru')), 'P161: switched off, the action still asks');
    // a change: Save asks, shows what changes, and leaves the record as it was; approved, it is saved; changed meanwhile, it is not
    const turn = async (key) => { await go(p, () => nav('request-types')); await on(key).click(); await p.waitForTimeout(300); };
    const other = (kind, id, action) => p.evaluate(([kind, id, action]) => { const r = G.openRequestFor(action, { kind, id }); if (r) r.requester = 'baraka.mushi@kilimaretail.example'; return r && r.id; }, [kind, id, action]);
    const name = async () => { await go(p, () => { G.locId = 'aru'; nav('location'); }); return p.locator('main h2').first().innerText(); };
    const change = async (to) => {
      await name(); await p.locator('main button:has-text("Edit")').first().click(); await p.waitForTimeout(500);
      await p.locator('#ld-n').fill(to); await p.locator('main button:has-text("Request to save")').click(); await p.waitForTimeout(400);
      ok((await p.locator('[role=dialog] [data-testid=request-changes]').innerText()).includes(to), 'P161: the request does not show what changes');
      await p.locator('[role=dialog] button:has-text("Send for approval")').click(); await p.waitForTimeout(400);
      return other('location', 'aru', 'Locations.edit');
    };
    await turn('Locations.edit');
    const edit = await change('Arusha Central');
    ok(!!edit && !(await name()).includes('Central'), 'P161: a change was saved before it was approved');
    if (edit) { await decide(p, edit, 'approve'); ok((await name()).includes('Arusha Central'), 'P161: the approved change was not saved'); }
    const stale = await change('Arusha Old Town');
    if (stale) { await turn('Locations.edit'); await name(); await p.locator('main button:has-text("Edit")').first().click(); await p.waitForTimeout(500); await p.locator('#ld-p').fill('+255 700 000 000'); await p.locator('main button:has-text("Save changes")').click(); await p.waitForTimeout(400);
      await decide(p, stale, 'approve'); ok((await p.locator('main').innerText()).includes('was changed since'), 'P161: an outdated change does not say so'); ok(!(await name()).includes('Old Town'), 'P161: an outdated change overwrote a newer one'); }
    // a new record: there is none until it is approved
    await turn('Locations.create');
    await go(p, () => nav('locations')); await p.evaluate(() => { G.openForm('Locations', { prefill: { parent: 'nz' } }); }); await p.waitForTimeout(500);
    await p.locator('#nl-n').fill('Babati Branch'); await p.locator('#nl-c').fill('BBT-01'); await p.locator('[role=dialog] button:has-text("Request to create")').click(); await p.waitForTimeout(500);
    await p.locator('[role=dialog] button:has-text("Send for approval")').click(); await p.waitForTimeout(500);
    ok(!await p.locator('[data-testid=location-form]').count(), 'P161: the form stays open after its request was sent');
    await go(p, () => nav('locations')); ok(!(await p.locator('main').innerText()).includes('Babati'), 'P161: the record exists before it was approved');
    await go(p, () => nav('approvals')); await p.locator('main [role=tab]:has-text("My requests")').click(); await p.waitForTimeout(400); await p.locator('main :text("Babati Branch")').first().click(); await p.waitForTimeout(600);
    ok((await p.locator('main [data-testid=request-changes]').innerText()).includes('BBT-01'), 'P161: the request page does not show the new record');
    await done('P161');
  },
  /* P164: many records, one request, decided as a whole; run as a job, each record checked again */
  async P164(b) {
    const { p, done } = await open(b, 'users');
    await p.evaluate(() => G.switchApprovalOn('Users.removeFromOrganization'));
    const names = () => p.evaluate(() => G.users().map(m => m.name));
    const ask = async () => {
      await go(p, () => nav('users')); await fromMore(p, 'Select many rows');
      await p.locator('[data-testid=batch-all]').first().click(); await p.waitForTimeout(200);
      const more = p.locator('main [data-testid=batch-bar] button:has-text("More")'); if (await more.count()) await more.first().click(); await p.waitForTimeout(300);
      await p.locator('[role=menuitem]:has-text("Request to remove")').first().click(); await p.waitForTimeout(400);
      const dlg = p.locator('[role=dialog]').last(), text = await dlg.innerText();
      await dlg.locator('button:has-text("Send for approval")').click(); await p.waitForTimeout(400);
      return { text, id: await p.evaluate(() => { const r = G.requests()[0]; r.requester = 'baraka.mushi@kilimaretail.example'; return r.id; }) };
    };
    const before = await names(), one = await ask();
    ok(/\d+ users/.test(one.text) && one.text.includes("the owner can't be removed"), 'P164: the request does not say how many, or what was left out');
    ok((await names()).length === before.length, 'P164: rows were done before the request was approved');
    await decide(p, one.id, 'reject'); await p.waitForTimeout(400);
    ok((await names()).length === before.length, 'P164: a rejected batch did something');
    const two = await ask(), gone = await p.evaluate(() => { const i = G.users().findIndex(m => m.role !== 'owner' && !m.invited); return G.users().splice(i, 1)[0].name; });   // one left meanwhile
    await decide(p, two.id, 'approve'); await p.waitForTimeout(3600);
    ok((await names()).length < before.length - 2, 'P164: the approved batch did not run');
    await p.locator('main button:has-text("See what was done")').click(); await p.waitForTimeout(500);
    const job = await p.locator('main [data-testid=bulk-result]').innerText();
    ok(job.includes('1 skipped') && job.includes(gone), 'P164: a record that no longer applies is not listed with why');
    // a file: nothing goes in until it is approved
    await go(p, () => G.openImportThatWaits()); const dlg = p.locator('[role=dialog]').last();
    await dlg.locator('[data-testid=import-example]').click(); await p.waitForTimeout(400);
    for (let i = 0; i < 3; i++) { await dlg.locator('button:has-text("Next")').click(); await p.waitForTimeout(400); }
    const n = await p.evaluate(() => G.locations().length);
    await dlg.locator('button:has-text("Request to import 7")').click(); await p.waitForTimeout(400);
    await p.locator('[role=dialog] button:has-text("Send for approval")').click(); await p.waitForTimeout(400);
    const file = await p.evaluate(() => { const r = G.requests()[0]; r.requester = 'baraka.mushi@kilimaretail.example'; return r.id; });
    ok(await p.evaluate(() => G.locations().length) === n, 'P164: the file was imported before it was approved');
    await decide(p, file, 'approve'); await p.waitForTimeout(3600);
    ok(await p.evaluate(() => G.locations().length) === n + 7, 'P164: the approved file was not imported');
    await done('P164');
  },
  /* P165: help on the phone: from Profile and the menu, a search, an article's phone steps and See also, Everything you can do first */
  async P165(b) {
    const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.resolve(__dirname, '../../prototype-phone/index.html')); await p.waitForTimeout(1500);
    const app = p.locator('.app');
    await p.evaluate(() => { S.stack = []; S.route = 'profile'; }); await p.waitForTimeout(400);
    await app.locator('[data-row=help]').click(); await p.waitForTimeout(400);
    ok(await app.locator('[data-testid=help] [data-help]').first().getAttribute('data-help') === 'everything-you-can-do', 'P165: Everything you can do is not first');
    await app.locator('input[type=search]').fill('pay later'); await p.waitForTimeout(250);
    ok(await app.locator('[data-testid=help] [data-help]').count() === 1, 'P165: the search does not narrow the guides');
    await app.locator('[data-help=take-a-payment-later]').click(); await p.waitForTimeout(400);
    const art = await app.locator('[data-testid=help-article]').innerText();
    ok(art.includes('Who can do this') && art.includes('Take payment') && art.includes('See also'), 'P165: an article lacks its phone steps, who, or See also');
    await p.evaluate(() => { S.stack = []; S.route = 'home'; S.drawer = true; }); await p.waitForTimeout(400);
    await app.locator('aside button:has-text("Help and guides")').click(); await p.waitForTimeout(400);
    ok(await app.locator('[data-testid=help]').count() === 1, 'P165: the menu does not open Help');
    ok(!errs.length, 'P165: page errors: ' + errs.join(' | '));
    await p.close(); console.log('✓ P165');
  },
  /* P166: the account, users and organization screens on the phone, each opened from its row */
  async P166(b) {
    const p = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.resolve(__dirname, '../../prototype-phone/index.html')); await p.waitForTimeout(1500);
    const app = p.locator('.app'), wait = (t = 400) => p.waitForTimeout(t);
    const at = async (route, js) => { await p.evaluate(([r, j]) => { S.stack = []; S.sheet = null; S.dialog = null; S.drawer = false; if (j) eval(j); S.route = r; }, [route, js || '']); await wait(); };
    /* two-step: on this phone, the key with Copy and an otpauth link; the QR only for another device */
    await at('profile', "S.role = 'owner'; TWO.app = false; TWO.step = ''");
    await app.locator('[data-row=twostep]').click(); await wait();
    await app.locator('button:has-text("Use an authenticator app")').click(); await wait(250);
    ok(await app.locator('[data-testid=twostep-key] button:has-text("Copy")').count() === 1, 'P166: two-step has no Copy for the key');
    const open = app.locator('[data-testid=open-authenticator]');
    ok((await open.innerText()).includes('Open in authenticator app') && (await open.getAttribute('href')).startsWith('otpauth://totp/'), 'P166: two-step has no Open in authenticator app (otpauth link)');
    ok(await app.locator('[data-testid=twostep-key] svg[aria-label^="QR code"]').count() === 0, 'P166: the QR shows before it is asked for');
    await p.evaluate(() => { S.require2fa = true; TWO.app = true; TWO.step = ''; }); await wait(250);
    ok(await app.locator('[data-testid=twostep-required]').count() === 1 && await app.locator('button:has-text("Stop using the app")').count() === 0, 'P166: two-step can be stopped while the organization requires it');
    await p.evaluate(() => { S.require2fa = false; }); await wait(250);
    ok(await app.locator('button:has-text("Stop using the app")').count() === 1, 'P166: two-step cannot be stopped');
    /* trusted devices; your details, a new email gets a code */
    await at('profile'); await app.locator('[data-row=devices]').click(); await wait();
    ok((await app.locator('[data-testid=devices]').innerText()).includes('This phone') && await app.locator('button:has-text("Forget all others")').count() === 1, 'P166: trusted devices lack This phone or Forget all others');
    await at('profile'); await app.locator('[data-row=details]').click(); await wait();
    await app.locator('[data-testid=details-form] input[type=email]').fill('amina.mushi@example.com'); await wait(150);
    await app.locator('[data-testid=details-form] input[type=password]').fill('password');
    await app.locator('button:has-text("Send the code")').click(); await wait(250);
    ok(await app.locator('[data-testid=details-code]').count() === 1, 'P166: a new email is not confirmed by a code');
    /* a user's page: Remove from the organization; Request to remove while the Owner made it wait */
    await at('users', "S.role = 'owner'; APPR.remove = false"); await app.locator('[data-user=u2]').click(); await wait();
    ok((await app.locator('[data-testid=user-remove]').innerText()).includes('Remove from the organization'), 'P166: a user page has no Remove from the organization');
    await p.evaluate(() => { S.role = 'admin'; APPR.remove = true; }); await wait(250);
    ok((await app.locator('[data-testid=user-remove]').innerText()).includes('Request to remove'), 'P166: removing does not say Request to remove while it waits');
    const n = await p.evaluate(() => MYREQS.length);
    await app.locator('[data-testid=user-remove]').click(); await wait(250);
    ok((await app.locator('[role=alertdialog]').innerText()).includes('waits for approval'), 'P166: the remove dialog does not say it waits');
    await app.locator('[role=alertdialog] button:has-text("Request to remove")').click(); await wait(250);
    ok(await p.evaluate(() => MYREQS.length) === n + 1 && await p.evaluate(() => USERS.some(u => u.id === 'u2')), 'P166: the request was not sent, or the user was removed at once');
    /* delegations: Ask a colleague; a delegation asked of you, on Waiting for you, with Accept */
    await at('profile', "S.role = 'owner'"); await app.locator('[data-row=delegations]').click(); await wait();
    ok(await app.locator('[data-testid=ask-colleague]').count() === 1, 'P166: Delegations has no Ask a colleague');
    await at('waiting', "S.waitTab = 'for'");
    const card = app.locator('[data-testid=waiting] [data-testid=deleg-asked]').first();
    ok(await card.count() === 1, 'P166: a delegation asked of you is not on Waiting for you');
    await card.locator('button:has-text("Accept")').click(); await wait(250);
    ok(await p.evaluate(() => DELEGS.find(g => g.id === 'g3').st) === 'accepted', 'P166: Accept did not accept the delegation');
    /* my requests: the steps, Send a reminder now, Cancel request */
    await at('waiting', "S.role = 'cashier'; S.waitTab = 'mine'"); await app.locator('[data-request=RQ-0032]').click(); await wait();
    ok(await app.locator('[data-testid=request-steps] li').count() === 2 && await app.locator('button:has-text("Send a reminder now")').count() === 1 && await app.locator('button:has-text("Cancel request")').count() === 1, 'P166: a request lacks its steps, Send a reminder now or Cancel request');
    /* notification rules: each with its switch, a sheet showing who and its channels; statuses: a rename sheet */
    await at('settings', "S.role = 'owner'"); await app.locator('[data-row=notifrules]').click(); await wait();
    ok(await app.locator('[data-testid=notif-rules] [role=switch]').count() >= 6, 'P166: notification rules have no switches');
    await app.locator('[data-rule=n3] button').first().click(); await wait(250);
    ok(await app.locator('[data-testid=rule-sheet] [role=switch]').count() === 1 && (await app.locator('[data-testid=rule-sheet]').innerText()).includes('Who gets it'), 'P166: a rule sheet should show who and its channels, with only its own switch');
    await at('settings'); await app.locator('[data-row=statuses]').click(); await wait();
    await app.locator('[data-status="sale.part"]').click(); await wait(250);
    await app.locator('[data-testid=status-sheet] input[aria-label=Name]').fill('Partly paid'); await app.locator('button:text-is("Save")').click(); await wait(250);
    ok(await p.evaluate(() => statusOf('sale', 'part').label) === 'Partly paid', 'P166: a status was not renamed');
    /* locations: a real form; Request to save and Request to delete while the Owner made them wait */
    await at('locations', "S.role = 'admin'; APPR.location = true"); await app.locator('[data-location=l2]').click(); await wait();
    ok((await app.locator('[data-testid=location-delete]').innerText()).includes('Request to delete'), 'P166: Delete does not say Request to delete while it waits');
    await app.locator('[data-testid=location-edit]').click(); await wait(250);
    ok(await app.locator('[data-testid=location-form] input').count() >= 4 && (await app.locator('[data-testid=location-save]').innerText()).includes('Request to save'), 'P166: the location form lacks its fields or Request to save');
    await app.locator('[data-testid=location-form] input[type=tel]').fill('+255 700 053 161');
    const m = await p.evaluate(() => MYREQS.length); await app.locator('[data-testid=location-save]').click(); await wait(250);
    ok(await p.evaluate(() => MYREQS.length) === m + 1 && await p.evaluate(() => locOf('l2').phone) === '', 'P166: saving was not asked for, or ran at once');
    await p.evaluate(() => { S.role = 'owner'; }); await wait(250);
    ok((await app.locator('[data-testid=location-delete]').innerText()).trim() === 'Delete', 'P166: the Owner’s own delete waits');
    ok(!errs.length, 'P166: page errors: ' + errs.join(' | '));
    await p.close(); console.log('✓ P166');
  },
  /* P167: an organization that requires two-step stops a user without an authenticator app at one full page, before anything else */
  async P167(b) {
    /* the web: the step, outside the shell; the code, the recovery codes, then the organization */
    let { p, done } = await open(b, 'tworeq');
    const step = p.locator('[data-testid=tworeq]');
    let txt = await step.innerText();
    ok(txt.includes('Set up two-step verification') && txt.includes('Kilima Retail asks every user'), 'P167: the step does not say what and why');
    ok(await step.locator('svg[aria-label^="QR code"]').count() === 1 && await step.locator('button:has-text("Copy")').count() === 1 && await step.locator('input[aria-label^="Digit"]').count() === 6 && await step.locator('button:has-text("Turn on")').count() === 1, 'P167: the step lacks the QR, the key with Copy, the code or Turn on');
    ok(await p.locator('aside nav, header button[aria-label="Search everything"], [data-testid=sidebar]').count() === 0, 'P167: the step shows the menu or the top bar');
    ok(await step.locator('[data-testid=tworeq-signout]').count() === 1 && await step.locator('[data-testid=tworeq-other]').count() === 1, 'P167: the step lacks Sign out or Open another organization');
    ok(await step.locator('a, button').evaluateAll(els => els.filter(e => e.offsetParent).map(e => e.textContent.trim())).then(l => l.every(x => ['Copy', 'Turn on', 'Sign out', 'Open another organization'].includes(x))), 'P167: the step offers a way out other than Sign out and Open another organization');
    for (const [i, d] of [...'123456'].entries()) await step.locator('input[aria-label^="Digit"]').nth(i).fill(d);
    await step.locator('button:has-text("Turn on")').click(); await p.waitForTimeout(900);
    ok(await p.locator('[data-testid=tworeq-codes] li').count() === 8, 'P167: Turn on does not show the recovery codes');
    await step.locator('button:has-text("I have saved them")').click(); await p.waitForTimeout(900);
    ok(await p.evaluate(() => G.route) === 'dashboard' && await p.evaluate(() => G.org.name) === 'Kilima Retail', 'P167: I have saved them does not open the organization');
    /* the organization picker: one that requires it stops the user without an app; one that does not opens; Google is never stopped */
    await go(p, () => { G.route = 'orgpick'; G.noApp = true; });
    await p.locator('button:has-text("Kilima Wholesale")').click(); await p.waitForTimeout(900);
    ok(await p.evaluate(() => G.route) === 'dashboard', 'P167: an organization that does not require it stopped the user');
    await go(p, () => { G.route = 'orgpick'; G.noApp = true; });
    await p.locator('main button:has-text("Pwani Agro Dealers")').click(); await p.waitForTimeout(900);
    ok(await p.evaluate(() => G.route) === 'tworeq' && (await step.innerText()).includes('Pwani Agro Dealers asks'), 'P167: an organization that requires it did not stop the user without an app');
    await step.locator('[data-testid=tworeq-other]').click(); await p.waitForTimeout(500);
    ok(await p.evaluate(() => G.route) === 'orgpick', 'P167: Open another organization does not open the organization picker');
    /* Settings › Security: the two lines; a new organization starts with the switch off */
    await go(p, () => { G.switchOrg('k', { instant: true }); G.pendingTab = 'security'; G.route = 'settings'; });
    txt = await p.locator('main').innerText();
    ok(txt.includes('Users without it are asked to set it up before they can continue.') && /2 users still need to\./.test(txt), 'P167: Settings › Security does not say who still needs to');
    ok(!/member/i.test(txt), 'P167: Settings › Security says member');
    await go(p, () => { G.newOrg = true; });
    await p.locator('#no-n').fill('Kilima Logistics'); await p.waitForTimeout(200);
    await p.locator('[role=dialog] button:has-text("Create organization")').click(); await p.waitForTimeout(900);
    ok(await p.evaluate(() => { const o = G.orgs.find(x => x.name === 'Kilima Logistics'); return o && o.require2fa === false; }), 'P167: a new organization does not start with the requirement off');
    await done('P167');
    /* the phone: a full screen, no bottom bar, no menu; Copy and Open in authenticator app; the code; the recovery codes */
    const ph = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
    ph.on('pageerror', e => errs.push(e.message));
    await ph.goto('file://' + path.resolve(__dirname, '../../prototype-phone/index.html')); await ph.waitForTimeout(1500);
    const app = ph.locator('.app');
    await ph.locator('[data-p167=key]').click(); await ph.waitForTimeout(500);
    ok(await app.locator('[data-testid=tworeq-key] button:has-text("Copy")').count() === 1, 'P167 phone: the step has no Copy for the key');
    const link = app.locator('[data-testid=tworeq-open]');
    ok((await link.innerText()).includes('Open in authenticator app') && (await link.getAttribute('href')).startsWith('otpauth://totp/'), 'P167 phone: the step has no Open in authenticator app (otpauth link)');
    ok(await app.locator('nav[aria-label=Main]').count() === 0 && await app.locator('button[aria-label="Open menu"]').count() === 0, 'P167 phone: the step shows the bottom bar or the menu');
    ok(await app.locator('[data-testid=tworeq-signout]').count() === 1 && await app.locator('[data-testid=tworeq-other]').count() === 1, 'P167 phone: the step lacks Sign out or Open another organization');
    await app.locator('button:has-text("Next")').click(); await ph.waitForTimeout(300);
    await app.locator('[data-testid=tworeq-code] input').fill('123456'); await ph.waitForTimeout(150);
    await app.locator('button:has-text("Turn on")').click(); await ph.waitForTimeout(300);
    ok(await app.locator('[data-testid=tworeq-codes] li').count() === 8 && await app.locator('button:has-text("Share")').count() === 1, 'P167 phone: Turn on does not show the recovery codes with Share');
    await app.locator('button:has-text("I have saved them")').click(); await ph.waitForTimeout(400);
    ok(await ph.evaluate(() => S.route) === 'home', 'P167 phone: I have saved them does not open the organization');
    await ph.locator('[data-p167=settings]').click(); await ph.waitForTimeout(500);
    ok(/users? still needs? to\./.test(await app.innerText()), 'P167 phone: Settings does not say who still needs to');
    ok(!errs.length, 'P167 phone: page errors: ' + errs.join(' | '));
    await ph.close(); console.log('✓ P167');
  },
  /* P168: an administrator sends a user a link to set a new password, from the user's page; the link's own page */
  async P168(b) {
    const { p, done } = await open(b, 'users');
    const wait = (t = 500) => p.waitForTimeout(t);
    const more = async () => { await p.keyboard.press('Escape'); await p.locator('[data-testid=user-more]').click(); await wait(250); };
    const item = (t) => p.locator('[role=menu] [role=menuitem]', { hasText: t });
    /* a row opens the user's page; it is not offered on yourself */
    await p.locator('main [data-lr-item]:has-text("Amina Juma")').first().getByText('Amina Juma', { exact: true }).click(); await wait(900);   // the name: the row's middle may be its location link
    ok(await p.evaluate(() => G.route) === 'user', "P168: a row of Users does not open the user's page");
    await more();
    ok(await item('reset link').count() === 0 && await item('Remove from the organization').count() === 0, 'P168: Send a reset link (or Remove) is offered on yourself');
    /* Rehema: the action sits right before Remove, not red; the confirm says what happens; it sends; the status shows */
    await go(p, () => G.p168('page')); await more();
    const labels = await p.locator('[role=menu] [role=menuitem]').allInnerTexts();
    const iR = labels.findIndex(l => l.includes('Send a reset link')), iX = labels.findIndex(l => l.includes('Remove from the organization'));
    ok(iR > -1 && iX === iR + 1, 'P168: Send a reset link is not right before Remove from the organization: ' + labels.join(' | '));
    ok(!(await item('Send a reset link').getAttribute('class')).includes('text-destructive'), 'P168: Send a reset link is red');
    await item('Send a reset link').click(); await wait(400);
    const dlg = p.locator('[role=dialog]').last(); let txt = await dlg.innerText();
    ok(txt.includes('Send Rehema a link to set a new password?') && txt.includes('signed out on every device') && txt.includes("can't sign in") && txt.includes('works once, for 7 days') && txt.includes('rehema.mrema@kilimaretail.example'), 'P168: the confirm does not say what happens: ' + txt);
    ok(await dlg.locator('button:has-text("Cancel")').count() === 1 && (await dlg.locator('[data-testid=reset-send]').innerText()).trim() === 'Send the link', 'P168: the confirm lacks Cancel or Send the link');
    await dlg.locator('[data-testid=reset-send]').click(); await wait(400);
    ok((await p.locator('body').innerText()).includes('Rehema can set a new password from the email.'), 'P168: no toast says the link was sent');
    ok((await p.locator('[data-testid=user-status]').innerText()).includes('Waiting for a new password') && await p.locator('[data-testid=user-reset-sent]').count() === 1, "P168: the user's page does not say Waiting for a new password");
    await more(); ok(await item('Send the link again').count() === 1, 'P168: the action does not become Send the link again');
    await go(p, () => nav('users'));
    ok(await p.locator('main [data-lr-item]:has-text("Rehema Mrema") [data-testid=user-row-reset]').count() === 1, 'P168: the Users list does not show Waiting for a new password');
    /* the reasons it is disabled: a main role above yours (an Admin on the Owner), no email, not joined yet */
    for (const [k, why] of [['owner', 'is above yours'], ['noemail', 'has no email'], ['invited', 'has not joined yet']]) {
      await go(p, (k) => { if (k === 'invited') { G.p168('page'); const u = G.users().find(x => x.invited); G.userId = u.email + u.phone; } else G.p168(k); }, k); await more();
      const it = item('Send a reset link');
      ok(await it.count() === 1 && await it.isDisabled() && (await it.innerText()).includes(why), `P168: ${k}: Send a reset link is not disabled with "${why}"`);
    }
    /* while the Owner made it wait: Request to send a reset link, and a request is sent; nothing else changes */
    await go(p, () => G.p168('ask'));
    txt = await p.locator('[role=dialog]').last().innerText();
    ok(txt.includes('Request to send Rehema a reset link?') && txt.includes('waits for approval'), 'P168: the confirm does not ask for approval while it waits: ' + txt);
    await p.locator('[role=dialog] [data-testid=reset-send]').click(); await wait(400);
    await p.locator('[role=dialog] button:has-text("Send for approval")').click(); await wait(500);
    ok(await p.evaluate(() => { const r = G.openRequestFor('Users.forceResetPassword', { kind: 'user', id: G.userId }); const u = G.users().find(x => x.email + x.phone === G.userId); return !!r && !u.reset; }), 'P168: the request was not sent, or the link was sent at once');
    await more(); ok(await item('Request to send a reset link').count() === 1, 'P168: the action does not say Request to send a reset link while it waits');
    /* the link's page: the rules as they are met, then sign in; a used, expired or broken link says to ask the administrator */
    await go(p, () => G.p168('newpw'));
    const np = p.locator('[data-testid=newpw]');
    ok((await np.innerText()).includes('Set a new password') && await p.locator('aside nav, [data-testid=sidebar]').count() === 0, 'P168: the link does not open Set a new password outside the shell');
    await p.fill('#np1', 'kilima'); await wait(100);
    ok(await np.locator('[data-testid=newpw-rules] li.text-foreground').count() === 0, 'P168: a weak password shows the rules met');
    await p.fill('#np1', 'Kilima2026!'); await p.fill('#np2', 'Kilima2026!'); await wait(150);
    ok(await np.locator('[data-testid=newpw-rules] li.text-foreground').count() === 4, 'P168: the rules are not shown met as typed');
    await np.locator('button:has-text("Set the new password")').click(); await wait(900);
    ok(await p.evaluate(() => G.route) === 'login', 'P168: Set the new password does not lead to sign in');
    for (const [k, t] of [['used', 'already used'], ['expired', 'expired'], ['invalid', 'does not work']]) {
      await go(p, (k) => G.p168('newpw-' + k), k);
      const tx = await p.locator('[data-testid=newpw]').innerText();
      ok(tx.includes(t) && tx.includes('Ask your administrator for a new link.') && await p.locator('#np1').count() === 0, `P168: a ${k} link does not say so and who to ask`);
    }
    await done('P168');
    /* the phone: the button above Remove; not on yourself; disabled with why on the Owner for an Admin; the dialog sends; the status shows */
    const ph = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
    ph.on('pageerror', e => errs.push(e.message));
    await ph.goto('file://' + path.resolve(__dirname, '../../prototype-phone/index.html')); await ph.waitForTimeout(1500);
    const app = ph.locator('.app');
    const user = async (role, uid) => { await ph.evaluate(([r, u]) => { S.stack = ['users']; S.sheet = null; S.dialog = null; S.role = r; APPR.reset = false; S.uid = u; S.route = 'user'; }, [role, uid]); await ph.waitForTimeout(400); };
    await user('owner', 'u1');
    ok(await app.locator('[data-testid=user-reset]').count() === 0, 'P168 phone: Send a reset link is offered on yourself');
    await user('admin', 'u1');
    ok(await app.locator('[data-testid=user-reset]').isDisabled() && (await app.locator('[data-testid=user-reset-why]').innerText()).includes('is above yours'), 'P168 phone: Send a reset link is not disabled with why on the Owner for an Admin');
    await user('owner', 'u2');
    ok(await app.locator('[data-testid=user-reset]').count() === 1 && await app.locator('[data-testid=user-remove]').count() === 1, 'P168 phone: the user page lacks Send a reset link or Remove');
    await app.locator('[data-testid=user-reset]').click(); await ph.waitForTimeout(250);
    ok((await app.locator('[role=alertdialog]').innerText()).includes('signed out on every phone and browser'), 'P168 phone: the dialog does not say what happens');
    await app.locator('[role=alertdialog] button:has-text("Send the link")').click(); await ph.waitForTimeout(300);
    ok((await app.locator('[data-testid=user-status]').innerText()).includes('Waiting for a new password') && (await app.locator('[data-testid=user-reset]').innerText()).includes('Send the link again'), 'P168 phone: the status or Send the link again is missing after sending');
    ok(!errs.length, 'P168 phone: page errors: ' + errs.join(' | '));
    await ph.close(); console.log('✓ P168');
  },
  /* P187: Alerts is in the bar or a bell on Home, never both */
  async P187(b) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.resolve(__dirname, '../../prototype-phone/index.html')); await p.waitForTimeout(1500);
    const bar = p.locator('nav[aria-label=Main] button:has-text("Alerts")'), bell = p.locator('[data-testid=home-bell]');
    const at = async w => { await p.evaluate(w => { S.alertsAt = w; S.route = 'home'; }, w); await p.waitForTimeout(400); };
    ok(await bar.count() === 1 && await bell.count() === 0, 'P187: without a choice Alerts is not in the bar alone');
    await at('home'); ok(await bar.count() === 0 && await bell.count() === 1, 'P187: with the bell, Alerts is still in the bar or Home has no bell');
    ok(/^Alerts, \d+ unread$/.test(await bell.getAttribute('aria-label')), 'P187: the bell does not say how many are unread');
    await at('bar'); ok(await bar.count() === 1 && await bell.count() === 0, 'P187: back in the bar, the bell stays');
    await at('home'); await bell.click(); await p.waitForTimeout(500); ok(await p.evaluate(() => S.route) === 'alerts', 'P187: the bell does not open Alerts');
    ok(!errs.length, 'P187: page errors ' + errs.join('; ')); await p.close();
    console.log('✓ P187');
  },
  /* P169: create from a picker: the row (with the permission, the last arrow stop), the form on top with the name and the fixed
     fields, out of the link, Save picks it in the field that asked only, the form underneath untouched, the list behind refreshed,
     one level deep, a refusal keeps it open, a waiting create leaves the field; linkTo; and the phone's sheet */
  async P169(b) {
    const { p, done } = await open(b, 'locations');
    const dlg = p.locator('[data-testid=app-dialog]'), top = () => dlg.last(), panel = p.locator('[aria-label="Choose locations"]');
    const row = p.locator('[data-testid=picker-create]');
    const pick = async (n = 0) => { await dlg.nth(n).locator('[data-testid=parent-picker] [role=combobox]').click(); await p.waitForTimeout(500); };
    const type = async (t) => { await panel.locator('input').fill(t); await p.waitForTimeout(800); };
    await go(p, () => G.openForm('locations.create', {}));
    await p.locator('#nl-n').fill('Mbeya Branch');
    await pick();
    ok((await row.innerText()).trim() === 'New location', 'P169: with nothing typed the row does not say New location: ' + await row.innerText());
    await type('zone');
    const n = await panel.locator('[role=option]').count();
    ok(n > 0 && (await panel.locator('[role=option]').allInnerTexts()).every(t => /Zone|Organization/.test(t)), 'P169: a branch\'s parent picker lists more than zones and the organization');
    for (let i = 0; i < n; i++) await panel.locator('input').press('ArrowDown');
    ok(await row.getAttribute('data-active') === 'true', `P169: ${n} presses of ↓ from the first result do not reach the create row`);
    await panel.locator('input').press('ArrowUp'); await panel.locator('input').press('Enter'); await p.waitForTimeout(400);
    ok(await panel.count() === 0 && await dlg.count() === 1, 'P169: Enter on a result did not pick the result');
    await pick(); await type('Southern Highlands');
    ok((await row.innerText()).trim() === 'Create "Southern Highlands"', 'P169: with text typed the row does not say Create "…": ' + await row.innerText());
    await row.click(); await p.waitForTimeout(700);
    ok(await panel.count() === 0 && await dlg.count() === 2, 'P169: the row does not close the picker and open the form on top of the first');
    ok(await top().locator('#nl-n').inputValue() === 'Southern Highlands', 'P169: the typed name is not in the form on top');
    const tt = await top().innerText();
    ok(tt.includes('Zone') && await top().locator('[data-testid=locked-parent]').count() === 1 && await top().locator('[data-testid=parent-picker]').count() === 0, 'P169: the form on top does not lock Type Zone and the parent: ' + tt.slice(0, 200));
    ok(await top().locator('button:has-text("Open full page")').count() === 0 && await dlg.first().locator('button:has-text("Open full page")').count() === 1, 'P169: the form on top has Open full page, or the first form lost it');
    ok(await top().locator('button:has-text("Create and add another")').count() === 0, 'P169: the form on top offers Create and add another');
    const hash = decodeURIComponent(await p.evaluate(() => location.hash));
    ok(hash.includes('form=locations.create') && !hash.includes('Southern') && !hash.includes('lock[type]'), 'P169: the link does not hold the first form only: ' + hash);
    const save = () => top().locator('[data-testid=dialog-footer] button:has-text("Create location")').click();
    await top().locator('#nl-c').fill('NZ'); await save(); await p.waitForTimeout(500);
    ok(await dlg.count() === 2 && (await top().locator('[data-testid=form-error]').innerText()).includes('Another location has the code NZ'), 'P169: a refused save does not keep the form on top open with why');
    await top().locator('#nl-c').fill('SHZ'); await save(); await p.waitForTimeout(800);
    ok(await dlg.count() === 1, 'P169: Save did not close the form on top');
    ok((await dlg.first().locator('[data-testid=parent-picker] [role=combobox]').innerText()).includes('Southern Highlands'), 'P169: the new location was not picked in the field that asked');
    ok(await dlg.first().locator('#nl-n').inputValue() === 'Mbeya Branch', 'P169: the form underneath was reset or refreshed');
    const ch = await p.evaluate(() => G.changes()[0]); ok(ch && ch.module === 'Locations' && ch.change === 'created', 'P169: the create was not announced: ' + JSON.stringify(ch));
    ok((await p.locator('main').innerText()).includes('Southern Highlands'), 'P169: the Locations list behind does not show the new location without a Refresh');
    /* Close without saving: the field stays */
    await pick(); await type('Rukwa Zone'); await row.click(); await p.waitForTimeout(600);
    await top().locator('[data-testid=dialog-footer] button:has-text("Close")').click(); await p.waitForTimeout(600);
    ok(await dlg.count() === 1 && (await dlg.first().locator('[data-testid=parent-picker] [role=combobox]').innerText()).includes('Southern Highlands'), 'P169: closing the form on top without saving changed the field');
    /* one level deep: a warehouse (no filter) opens a form on top whose own picker has no row */
    await go(p, async () => { while (G.dialogs.length) await G.closeTopDialog(); G.openForm('locations.create', { prefill: { type: 'warehouse' } }); });
    await pick(); ok(await row.count() === 1, 'P169: a picker without filters has no create row'); await type('Iringa Store'); await row.click(); await p.waitForTimeout(600);
    await pick(1); ok(await panel.count() === 1 && await row.count() === 0, 'P169: the form on top offers a create row in its own picker');
    await panel.locator('[aria-label=Close]').click(); await p.waitForTimeout(300);
    /* waits for approval: the message, and the field stays */
    await go(p, () => G.p169('wait')); await p.waitForTimeout(2600);
    const before = await dlg.first().locator('[data-testid=parent-picker] [role=combobox]').innerText();
    await top().locator('#nl-c').fill('SHW'); await top().locator('[data-testid=dialog-footer] button:has-text("Request to create")').click(); await p.waitForTimeout(500);
    await p.locator('[role=dialog] button:has-text("Send for approval")').last().click(); await p.waitForTimeout(700);
    ok((await p.locator('body').innerText()).includes('can be picked once it is approved; the field stays as it was'), 'P169: a waiting create does not say the request was sent and the field stays');
    ok(await dlg.count() === 1 && await dlg.first().locator('[data-testid=parent-picker] [role=combobox]').innerText() === before, 'P169: a waiting create changed the field');
    /* only the field that asked picks it: two location pickers on one page */
    await go(p, async () => { while (G.dialogs.length) await G.closeTopDialog(); const t = (G.requestTypes() || []).find(x => x.action === 'Locations.create'); if (t) t.active = false; nav('design'); });
    await p.locator('main [role=tab]:has-text("Components")').first().click(); await p.waitForTimeout(900);
    const field = (l) => p.locator('main .grid', { has: p.locator(`span:text-is("${l}")`) }).filter({ has: p.locator('[role=combobox]') }).last().locator('[role=combobox]').first();
    await field('Parent location').scrollIntoViewIfNeeded(); await field('Parent location').click(); await p.waitForTimeout(500); await type('Ruvuma Branch'); await row.click(); await p.waitForTimeout(600);
    await top().locator('#nl-c').fill('RVM-01'); await save(); await p.waitForTimeout(800);
    ok((await field('Parent location').innerText()).includes('Ruvuma Branch') && !(await field('Locations').innerText()).includes('Ruvuma'), 'P169: the new location was picked by a picker that did not ask, or not by the one that did');
    /* no row without the permission, nor while viewing as someone */
    await go(p, () => { G.org.role = 'auditor'; }); await field('Parent location').click(); await p.waitForTimeout(500);
    ok(await panel.count() === 1 && await row.count() === 0, 'P169: the row shows without the create form\'s permission'); await panel.locator('[aria-label=Close]').click();
    await go(p, () => { G.org.role = 'owner'; G.viewAs = { email: 'rehema.mrema@kilimaretail.example', name: 'Rehema Mrema', role: 'editor', back: 'dashboard' }; });
    await field('Parent location').click(); await p.waitForTimeout(500); ok(await row.count() === 0, 'P169: the row shows while viewing as someone'); await panel.locator('[aria-label=Close]').click();
    await go(p, () => { G.viewAs = null; });
    /* linkTo builds P100's and P101's links */
    const links = await p.evaluate(() => [G.linkTo({ form: 'locations.create', lock: { parent: 'aru' } }), decodeURIComponent(G.linkTo({ record: 'Locations', id: 'aru', tab: 'users' }))]);
    ok(links[0].endsWith('/locations?form=locations.create&lock[parent]=aru') && links[1].endsWith('/locations?open=locations/ARU-01/users'), 'P169: linkTo does not give the ?form= and ?open= links: ' + links.join(' | '));
    await done('P169');
    /* the phone: Receive stock › From › Which supplier?: the row, New supplier on top with the name, Save picks it; a cashier has no row */
    const ph = await b.newPage({ viewport: { width: 1100, height: 900 } }); const errs = [];
    ph.on('pageerror', e => errs.push(e.message));
    await ph.goto('file://' + path.resolve(__dirname, '../../prototype-phone/index.html')); await ph.waitForTimeout(1500);
    const app = ph.locator('.app');
    const receive = async (role) => { await ph.evaluate((r) => { S.sheet = null; S.dialog = null; S.form = null; S.role = r; APPR.supplier = false; S.stack = ['deliveries']; S.route = 'receive'; }, role); await ph.waitForTimeout(400); await app.locator('[data-testid=rec-from]').click(); await ph.waitForTimeout(300); };
    await receive('owner'); await app.locator('[data-testid=sup-picker] input').fill('Mbeya traders'); await ph.waitForTimeout(200);
    ok((await app.locator('[data-testid=picker-create]').innerText()).trim() === 'Create "Mbeya traders"', 'P169 phone: the sheet lacks Create "…"');
    await app.locator('[data-testid=picker-create]').click(); await ph.waitForTimeout(300);
    ok(await app.locator('[data-testid=newsup-name]').inputValue() === 'Mbeya traders', 'P169 phone: New supplier does not have the typed name');
    await app.locator('[data-testid=newsup-save]').click(); await ph.waitForTimeout(400);
    ok((await app.locator('[data-testid=rec-from]').innerText()).includes('Mbeya traders'), 'P169 phone: Save did not pick the new supplier');
    await receive('cashier'); ok(await app.locator('[data-testid=picker-create]').count() === 0, 'P169 phone: a cashier sees the create row');
    ok(!errs.length, 'P169 phone: page errors: ' + errs.join(' | '));
    await ph.close(); console.log('✓ P169');
  },
  /* P115 (2.32.0): VAT beside the amount adds up; a business without VAT never shows the word */
  async P115(b) {
    const { p, done } = await open(b, 'design', { w: 1500 });
    const at = (id) => p.locator(`[data-testid=${id}]`); const num = (t) => +t.replace(/[^\d.]/g, '');
    await p.locator('main [role=tab]:has-text("Components")').first().click(); await p.waitForTimeout(900);
    await at('dl-beside').scrollIntoViewIfNeeded({ timeout: 4000 }).catch(() => {}); if (!await at('dl-beside').count()) { fail('P115: no VAT beside demo'); return done('P115'); }
    const tot = await at('dl-beside').locator('[data-doclines-totals] > div').evaluateAll(r => r.map(x => [...x.children].map(c => c.innerText.trim())));
    const T = Object.fromEntries(tot); const want = `${num(T['Total before VAT'])} + ${num(T.VAT)}`; const sum = (l) => l.reduce((a, n) => a + n, 0);
    ok(num(T.VAT) > 0 && num(T['Total before VAT']) + num(T.VAT) === num(T.Total), `P115: the totals do not add up: ${JSON.stringify(T)}`);
    const cards = await at('dl-beside').locator('[data-line]').allInnerTexts();   // narrow: a card per line
    const got = `${sum(cards.map(t => num(t.split('\n').find(x => /^[\d,]{4,}$/.test(x.trim())) || '0')))} + ${sum(cards.map(t => num((t.match(/VAT \d+%: ([\d,]+)/) || [])[1] || '0')))}`;
    ok(got === want, `P115: the cards say ${got}, the totals ${want}`);
    ok(cards[0].includes('4 reams') && cards[1].includes('1 pc ×'), 'P115: the unit does not follow the quantity');
    await at('dl-beside').evaluate(el => { el.style.cssText = 'position:fixed;left:0;top:80px;width:1100px;z-index:200;background:var(--background)'; }); await p.waitForTimeout(500);   // wide: columns
    const rows = await at('dl-beside').locator('[data-line]').evaluateAll(r => r.map(x => [...x.children].map(c => c.innerText.trim())));
    const wide = `${sum(rows.map(r => num(r[r.length - 3])))} + ${sum(rows.map(r => num(r[r.length - 2].split('\n')[0])))}`;
    ok(wide === want, `P115: the columns say ${wide}, the totals ${want}`);
    if (process.env.SHOT) await at('dl-beside').screenshot({ path: process.env.SHOT });
    await at('dl-beside').evaluate(el => { el.style.cssText = ''; });
    const nv = at('dl-novat'), body = async () => (await nv.locator('[data-doclines]').innerText()); ok(!/VAT/.test(await body()) && /Total/.test(await body()), 'P115: a document without VAT names VAT');
    await nv.locator('[aria-label="Edit line 1"]').click(); await p.waitForTimeout(500);
    const m = p.locator('[data-doclines-modal]'); ok(!/VAT/.test(await m.innerText()), 'P115: the line form of a document without VAT names VAT');
    await m.locator('button[type=submit]').click(); await p.waitForTimeout(500); ok(!/VAT/.test(await body()), 'P115: a saved line brought VAT back');
    await done('P115'); console.log('✓ P115');
  },
  /* P97 (2.31.0): a notification reaches one user, about what they may see; one list for the bell and the Inbox, counted */
  async P97(b) {
    const { p, done } = await open(b, 'notifications');
    const bell = async () => +(await p.locator('button[aria-label^="Notifications,"]').getAttribute('aria-label')).match(/\d+/)[0];
    const inbox = p.locator('[data-testid=inbox]'), dots = () => inbox.locator('[aria-label=Unread]').count();
    const n0 = await bell();
    ok(n0 > 0 && n0 === await dots(), `P97: the bell says ${n0} new, the Inbox shows ${await dots()} unread`);
    ok((await inbox.innerText()).includes('Rehema has not turned on two-step') && (await inbox.innerText()).includes('daily digest failed'), "P97: the owner's Inbox lacks a line about a user or the queue");
    await inbox.locator('button:has-text("two-step verification")').click(); await p.waitForTimeout(900);
    ok(await p.evaluate(() => G.route) === 'user' && await bell() === n0 - 1, "P97: a line does not open its record, or the count did not go down");
    await go(p, () => { G.org.role = 'editor'; nav('dashboard'); }); await go(p, () => nav('notifications'));
    const t = await inbox.innerText();
    ok(!t.includes('daily digest failed') && await bell() === await dots(), 'P97: a role without Queue.list sees the line about the queue, or the count is not the list\'s');
    await go(p, () => { G.org.role = 'owner'; });
    const own = await bell();
    await go(p, () => { G.viewAs = { email: 'rehema.mrema@kilimaretail.example', name: 'Rehema Mrema', role: 'editor', back: 'dashboard' }; nav('notifications'); });
    const v = await p.locator('main').innerText();
    ok(!v.includes('Your export is ready') && !v.includes('Rehema has not turned on'), "P97: viewing as a user shows the administrator's lines");
    if (await inbox.count()) await inbox.locator('button').first().click(); await p.waitForTimeout(500);
    await go(p, () => { G.viewAs = null; }); ok(await bell() === own, 'P97: viewing as a user changed the unread count');
    await done('P97'); console.log('✓ P97');
  },
  /* P100, P101 (2.31.0): the permission is asked before a form or a record opens, from a call or a link */
  async P101(b) {
    const { p, done } = await open(b, 'dashboard');
    const dlg = p.locator('[data-testid=app-dialog]');
    const says = async (fn, arg) => { await p.evaluate(fn, arg); await p.waitForTimeout(900); return await p.locator('body').innerText(); };
    const LOST = "We couldn't find that record";
    await says(() => G.openRecord('Roles', 'editor', 'perms')); ok(await dlg.count() === 1, 'P101: the owner cannot open a role in a dialog'); await go(p, () => G.closeTopDialog());
    await says(() => G.openForm('Locations', {})); ok(await dlg.count() === 1, 'P100: the owner cannot open the location form'); await go(p, () => G.closeTopDialog());
    ok((await says(() => G.openRecord('Roles', 'no-such-role'))).includes(LOST), 'P101: a record that does not exist is not said to be missing');
    /* a page being left does not judge the next page's tab; an invented tab is still told */
    await says(() => { location.hash = '/roles/editor?tab=perms'; }); await p.waitForTimeout(700);
    let seen = false; await p.evaluate(() => { location.hash = '/requests/RQ-2026-0013?tab=notifications'; });
    for (let i = 0; i < 12; i++) { await p.waitForTimeout(120); seen = seen || (await p.locator('body').innerText()).includes("You can't see"); }
    ok(!seen && await p.evaluate(() => G.route) === 'request', "P101: the page being left judged the next page's tab");
    ok((await says(() => { location.hash = '/roles/editor?tab=costs'; })).includes("You can't see costs"), 'P101: a tab that does not exist is not told');
    /* no permission: no dialog, and the same words whether or not the record exists */
    await go(p, () => { G.org.role = 'auditor'; nav('dashboard'); }); await p.waitForTimeout(4500);
    const real = await says(() => G.openRecord('Roles', 'editor', 'perms')), made = await says(() => G.openRecord('Roles', 'no-such-role'));
    ok(await dlg.count() === 0 && real.includes("You can't open roles") && !made.includes(LOST), 'P101: without the permission a record opens, or the words tell whether it exists');
    await says(() => G.openForm('Locations', {})); ok(await dlg.count() === 0, 'P100: the form opens without its permission');
    await says(() => { location.hash = '/reports?form=locations.create'; }); await p.waitForTimeout(700); ok(await dlg.count() === 0, 'P100: a link opens the form without its permission');
    await says(() => { location.hash = '/reports?open=roles/editor/perms'; }); await p.waitForTimeout(700); ok(await dlg.count() === 0, 'P101: a link opens the record dialog without the permission');
    /* outside the viewed user's locations = does not exist; and no form opens while viewing as someone */
    await go(p, () => { G.org.role = 'owner'; nav('dashboard'); }); await p.waitForTimeout(4500);
    await go(p, () => { G.viewAs = { email: 'rehema.mrema@kilimaretail.example', name: 'Rehema Mrema', role: 'editor', back: 'dashboard' }; });
    const far = await says(() => G.openRecord('Locations', 'aru')), none = await says(() => G.openRecord('Locations', 'no-such-location'));
    ok(await dlg.count() === 0 && far.includes(LOST) && none.includes(LOST), "P101: a location outside the viewed user's reach opens, or is not said like one that does not exist");
    await says(() => G.openRecord('Locations', 'mwz')); ok(await dlg.count() === 1, "P101: the viewed user's own location does not open"); await go(p, () => G.closeTopDialog());
    await says(() => G.openForm('Locations', {})); ok(await dlg.count() === 0, 'P100: a form opens while viewing as someone');
    await done('P101'); console.log('✓ P100, P101');
  },
  /* P174: a form declared as a page opens at its own address with its settings, keeps its draft, and stays a dialog from a picker */
  async P174(b) {
    const { p, done } = await open(b, 'invoices');
    const page = p.locator('[data-testid=form-page]'), dlg = p.locator('[data-testid=app-dialog]'), hash = () => p.evaluate(() => location.hash);
    await p.locator('[data-testid=new-invoice]').click(); await p.waitForTimeout(900);
    ok(await page.count() === 1 && await dlg.count() === 0 && (await hash()).startsWith('#/invoices/create'), 'P174: New does not open the page at /invoices/create, or a dialog shows: ' + await hash());
    ok(await p.evaluate(() => G.navRoute) === 'invoices', "P174: the page is not its module's entry in the menu");
    /* an incomplete save stays and says what is missing; leaving keeps the draft; Cancel goes back to the list */
    await p.locator('[data-testid=form-savebar] button:has-text("Create invoice")').click(); await p.waitForTimeout(500);
    ok(await page.count() === 1 && (await page.innerText()).includes('Choose a customer.'), 'P174: an incomplete save leaves the page or says nothing');
    await p.fill('#inv-note', 'Deliver on Monday'); await p.waitForTimeout(300);
    await p.locator('[data-testid=form-cancel]').click(); await p.waitForTimeout(900);
    ok(await p.evaluate(() => G.route) === 'invoices' && (await p.locator('body').innerText()).includes('Kept as a draft'), 'P174: Cancel does not go back to the list with the draft kept');
    await p.locator('[data-testid=new-invoice]').click(); await p.waitForTimeout(900);
    ok((await page.innerText()).includes('1 draft for this form'), 'P174: the kept draft is not offered on the page');
    /* a saved form is not a draft: nothing says it was kept, and no draft of it is offered next time */
    const sv = await open(b, 'invoices'), q = sv.p, qPage = q.locator('[data-testid=form-page]');
    await go(q, () => G.openForm('invoices.create', { lock: { who: 'Safari Lodge' }, prefill: { lines: [{ id: 'a1', item: 'c1', qty: 2, price: 1000, disc: 0, vat: 18 }] } })); await q.waitForTimeout(600);
    await q.fill('#inv-note', 'Saved, not a draft'); await q.locator('[data-testid=form-savebar] button:has-text("Create invoice")').click(); await q.waitForTimeout(900);
    const said = await q.locator('body').innerText();
    ok(said.includes('Invoice created') && !said.includes('Kept as a draft'), 'P174: a saved form is kept as a draft too: ' + said.includes('Invoice created'));
    await go(q, () => G.openForm('invoices.create')); await q.waitForTimeout(600); ok(!(await qPage.innerText()).includes('draft for this form'), 'P174: a saved form left a draft behind');
    await sv.done('P174 saved');
    /* the link: made by linkTo, opened with its settings, and written back whole; the ?form= shape opens the page too */
    const link = await p.evaluate(() => G.linkTo({ form: 'invoices.create', lock: { who: 'Safari Lodge' }, title: 'For the lodge' }));
    ok(link.includes('/invoices/create?lock[who]=Safari%20Lodge') && !link.includes('form='), 'P174: linkTo does not build the page address: ' + link);
    for (const h of [link.replace(/^\/[^/]+/, ''), '/invoices?form=invoices.create&lock[who]=Safari%20Lodge&ftitle=For%20the%20lodge']) {
      await go(p, () => nav('dashboard')); await p.evaluate((h) => { location.hash = h; }, h); await p.waitForTimeout(2300);
      const text = await page.count() ? await page.innerText() : '';
      ok(text.includes('For the lodge') && text.includes('Safari Lodge') && await page.locator('[aria-label=Customer]').count() === 0 && (await hash()).includes('/invoices/create?lock[who]=Safari%20Lodge'), 'P174: a link loses the form or its settings: ' + h + ' → ' + await hash());
    }
    /* from a picker it is a dialog, over the form in use */
    await go(p, () => G.openForm('locations.create', {})); await go(p, () => G.openForm('invoices.create', { after: 'pick' }));
    ok(await dlg.count() === 2, 'P174: from a picker the form is not a dialog on top');
    /* opened while a dialog is closing: that dialog finishes and the page opens (this used to hang the browser) */
    await go(p, () => { while (G.dialogs.length) G.dialogs.pop(); nav('invoices'); });
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.evaluate(() => { G.openForm('locations.create', {}); }); await p.waitForTimeout(600);
    const alive = await Promise.race([p.evaluate(async () => { G.closeTopDialog(); G.openForm('invoices.create'); await new Promise(r => setTimeout(r, 1200)); return G.route === 'form' && !G.dialogs.length; }), new Promise(r => setTimeout(() => r('hung'), 6000))]);
    ok(alive === true, 'P174: a page opened while a dialog closes: ' + alive);
    if (alive !== 'hung') await p.emulateMedia({ reducedMotion: 'reduce' });
    /* no form while viewing as someone */
    await go(p, () => { nav('invoices'); }); await go(p, () => { G.viewAs = { email: 'rehema.mrema@kilimaretail.example', name: 'Rehema Mrema', role: 'editor', back: 'dashboard' }; }); await go(p, () => G.openForm('invoices.create'));
    ok(await page.count() === 0, 'P174: the page opens while viewing as someone');
    await done('P174');
    const ph = await open(b, 'invoices', { w: 390, h: 800, phone: true, dark: true });
    await go(ph.p, () => G.openForm('invoices.create')); await ph.p.waitForTimeout(600);
    ok(await ph.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'P174: the page scrolls sideways at 390px');
    await ph.p.screenshot({ path: process.env.SHOT_DIR ? process.env.SHOT_DIR + '/p174-phone.png' : '/dev/null', type: 'png' }).catch(() => {});
    await ph.done('P174 phone'); console.log('✓ P174');
  },
  /* P175: a line picked from the product's own list, a discount as money, the product's own field; and entry rows */
  async P175(b) {
    const { p, done } = await open(b, 'design');
    const box = p.locator('[data-testid=dl-picked]'), form = p.locator('[data-doclines-modal]'), list = p.locator('[data-testid=catalog-pick]');
    await p.locator('main [role=tab]:has-text("Components")').first().click(); await box.waitFor({ timeout: 8000 });
    await box.locator('[data-doclines-add]').click(); await p.waitForTimeout(500);
    ok(await list.count() === 1 && await form.count() === 0, "P175: Add does not open the product's own list first");
    const rowsText = await list.innerText(); ok(rowsText.includes('On the document') && rowsText.includes('None in stock'), 'P175: the list does not say why a row cannot be chosen');
    const take = async () => { await list.locator('li:has-text("Stapler") button').click(); await form.waitFor(); await p.waitForTimeout(400); };
    await take(); ok((await form.innerText()).includes('STP-HD-100') && await form.locator('[role=combobox][aria-label=Item]').count() === 0, 'P175: the line form has no facts of the item chosen, or still asks for it');
    await form.locator('button:has-text("Back to the list")').click(); await p.waitForTimeout(500); ok(await list.count() === 1, 'P175: Back to the list does not return'); await take();
    const add = async () => { await form.locator('button[type=submit]').click(); await p.waitForTimeout(400); };
    await p.fill('#dl-qty', '7'); await add(); ok((await form.innerText()).includes('Only 6 available'), 'P175: a quantity over the limit is accepted');
    await p.fill('#dl-qty', '2'); await p.fill('#dl-disc', '60000'); await add(); ok((await form.innerText()).includes("between 0 and the line's amount"), 'P175: a discount above the line is accepted');
    await p.fill('#dl-disc', '5000'); await p.fill('#dl-text', 'For the workshop'); await add();
    ok(await form.count() === 0, 'P175: a right line is not added');
    /* 2 × 27,500 − 5,000 = 50,000 before VAT, 59,000 with it */
    const t = await box.innerText(); ok(t.includes('Stapler') && t.includes('59,000'), 'P175: the discount in money is not taken off once');
    await box.locator('button[aria-label^="View line 2, "]').click({ position: { x: 20, y: 8 } }); await form.waitFor(); await p.waitForTimeout(300);
    ok((await form.innerText()).includes('For the workshop'), "P175: the product's own field is not kept on the line"); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    const er = p.locator('[data-testid=entry-rows]'), n = () => er.locator('[data-entry-row]').count();
    ok(await n() === 1 && await er.locator('button[aria-label^="Remove"]').count() === 0, 'P175: entry rows do not start with one row that stays');
    await er.locator('[data-entry-add]').click(); await p.waitForTimeout(400);
    ok(await n() === 2 && await p.evaluate(() => { const r = document.querySelectorAll('[data-entry-row]')[1]; return r.contains(document.activeElement); }), 'P175: a new row does not take the focus');
    await er.locator('button[aria-label="Remove item 1"]').click(); await p.waitForTimeout(300); ok(await n() === 1, 'P175: a row is not removed');
    await done('P175'); console.log('✓ P175');
  },
  /* P171: a picture not taken yet shows the article's words for it, never a broken image; a taken one shows as before */
  async P171(b) {
    const { ctx, p, errs, done } = await open(b, 'help');
    await ctx.route('**/shots/restore-from-trash-1__*', r => r.fulfill({ status: 404, body: '' }));
    const article = async (id) => { await go(p, (id) => { G.helpId = id; nav('help-article'); }, id); await p.waitForTimeout(600); };
    await article('restore-from-trash');
    const fig = p.locator('[data-testid=help-article] .help-shot').first();
    ok(await fig.evaluate(f => f.classList.contains('coming')), 'P171: a missing picture does not show the placeholder');
    const said = await fig.evaluate(f => getComputedStyle(f, '::before').content);
    ok(said.includes('The picture for this step is coming.'), `P171: the placeholder says ${said}`);
    ok(!(await fig.locator('img').isVisible()), 'P171: the broken picture still shows');
    await article('export-a-list');
    const figs = p.locator('[data-testid=help-article] .help-shot');
    ok(await figs.count() === 2 && await figs.evaluateAll(fs => fs.every(f => !f.classList.contains('coming') && f.querySelector('img').naturalWidth > 0)), 'P171: a taken picture shows the placeholder or does not load');
    for (let i = errs.length - 1; i >= 0; i--) if (/status of 404/.test(errs[i])) errs.splice(i, 1);   // the picture taken away above
    await done('P171'); console.log('✓ P171');
  },
  /* P172: no arrow on a row, a press anywhere on it opens the record; a number is never broken over two lines and no action lies over it */
  async P172(b) {
    const { p, done } = await open(b, 'roles', { w: 1280 });
    ok(await p.evaluate(() => [...document.querySelectorAll('main [data-lr-item] > tr:first-child')].every(r => { const l = r.lastElementChild.lastElementChild; return !l || l.tagName.toLowerCase() !== 'svg'; })), 'P172: a row ends with an arrow');
    await p.locator('main [data-lr-item]').first().click({ position: { x: 700, y: 30 } }); await p.waitForTimeout(500);
    ok(await p.evaluate(() => G.view) === 'role', 'P172: a press in the middle of a row does not open the record');
    await go(p, () => G.p173('fit'));
    let n = 0; const bad = { broken: [], past: [], over: [] };
    for (const v of ['fit', 'cards', 'full']) { await setView(p, v); for (let w = 360; w <= 1480; w += 40) {
      await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(90); if (w < 640) await setView(p, v);
      const o = await p.evaluate((v) => {
        const out = { n: 0, broken: 0, past: 0, over: 0 }, card = document.querySelector('main [data-list-card]').getBoundingClientRect();
        for (const row of [...document.querySelectorAll('main [data-lr-item]')].slice(0, 8)) {
          const tw = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); let t;
          while ((t = tw.nextNode())) if (/^\d[\d,]{2,}$/.test(t.textContent.trim())) {
            const r = document.createRange(); r.selectNodeContents(t); const x = r.getBoundingClientRect(); out.n++;
            if (r.getClientRects().length > 1) out.broken++;
            if (v !== 'full' && x.right > card.right) out.past++;
            if (v !== 'full') for (const q of row.querySelectorAll('[data-stop] button')) { const y = q.getBoundingClientRect(); if (y.top < x.bottom - 0.5 && y.bottom > x.top + 0.5 && y.left < x.right && y.right > x.left) out.over++; }
          }
        }
        return out;
      }, v);
      n += o.n; for (const k of Object.keys(bad)) if (o[k]) bad[k].push(`${v} ${w}px`);
    } }
    ok(n > 500, `P172: only ${n} numbers were looked at`);
    ok(!bad.broken.length, `P172: a number is broken over two lines: ${bad.broken.join(', ')}`);
    ok(!bad.past.length, `P172: a number passes the card's edge: ${bad.past.join(', ')}`);
    ok(!bad.over.length, `P172: a row's button lies over a number: ${bad.over.join(', ')}`);
    await done('P172'); console.log('✓ P172');
  },
  /* P173: one list, three views; every column stays reachable; the user's view and columns are remembered; keyboard and widths */
  async P173(b) {
    const heads = (p) => p.locator('main thead th[scope=col]').allInnerTexts().then(a => a.map(x => x.trim()));
    const ALL = ['Number', 'Date', 'Status', 'Total', 'Balance', 'Due', 'Paid', 'VAT', 'Method', 'Location', 'Created by', 'Order', 'Note'];
    const { p, done } = await open(b, 'users', { w: 1280, h: 900 });
    await go(p, () => G.p173()); await p.waitForTimeout(300);
    ok(await p.locator('main [data-view-is=fit]').count() === 1, 'P173: a wide screen does not start on the fit table');
    const h = await p.evaluate(() => [...document.querySelectorAll('main [data-lr-item] > tr')].map(r => Math.round(r.getBoundingClientRect().height)));
    ok(h.every(x => x === 61 || x === 60), `P173: a comfortable row is not the list row's 61px (${[...new Set(h)]})`);
    /* fit: what does not fit is behind +N more, under the row, with its label; several rows can be open */
    const shown = await heads(p), n = +(await p.locator('main .lt-pill').first().innerText()).match(/\d+/)[0];
    ok(shown.length - 1 + n === ALL.length, `P173: ${shown.length - 1} columns shown and ${n} behind more, of ${ALL.length}`);
    await p.locator('main .lt-pill').nth(0).click(); await p.locator('main .lt-pill').nth(1).click();
    ok(await p.locator('main .lt-detail').count() === 2, 'P173: two rows cannot be open together');
    const under = await p.locator('main .lt-detail').first().locator('dt').allInnerTexts();
    ok([...shown, ...under].filter(x => ALL.includes(x)).length === ALL.length, `P173: a column is nowhere: ${ALL.filter(x => !shown.includes(x) && !under.includes(x))}`);
    /* the keyboard: the name opens the record; in batch mode the tick is a checkbox */
    await p.locator('main [data-lr-item] [role=link]').first().focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(200);
    ok(await p.getByText('Opens INV-2026-0148').count() > 0, 'P173: Enter on a name does not open the record');
    await fromMore(p, 'Select many rows');
    await p.locator('main [data-lr-item] [role=checkbox]').first().focus(); await p.keyboard.press('Space');
    ok(await p.locator('main [data-lr-item] [role=checkbox]').first().getAttribute('aria-checked') === 'true', 'P173: Space does not tick a row in batch mode');
    await p.locator('main').getByRole('button', { name: 'Done' }).first().click(); await p.waitForTimeout(200);
    /* a flag is beside the name in every view, never behind more (P168's "Waiting for a new password") */
    await go(p, () => G.p168('list'));
    for (const v of ['fit', 'full', 'cards']) { await setView(p, v); ok(await p.locator('main [data-lr-item]:has-text("Rehema Mrema") [data-testid=user-row-reset]').isVisible(), `P173: ${v}: a flag is not beside the name`); }
    await viewPanel(p);
    ok(await p.locator('[data-testid=columns-panel] li').count() > 2 && !/new password/i.test(await p.locator('[data-testid=columns-panel]').innerText()), 'P173: the Columns panel offers to hide a flag');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await setView(p, 'fit'); await go(p, () => { G.p168('page'); G.p173(); }); await p.waitForTimeout(300);
    /* full: every column; it scrolls inside its card and the name stays */
    await setView(p, 'full');
    ok((await heads(p)).length === ALL.length + 1, 'P173: the full table hides a column');
    const f = await p.evaluate(() => { const s = document.querySelector('main .lt-full'), id = () => document.querySelector('main td.lt-id').getBoundingClientRect().left, a = id(); s.scrollLeft = 400; const o = { moved: s.scrollLeft, stay: Math.abs(id() - a) < 1, sx: document.documentElement.scrollWidth - innerWidth }; s.scrollLeft = 0; return o; });
    ok(f.moved > 200 && f.stay && f.sx <= 0, `P173: the full table does not scroll inside its card with the name in place (${JSON.stringify(f)})`);
    /* the columns: hide one, order by drag and by button, compact; all remembered; Reset */
    await setView(p, 'fit'); await viewPanel(p);
    ok(await p.getByRole('checkbox', { name: 'Show Customer' }).isDisabled(), 'P173: the name can be hidden');
    await p.getByRole('checkbox', { name: 'Show Balance' }).click();
    const g = await p.locator('[data-col=due] [data-grip]').boundingBox(), t = await p.locator('[data-col=no]').boundingBox();
    await p.mouse.move(g.x + 9, g.y + 9); await p.mouse.down(); await p.mouse.move(g.x + 9, t.y + t.height + 20, { steps: 6 }); await p.mouse.move(g.x + 9, t.y + 12, { steps: 6 }); await p.mouse.up();
    await p.getByRole('button', { name: 'Move Status up' }).click();
    await p.getByRole('radio', { name: 'Compact' }).click(); await p.getByRole('button', { name: 'Done', exact: true }).last().click(); await p.waitForTimeout(400);
    const mine = await heads(p); ok(mine.slice(1, 5).join() === 'Due,Number,Status,Date' && !mine.includes('Balance'), `P173: the user's columns are not in their order (${mine})`);
    await p.locator('main .lt-arrow').nth(1).click();
    ok(!(await p.locator('main .lt-detail').innerText()).includes('Balance'), 'P173: a hidden column shows behind more');
    const ch = await p.evaluate(() => Math.max(...[...document.querySelectorAll('main [data-lr-item] > tr:first-child')].map(r => r.getBoundingClientRect().height)));
    ok(ch <= 31, `P173: a compact row is ${ch}px`);
    await p.reload(); await p.waitForTimeout(1500); await go(p, () => G.p173()); await p.waitForTimeout(300);
    ok((await heads(p)).join() === mine.join() && await p.locator('main .lt-compact').count() === 1, "P173: the user's columns are not remembered");
    await viewPanel(p); await p.getByRole('button', { name: 'Reset' }).click(); await p.getByRole('button', { name: 'Done', exact: true }).last().click(); await p.waitForTimeout(300);
    ok((await heads(p)).slice(1, 4).join() === 'Number,Date,Status', 'P173: Reset does not bring the columns back');
    /* the toolbar is one line on a computer and on the smallest phone; what is used now and then is in More, by name */
    for (const w of [360, 1280]) { await p.setViewportSize({ width: w, height: 900 });
      for (const r of ['users', 'roles', 'locations', 'permissions', 'invoices', 'trash', 'approvals']) { await go(p, (r) => nav(r), r); await p.waitForTimeout(200);
        const bar = await p.evaluate(() => { const t = document.querySelector('main [data-toolbar]'); if (!t) return null; const b = [...t.querySelectorAll('button')].filter(x => x.offsetWidth).map(x => x.getBoundingClientRect()); return { h: t.getBoundingClientRect().height, n: b.length, out: b.some(x => x.right > innerWidth), sx: document.documentElement.scrollWidth - innerWidth }; });
        ok(bar && bar.h <= 40 && bar.n <= 8 && !bar.out && bar.sx <= 0, `P173: ${r} at ${w}px: the toolbar is not one line (${JSON.stringify(bar)})`); } }
    await go(p, () => nav('users')); await p.locator('main [data-testid=list-more]').click(); await p.waitForTimeout(200);
    const inMore = (await p.getByRole('menuitem').allInnerTexts()).map(x => x.trim());
    ok(inMore.join() === 'Select many rows,Import from a file,Export,Copy link to this view', `P173: the More menu of Users holds ${inMore}`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    /* a plain list starts compact, until the user says otherwise */
    await go(p, () => nav('permissions'));
    ok(await p.locator('main .lt-compact').count() === 1, 'P173: Permissions does not start compact');
    await viewPanel(p); await p.getByRole('radio', { name: 'Comfortable' }).click(); await p.getByRole('button', { name: 'Done', exact: true }).last().click(); await p.waitForTimeout(300);
    ok(await p.locator('main .lt-roomy').count() === 1, 'P173: a list that starts compact cannot be made comfortable');
    /* one text size in a row: only badges, codes and the line under the name are smaller */
    for (const r of ['users', 'roles', 'locations', 'scheduled-tasks']) { await go(p, (r) => nav(r), r);
      const small = await p.evaluate(() => { const o = new Set(); document.querySelectorAll('main .lt-roomy td:not(.lt-id):not(.lt-act) .lt-text').forEach(c => { const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const e = w.currentNode.parentElement; if (w.currentNode.data.trim() && parseFloat(getComputedStyle(e).fontSize) < 14 && !e.closest('.rounded-full, .rounded-md, .font-mono, button, [role=combobox]')) o.add(w.currentNode.data.trim()); } }); return [...o].slice(0, 4); });
      ok(small.length === 0, `P173: ${r}: a value is smaller than its row (${small.join(' | ')})`); }
    /* widths: a list, a record page and the dashboard take the whole page (P180) */
    await p.setViewportSize({ width: 2400, height: 1000 });
    for (const [r, max] of [['users', 0], ['roles', 0], ['dashboard', 0], ['role', 0]]) {
      await go(p, (r) => { if (r === 'role') { nav('roles'); setTimeout(() => document.querySelector('main [data-lr-item] [role=link]').click(), 200); } else nav(r); }, r); await p.waitForTimeout(500);
      const w = await p.evaluate(() => { const m = document.querySelector('main'), e = m.querySelector('.mx-auto.grid, .mx-auto.w-full'); return { w: Math.round(e.getBoundingClientRect().width), all: m.clientWidth }; });
      ok(max ? w.w === max : w.w > w.all - 80, `P173: ${r} is ${w.w}px wide of ${w.all}`);
    }
    await done('P173');
    /* a phone starts on cards; its choice is its own; no page scrolls sideways in any view */
    for (const w of [360, 430]) {
      const { p, done } = await open(b, 'users', { w, h: 844, phone: true });
      await go(p, () => G.p173()); await p.waitForTimeout(300);
      ok(await p.locator('main .lc-card').count() > 5, `P173 ${w}px: a phone does not start on cards`);
      const c = await p.evaluate(() => { const [a, b] = [...document.querySelectorAll('main .lc-card')].map(e => e.getBoundingClientRect()); return { gap: b.top - a.bottom, pad: parseFloat(getComputedStyle(document.querySelector('main .lc-card')).paddingLeft), figs: new Set([...document.querySelectorAll('main [data-fig]')].map(e => Math.round(e.getBoundingClientRect().right))).size }; });
      ok(c.gap >= 8 && c.pad >= 12 && c.figs === 1, `P173 ${w}px: cards have no room, or their numbers do not line up (${JSON.stringify(c)})`);
      /* the status is on the name's line, a card has two labeled lines, and no email breaks inside a table row */
      await go(p, () => nav('users'));
      const k = await p.evaluate(() => { const c = document.querySelector('main .lc-card'), y = (e) => { const b = e.getBoundingClientRect(); return b.top + b.height / 2; }; return { h: Math.round(c.getBoundingClientRect().height), same: Math.abs(y(c.querySelector('.lc-status')) - y(c.querySelector('.lt-name'))) < 6, lines: c.querySelectorAll('.lc-lines > div').length }; });
      ok(k.lines === 2 && (w < 390 || (k.same && k.h <= 190)), `P173 ${w}px: a user's card is not short (${JSON.stringify(k)})`);
      await setView(p, 'fit'); const fh = await p.evaluate(() => [...document.querySelectorAll('main [data-lr-item] > tr:first-child')].map(r => Math.round(r.getBoundingClientRect().height)));
      ok(fh.every(x => x <= 61), `P173 ${w}px: a user's row is higher than one line and its button (${fh})`);
      for (const v of ['fit', 'full', 'cards']) for (const r of ['users', 'locations', 'approvals', 'scheduled-tasks', 'trash', 'queue', 'my-jobs', 'forms']) {
        await go(p, (r) => nav(r), r); await setView(p, v);
        const sx = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        ok(sx <= 0, `P173 ${w}px: ${r} ${v} scrolls the page sideways by ${sx}px`);
      }
      await done('P173 ' + w);
    }
    /* a card says the line under the name once: it was also a labeled row on a phone */
    const c = await open(b, 'invoices', { w: 390, h: 844, phone: true }), card = c.p.locator('main [data-view-is=cards] [data-lr-item]').first();
    if (await card.locator('.lc-more').count()) await card.locator('.lc-more').click(); await c.p.waitForTimeout(200);
    const once = await card.evaluate(e => ({ under: e.querySelector('.lc-top + p').textContent.trim(), rows: [...e.querySelectorAll('dd')].map(x => x.textContent.trim()) }));
    ok(once.under && once.rows.length > 2 && !once.rows.includes(once.under), 'P173: a card on a phone says the line under the name twice: ' + once.under); await c.done('P173 card');
    console.log('✓ P173');
  },
  /* P176: numbers typed with commas, a barcode scanned into a quantity, and a long figure in its tile */
  async P181(b) {
    const LINE = '<svg viewBox="0 0 60 20" fill="none" stroke="currentColor"><path d="M-400 19H1L30 1L59 19H500"/></svg>', WIDE = '<svg viewBox="0 0 60 20" fill="none" stroke="currentColor" stroke-width="3"><path d="M2 18L30 2L58 18"/></svg>';
    const set = (o) => (h) => h.replace("line: null,", "line: { foot: '" + LINE + "', fill: '" + LINE + "' },").replace("wideLogo: null,", "wideLogo: '" + WIDE + "',").replace("layout: 'right',", "layout: '" + o.layout + "',").replace("ground: 'brand',", "ground: '" + (o.ground || 'brand') + "',").replace("subtitle: null,", "subtitle: 'Claims and policies',");
    const form = (p) => p.locator('#li-id'), at = async (l) => l.evaluate(e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, mid: (r.left + r.right) / 2 / innerWidth }; });
    const s0 = await open(b, 'login'); ok(await s0.p.locator('aside.brand-panel').isVisible() && (await at(form(s0.p))).mid > .6, 'P181: without settings sign-in is not the panel with the form on its right');
    ok((await s0.p.locator('aside.brand-panel').innerText()).includes('Bootbox') && await s0.p.locator('[data-testid=wide-logo], [data-testid=signin-line]').count() === 0, 'P181: without settings the mark and the name are not there, or a line is'); await s0.done('P181');
    await Promise.all([['left', (x) => x < .4, 1], ['center', (x) => Math.abs(x - .5) < .02, 0], ['card', (x) => Math.abs(x - .5) < .02, 0]].map(async ([layout, right, panel]) => {
      const { p, done } = await open(b, 'login', { html: set({ layout }) });
      ok(right((await at(form(p))).mid) && await p.locator('aside.brand-panel').count() === panel, 'P181: ' + layout + ' does not put the form where it says');
      ok(await p.locator('[data-testid=wide-logo]:visible').count() >= 1, 'P181: ' + layout + ' has no wide logo');
      if (!panel) { const line = await at(p.locator('[data-testid=signin-line]:visible')), last = await at(p.locator('main form')); ok(line.t >= last.b - 1, 'P181: ' + layout + ': the line crosses the form'); }
      for (const v of ['twofa', 'forgot', 'orgpick']) { await go(p, (v) => { G.route = v; }, v); ok(await p.locator('aside.brand-panel').count() === panel, 'P181: ' + v + ' does not follow ' + layout); }
      await done('P181 ' + layout); }));
    /* readable on any brand color, in both themes */
    await Promise.all([false, true].map(async (dark) => { const { p, done } = await open(b, 'login', { dark, html: set({ layout: 'center' }) });
      for (const c of ['#4338ca', '#facc15', '#111827', '#f97316']) { await p.evaluate((c) => { applyAccent(c); }, c); await p.waitForTimeout(150);
        const low = await p.evaluate(() => { const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); }, lum = (x) => { const [r, g, b] = x.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
          const ground = lum(rgb(getComputedStyle(document.querySelector('.si-ink')).backgroundColor)); return Math.min(...[...document.querySelectorAll('main h1, main label, main p')].filter(e => e.offsetParent).map(e => { const t = lum(rgb(getComputedStyle(e).color)); return (Math.max(t, ground) + .05) / (Math.min(t, ground) + .05); })); });
        ok(low >= 4.5, 'P181: words on ' + c + (dark ? ' in dark' : '') + ' reach only ' + low.toFixed(2)); }
      await done('P181 colors'); }));
    /* the password's key: beside Show password, over neither it nor the words; and what is tried stays */
    { const { p, done } = await open(b, 'login', { html: set({ layout: 'center' }) }), k = await at(p.locator('[data-testid=pw-key]')), eye = await at(p.locator('button[aria-label*="password" i]').first()), pad = await p.locator('#li-pw').evaluate(e => e.getBoundingClientRect().right - parseFloat(getComputedStyle(e).paddingRight));
      ok(k.r <= eye.l + 8 && k.l >= pad - 1, 'P181: the key covers Show password or what is typed');
      await p.getByRole('button', { name: 'Screens' }).click(); await p.locator('[data-testid=look-open]').click(); await p.locator('[data-testid=look]').getByRole('radio', { name: 'Plain' }).click(); await p.waitForTimeout(300);
      await p.reload(); await p.waitForTimeout(1500); ok(await p.locator('[data-ground=plain]').count() === 1, 'P181: what was tried is gone after a reload'); await done('P181 tried'); }
    console.log('✓ P181');
  },
  async P179(b) {
    const set = (h) => h.replace("subtitle: null,", "subtitle: 'Claims and policies',").replace("listView: null,", "listView: 'full',").replace("domain: 'bootbox.uzasystems.com'", "domain: 'claims.example.com'");
    const line = (p) => p.locator('aside [data-testid=brand-subtitle]');
    { const { p, done } = await open(b, 'users'); ok(await line(p).count() === 0, 'P179: a line under the name without one set');
      ok(await p.locator('main [data-view-is=fit]').count() === 1, 'P179: without a product view a list does not start on Fit'); await done('P179'); }
    { const { p, done } = await open(b, 'users', { html: set });
      ok(await line(p).innerText() === 'Claims and policies', 'P179: the line under the name is not the product\'s');
      ok(await p.locator('aside > div').first().evaluate(e => Math.round(e.getBoundingClientRect().height)) === 56, 'P179: the line makes the sidebar\'s header taller');
      ok(await p.locator('main [data-view-is=full]').count() === 1, 'P179: a list does not start in the product\'s view');
      await setView(p, 'fit'); await go(p, () => { G.route = 'roles'; }); await go(p, () => { G.route = 'users'; });
      ok(await p.locator('main [data-view-is=fit]').count() === 1, 'P179: the user\'s own view does not win');
      await go(p, () => { G.route = 'settings'; }); const text = await p.locator('main').innerText();
      ok(text.includes('claims.example.com/') && !text.includes('bootbox.uzasystems.com'), 'P179: Settings does not show the product\'s web address');
      await done('P179'); }
    { const { p, done } = await open(b, 'users', { w: 390, h: 844, phone: true, html: set });
      ok(await p.locator('main [data-view-is=cards]').count() === 1, 'P179: a phone does not start on Cards'); await done('P179 phone'); }
    console.log('✓ P179');
  },
  /* moving between pages, one scrollbar, whole width */
  async P180(b) {
    const full = (h) => h.replace("listView: null,", "listView: 'full',");
    for (const [w, h] of [[1280, 900], [1950, 820]]) { const at = 'P180 ' + w; const { p, done } = await open(b, 'users', { w, h, html: full });
      await p.evaluate(() => { G.curtainOn = true; });
      const scrolls = () => p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      ok(await scrolls() <= 0, at + ': the page of a full table scrolls beside its rows');
      const said = await p.evaluate(async () => { G.route = 'roles'; await Vue.nextTick(); await new Promise(r => setTimeout(r, 60)); return [G.view, G.curtain, G.veil]; });
      ok(said.join() === 'roles,idle,false', at + ': a page change waits or plays the curtain: ' + said);
      await p.evaluate(() => { G.slowPage = true; G.route = 'users'; }); await p.waitForTimeout(500);
      const veil = p.locator('[data-testid=page-veil]'); ok(await veil.count() === 1 && (await veil.innerText()).includes('Opening Users'), at + ': a slow page shows no veil');
      ok(await p.evaluate(() => { const a = document.querySelector('aside nav button, aside button'), r = a.getBoundingClientRect(); return !document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).closest('[data-testid=page-veil]'); }), at + ': the veil covers the menu');
      await p.waitForTimeout(1300); ok(await veil.count() === 0 && await p.evaluate(() => G.view) === 'users', at + ': the veil stays');
      await p.evaluate(() => { G.slowPage = false; G.route = 'dashboard'; }); await p.waitForTimeout(500);
      ok(await p.evaluate(() => { const m = document.querySelector('main'), s = getComputedStyle(m), g = document.querySelector('[data-page-body] .grid'); return m.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) - g.getBoundingClientRect().width; }) < 2, at + ': the dashboard does not take the whole width');
      await p.evaluate(() => { G.route = 'login'; }); await p.waitForTimeout(100); ok(await p.evaluate(() => G.curtain) !== 'idle' || await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), at + ': no curtain out of the app');
      await done(at); }
    { const { p, done } = await open(b, 'users', { w: 1280, h: 420, html: full }); ok(await p.locator('main .lt-full').first().evaluate(e => e.clientHeight) >= 270, 'P180: a low window leaves no room for rows'); await done('P180 low'); }
    console.log('✓ P180');
  },
  async P177(b) {
    for (const o of [{}, { w: 390, h: 844, phone: true, dark: true }]) {
      const { p, done } = await open(b, 'design', o), at = o.w ? 'P177 phone' : 'P177';
      await p.locator('main [role=tab]:has-text("Components")').first().click(); const sale = p.locator('[data-testid=dl-picked]'), form = p.locator('[data-doclines-modal]'); await sale.waitFor({ timeout: 8000 });
      await sale.locator('[data-doclines-add]').click(); await p.waitForTimeout(500); await p.locator('[data-testid=catalog-pick] li:has-text("Stapler") button').click(); await form.waitFor(); await p.waitForTimeout(400);
      await p.fill('#dl-qty', '2'); await p.fill('#dl-price', '1,250,000.50'); await form.locator('button[type=submit]').click(); await p.waitForTimeout(400);
      const line = sale.locator('[data-line]').last(), text = await line.innerText();
      ok(text.includes('1,250,000.50') && text.includes('2,950,001.18'), at + ': a line does not show its cents: ' + text.replace(/\s+/g, ' '));
      ok(/(^|[^\d.,])\d{1,3}(,\d{3})*(?![\d.,])/.test(await sale.locator('[data-line]').first().innerText()), at + ': a whole amount got decimals');
      if (o.w) { await line.locator('p').first().evaluate(e => { e.textContent = 'A very long item name with its size, its color and its maker '.repeat(3); }); await p.waitForTimeout(200);
        ok(await line.evaluate(e => { const r = e.getBoundingClientRect(), a = [...e.querySelectorAll('span')].find(x => x.textContent.trim() === '2,950,001.18').getBoundingClientRect(); return a.right <= r.right && r.right <= innerWidth; }), at + ': a long name pushes the amount off the screen'); }
      await done(at);
    }
    console.log('✓ P177');
  },
  async P176(b) {
    for (const o of [{}, { w: 390, h: 844, phone: true, dark: true }]) {
      const { p, done } = await open(b, 'design', o), at = o.w ? 'P176 phone' : 'P176';
      const box = p.locator('[data-testid=dl-picked]'), form = p.locator('[data-doclines-modal]'), num = p.locator('#num-demo'), demo = p.locator('[data-testid=number-demo]');
      await p.locator('main [role=tab]:has-text("Components")').first().click(); await box.waitFor({ timeout: 8000 });
      await num.click(); await p.keyboard.type('1234'); await num.evaluate(e => e.setSelectionRange(3, 3)); await p.keyboard.type('9');
      ok(await num.inputValue() === '12,934', at + ': a digit in the middle is not kept where it was typed: ' + await num.inputValue()); await p.keyboard.type('8'); ok(await num.inputValue() === '129,834', at + ': the caret moved: ' + await num.inputValue());
      await num.press('Tab'); ok((await demo.innerText()).includes('Saved as 129834'), at + ': the value holds commas');
      await num.click(); await p.keyboard.type('6200344100000'); await num.press('Tab'); await p.waitForTimeout(200);
      ok(await num.inputValue() === '129,834' && (await demo.innerText()).includes('That is a barcode'), at + ': a refused number is kept, or nothing says why');
      await num.fill('999,999,999.25'); await num.press('Tab'); await p.waitForTimeout(200); ok(!(await demo.innerText()).includes('That is a barcode'), at + ': the words stay after a right number');
      ok(await demo.locator('input').last().evaluate(e => e.scrollWidth <= e.clientWidth), at + ': a long number is cut in the stepper');
      const long = await p.locator('[data-testid=kpi-long] [data-fit]').evaluate(e => { const r = e.getBoundingClientRect(), t = e.closest('[data-testid=kpi-long]').getBoundingClientRect(); return { in: r.right <= t.right - 13 && r.height < 40, text: e.textContent }; });
      ok(long.in && long.text === '128,450,000,000', at + ': a long figure leaves its tile or is not whole');
      const sale = p.locator('[data-testid=dl-picked]'); await sale.locator('[data-doclines-add]').click(); await p.waitForTimeout(500); await p.locator('[data-testid=catalog-pick] li:has-text("Stapler") button').click(); await form.waitFor(); await p.waitForTimeout(400);
      await p.fill('#dl-qty', '2'); await p.fill('#dl-price', '1,250,000.50'); ok(await p.inputValue('#dl-price') === '1,250,000.50', at + ': a price with commas is changed');
      await form.locator('button[type=submit]').click(); await p.waitForTimeout(400); ok(await form.count() === 0 && (await sale.innerText()).includes('2,950,001'), at + ': a line typed with commas is refused or has another total');
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), at + ': the page scrolls sideways'); await done(at);
    }
    /* the phone's quantity sheet: 2.5 was read as 25 */
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }), ph = await ctx.newPage(), errs = []; ph.on('pageerror', e => errs.push(e.message));
    await ph.goto('file://' + path.resolve(__dirname, '../../prototype-phone/index.html')); await ph.waitForTimeout(1500);
    const typed = async (parts, keys) => {
      await ph.evaluate((parts) => { S.sheet = null; DOC.qtyId = null; const it = PRODUCTS.find(x => x.stock > 20); it.parts = parts; it.stock = 20000; window.__it = it.id; S.route = 'neworder'; }, parts); await ph.waitForTimeout(300);
      await ph.evaluate(() => { DOC.qtyId = window.__it; S.sheet = 'qty'; }); const el = ph.locator('input[aria-label=Quantity]'); await el.waitFor({ timeout: 5000 }); await el.fill(''); await el.pressSequentially(keys); const shown = await el.inputValue();
      await ph.locator('button:has-text("Add ·"), button:has-text("Update ·")').last().click(); await ph.waitForTimeout(300); return shown + ' = ' + await ph.evaluate(() => docQty(window.__it));
    };
    for (const [parts, keys, want] of [[false, '2.5', '2. = 2'], [true, '2.5', '2.5 = 2.5'], [true, '2.05', '2.05 = 2.05'], [false, '12500', '12,500 = 12500'], [true, '1,250.75', '1,250.75 = 1250.75']]) { const got = await typed(parts, keys); ok(got === want, `P176 phone app: ${keys} typed ${parts ? 'for an item sold in parts' : 'for a whole item'} gives ${got}, not ${want}`); }
    ok(!errs.length, 'P176 phone app: ' + errs[0]); await ctx.close();
    console.log('✓ P176');
  },
};

(async () => {
  const b = await chromium.launch();
  for (const [k, t] of Object.entries(TESTS)) if (!ONLY.length || ONLY.includes(k)) { try { await t(b); } catch (e) { fail(`${k}: ${e.message.split('\n')[0]}`); } }
  await b.close();
  console.log(`${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
