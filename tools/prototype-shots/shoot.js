/*
 * Screenshots of the design prototype — the visual source of truth.
 *
 *   npm install && npm run shots                 # every screen + key states into ../../docs/design/screenshots
 *   node shoot.js --out out --only forms,roles   # a subset, somewhere else
 *   SHOT_WORKERS=4 npm run shots                 # shots run side by side (default: from free memory and CPUs)
 *
 * The prototype loads Vue, lucide and the Tailwind play CDN from the internet. This script serves them
 * from node_modules and a locally compiled Tailwind file instead, so it works offline and is deterministic.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const os = require('os');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i > -1 ? args[i + 1] : d; };
const L = require('./layout');
const OUT = opt('out') ? path.resolve(opt('out')) : L.SHOTS;
const ONLY = (opt('only', '') || '').split(',').filter(Boolean);
const { routeProto } = require('./serve');   // Vue, lucide, Highcharts, Geist and Tailwind from node_modules (offline)

const COMBOS = {
  'desktop-light': { viewport: { width: 1280, height: 900 }, colorScheme: 'light' },
  'desktop-dark': { viewport: { width: 1280, height: 900 }, colorScheme: 'dark' },
  'phone-light': { viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  'phone-dark': { viewport: { width: 390, height: 844 }, colorScheme: 'dark' },
};
const ALL = Object.keys(COMBOS);
const KEY = ['desktop-light', 'phone-dark'];

const row = (name) => `main [role=link]:visible:has-text("${name}")`;   // P40: ListRows rows are links at every width
const scen = async (p, label) => { await p.click('button:has-text("Prototype states")'); await p.waitForTimeout(300); await p.locator('[role=dialog] button:has-text("' + label + '")').first().click(); };
const tab = (p, label) => p.locator(`main [role=tab]:has-text("${label}")`).first().click();

/* Every screen in the prototype (ScreensPill). `full` = full-page capture. */
const SCREENS = [
  ['login', 'Sign in'], ['twofa', 'Two-step verification'], ['tworeq', 'Two-step required: set up before going on (P167)'], ['newpw', 'Set a new password, from the link an administrator sent (P168)'], ['orgpick', 'Choose organization'],
  ['dashboard', 'Dashboard', { full: true }], ['forms', 'Forms list', { full: true }], ['templates', 'Templates', { full: true }],
  ['users', 'Users', { full: true }], ['user', 'User page (Rehema)', { full: true }], ['roles', 'Roles list', { full: true }], ['role', 'Role details (Editor)', { full: true }],
  ['locations', 'Locations list', { full: true }], ['location', 'Location details (Arusha)', { full: true }],
  ['approvals', 'Approvals inbox', { full: true }], ['request-types', 'Approval workflows', { full: true }],
  ['delegations', 'Delegations', { full: true }], ['media', 'Media library', { full: true }], ['settings', 'Settings', { full: true }],
  ['logs', 'Logs (activity, sign-ins, errors, requests)', { full: true }], ['queue', 'Queue', { full: true }], ['scheduled-tasks', 'Scheduled tasks', { full: true }],
  ['trash', 'Trash', { full: true }], ['notifications', 'Notifications (inbox, settings, rules, announcements)', { full: true }], ['permissions', 'Permissions', { full: true }],
  ['help', 'Help and guides', { full: true }], ['help-article', 'Help: an article with marked pictures', { full: true }],
  ['reports', 'Reports', { full: true }], ['report', 'Report: Sales lines (table and chart)', { full: true }],
  ['my-jobs', 'My exports and reports', { full: true }], ['job', 'Job page (a ready export)', { full: true }],
  ['menus', 'Menu management', { full: true }], ['design', 'Design system (tokens, components, rules)', { full: true }],
  ['builder', 'Form builder'], ['responses', 'Results and responses', { full: true }], ['respondent', 'Respondent (live form)'],
].map(([route, title, o = {}]) => ({ name: route, route, title, combos: ALL, ...o }));

/* Key interaction states. Selectors match the prototype markup. */
const STATES = [
  { name: 'forms--filters-dialog', route: 'forms', title: 'List filters (simple/advanced)', run: async p => { await p.click('main [data-testid=filter-trigger-btn]'); } },
  { name: 'dashboard--global-search', route: 'dashboard', title: 'Global search results', run: async (p, c) => { if (c.startsWith('phone')) { await p.click('header button[aria-label="Search everything"]'); } else { await p.click('header input'); } await p.keyboard.type('ar'); } },
  { name: 'roles--zone-manager-overview', route: 'roles', title: 'Role details overview', run: async p => { await p.locator(row('Zone manager')).first().click(); } },
  { name: 'role--save-bar', route: 'roles', title: 'Staged permission edits + save bar (D42)', run: async p => { await p.locator(row('Zone manager')).first().click(); await p.waitForTimeout(1100); await tab(p, 'Permissions'); await p.waitForTimeout(300); await p.locator('main li:has-text("Forms.delete") [role=checkbox]').first().click(); } },
  { name: 'role--leave-guard', route: 'roles', title: 'Leave without saving dialog', run: async p => { await p.locator(row('Zone manager')).first().click(); await p.waitForTimeout(1100); await tab(p, 'Permissions'); await p.waitForTimeout(300); await p.locator('main li:has-text("Forms.delete") [role=checkbox]').first().click(); await p.locator('nav[aria-label=Breadcrumb] button').first().click(); } },
  { name: 'settings--statuses', route: 'settings', title: 'Settings › Statuses: rename, translate, recolor and reorder a workflow\'s statuses (P47)', combos: ['desktop-light', 'phone-dark'], run: async p => { await p.locator('[role=tab]:visible:has-text("Statuses")').first().click(); } },
  { name: 'settings--custom-accent', route: 'settings', title: 'Brand color: a custom color, adjusted for readability, with the light and dark preview (P46)', combos: ['desktop-light', 'desktop-dark', 'phone-light'], run: async p => { await p.click('main [aria-label="Custom color"]'); await p.fill('#w-acc-hex', '#ffd400'); await p.locator('main h3:has-text("Brand color")').scrollIntoViewIfNeeded(); } },
  { name: 'tworeq--codes', route: 'tworeq', title: 'Two-step required: the recovery codes, then on into the organization (P167)', combos: ['desktop-light', 'phone-dark'], run: async p => { for (const [i, d] of [...'123456'].entries()) await p.locator('[data-testid=tworeq] input').nth(i).fill(d); await p.click('button:has-text("Turn on")'); await p.waitForTimeout(800); } },
  /* P168: an administrator sends a user a link to set a new password; the link's page */
  ...[['users--reset-waiting', 'users', 'list', 'Users: a user waiting for a new password (P168)', KEY],
    ['user--more', 'user', 'page', 'More actions: Send a reset link before Remove from the organization (P168)', ['desktop-light', 'desktop-dark'], true],
    ['user--reset-confirm', 'user', 'confirm', 'Send a reset link: the confirm (P168)', ALL],
    ['user--reset-sent', 'user', 'sent', 'Waiting for a new password, Send the link again (P168)', ['desktop-light', 'desktop-dark', 'phone-dark'], true],
    ['user--reset-owner', 'user', 'owner', 'The Owner, as an Admin: Send a reset link disabled with why (P168)', ['desktop-light', 'desktop-dark'], true],
    ['user--reset-noemail', 'user', 'noemail', 'No email: Send a reset link disabled with why (P168)', ['desktop-light'], true],
    ['user--reset-ask', 'user', 'ask', 'Request to send a reset link, approval on (P168, P161)', KEY],
    ['newpw--used', 'newpw', 'newpw-used', 'Set a new password: the link was already used (P168)', KEY],
    ['newpw--expired', 'newpw', 'newpw-expired', 'Set a new password: the link has expired (P168)', KEY],
    ['newpw--invalid', 'newpw', 'newpw-invalid', 'Set a new password: the link does not work (P168)', KEY]]
    .map(([name, route, k, title, combos, menu]) => ({ name, route, title, combos, run: async p => { await p.evaluate(k => { G.curtainOn = false; G.p168(k); }, k); await p.waitForTimeout(1200); if (menu) { await p.click('[data-testid=user-more]'); await p.waitForTimeout(300); } } })),
  { name: 'settings--security', route: 'settings', title: 'Settings › Security: Require two-step verification, and how many users still need to (P167)', combos: ['desktop-light', 'phone-dark'], run: async p => { await p.locator('[role=tab]:visible:has-text("Security")').first().click(); } },
  { name: 'location--users', route: 'location', title: 'Location users tab', run: async p => { await tab(p, 'Users'); } },
  { name: 'location--users-scoped', route: 'location', title: 'Location users tab as a scoped list card: own search + quick tab in the link (P39)', run: async p => { await tab(p, 'Users'); await p.waitForTimeout(500); await p.locator('main section[data-list-card] [role=tab]:has-text("Here")').click(); await p.fill('main input[aria-label="Search users or roles"]', 'a'); } },
  { name: 'users--import-map', route: 'users', title: 'Import wizard: Map, columns matched by label or key (P152)', combos: ['desktop-light', 'phone-dark'], run: async p => { await p.click('main [data-testid=list-more]'); await p.click('[role=menuitem]:has-text("Import")'); await p.waitForTimeout(400); await p.click('[data-testid=import-example]'); await p.waitForTimeout(200); await p.click('[data-testid=dialog-footer] button:has-text("Next")'); } },
  { name: 'users--import-check', route: 'users', title: 'Import wizard: Check, a dry run with its two choices (P152)', combos: ['desktop-light', 'phone-dark'], run: async p => { await p.click('main [data-testid=list-more]'); await p.click('[role=menuitem]:has-text("Import")'); await p.waitForTimeout(400); await p.click('[data-testid=import-example]'); await p.waitForTimeout(200); for (let i = 0; i < 3; i++) { await p.click('[data-testid=dialog-footer] button:has-text("Next")'); await p.waitForTimeout(300); } } },
  { name: 'job--import', route: 'job', title: 'Job page of an import that skipped rows: counts, the rows with why, Download these rows (P152)', full: true, combos: ['desktop-light', 'phone-dark'], run: async p => { await p.evaluate(() => { G.jobId = 'jr40'; nav('job'); }); } },
  { name: 'location--details', route: 'location', title: 'Location details tab', full: true, run: async p => { await tab(p, 'Details'); } },
  { name: 'location--edit', route: 'location', title: 'Editing a location: coordinates, both or neither, and Use my position (P19)', full: true, run: async p => { await tab(p, 'Details'); await p.locator('main button:has-text("Edit")').first().click(); await p.locator('[data-testid=use-position]').scrollIntoViewIfNeeded(); } },
  { name: 'request-types--editor', route: 'request-types', title: 'Workflow editor with notifications + capacity error (D40, D43)', run: async p => { await p.locator('main [data-action="Responses.void"] button[aria-label^="Edit the steps"]').click(); } },
  { name: 'request--details', route: 'approvals', title: 'Request details (two-step publish)', full: true, combos: ALL, run: async p => { await p.locator('main [role=tab]:text-is("All")').first().click(); await p.waitForTimeout(900); await p.locator('main :text("RQ-2026-0014")').first().click(); } },
  { name: 'request--notifications', route: 'approvals', title: 'Request notifications tab (D43)', run: async p => { await p.locator('main [role=tab]:text-is("All")').first().click(); await p.waitForTimeout(900); await p.locator('main :text("RQ-2026-0012")').first().click(); await p.waitForTimeout(1100); await tab(p, 'Notifications'); } },
  { name: 'request--short-step', route: 'approvals', title: 'Short step, Owner completes (D40)', run: async p => { await p.locator('main [role=tab]:text-is("All")').first().click(); await p.waitForTimeout(900); await p.locator('main :text("RQ-2026-0012")').first().click(); } },
  { name: 'responses--export-needs-approval', route: 'responses', title: 'Export behind approval (D41)', run: async p => { await p.locator('button:has-text("Export")').first().click(); await p.waitForTimeout(300); await p.locator('[role=menuitem]:has-text("Excel")').click(); } },
  { name: 'user-menu--notification-settings', route: 'dashboard', title: 'Personal notification settings (D43)', run: async p => { await p.locator('header button:has-text("AJ"):visible').last().click(); await p.waitForTimeout(300); await p.locator('[role=menuitem]:has-text("Notification settings")').click(); } },
  { name: 'builder--settings', route: 'builder', title: 'Builder settings tab', full: true, run: async p => { await p.locator('[role=tab]:visible:has-text("Settings")').first().click(); } },
  { name: 'responses--individual', route: 'responses', title: 'Individual responses table', full: true, run: async p => { await p.locator('[role=tab]:visible:has-text("Individual")').first().click(); } },
  { name: 'responses--response-sheet', route: 'responses', title: 'One response in a side sheet', run: async p => { await p.locator('[role=tab]:visible:has-text("Individual")').first().click(); await p.waitForTimeout(500); await p.locator('tbody tr:visible, li > button.w-full:visible').first().click(); } },
  ...[['running', 'Skip to answering', 'Answering (timer pill, section)'], ['not_open', 'Not open yet', 'Gate: not open yet'], ['closed', 'Closed', 'Gate: closed'], ['max', 'Response limit reached', 'Gate: response limit'],
    ['responded', 'Already responded', 'Gate: already responded'], ['voided', 'Already responded (voided)', 'Gate: earlier attempt voided'], ['not_invited', 'Not invited (private form)', 'Gate: not invited'],
    ['device', 'Device blocked (iPhone)', 'Gate: device blocked'], ['second_tab', 'Open in another tab', 'Gate: open in another tab'], ['resume', 'Resume timed attempt', 'Gate: resume timed attempt'], ['left_submitted', 'Left tab, auto-submitted', 'Gate: left tab, auto-submitted']]
    .map(([id, label, title]) => ({ name: 'respondent--' + id, route: 'respondent', title: 'Respondent ' + title, run: async p => { await scen(p, label); } })),
  ...[['tab_hidden', 'Switch tab'], ['fullscreen_exit', 'Exit full screen'], ['copy_attempt', 'Copy attempt']]
    .map(([id, label]) => ({ name: 'respondent--violation-' + id, route: 'respondent', title: 'Violation overlay: ' + label, run: async p => { await scen(p, 'Skip to answering'); await p.waitForTimeout(600); await p.click('button:has-text("Prototype states")'); await p.waitForTimeout(300); await p.locator('[role=dialog] button:has-text("' + label + '")').click(); await p.waitForTimeout(500); } })),
  { name: 'respondent--timer-warning', route: 'respondent', title: 'Timer under one minute', run: async p => { await scen(p, 'Skip to answering'); await p.waitForTimeout(600); await p.click('button:has-text("Prototype states")'); await p.waitForTimeout(300); await p.locator('[role=dialog] button:has-text("Timer to 0:05")').click(); await p.waitForTimeout(400); } },
  // P51–P55: the phone app's own states (phones only: they exist only in the app)
  { name: 'shell--phone-menu', route: 'dashboard', title: 'Phone: the avatar menu holds Notifications, View as and the theme (P56)', combos: ['phone-dark'], run: async p => { await p.locator('button[aria-label="Account"]:visible').click(); await p.waitForTimeout(400); } },
  { name: 'design--motion', route: 'design', full: true, title: 'Design system › Motion (prototype)', combos: ['desktop-light', 'phone-dark'], run: async p => { await p.locator('main [role=tab]:has-text("Motion")').first().click(); await p.waitForTimeout(900); } },
  { name: 'design--doclines', route: 'design', title: 'Design system › Components › Document lines (P115, prices incl. VAT)', combos: ['desktop-light', 'phone-dark'], run: async p => { await p.locator('main [role=tab]:has-text("Components")').first().click(); await p.waitForTimeout(300); await p.locator('main button:text-is("Forms")').first().click(); await p.waitForTimeout(800); const d = p.locator('p:text-is("Sale · prices include VAT")').first(); await d.scrollIntoViewIfNeeded(); await d.evaluate(el => el.parentElement.scrollIntoView({ block: 'start' })); await p.waitForTimeout(600); } },
  { name: 'design--phone', route: 'design', full: true, title: 'Design system › Components › Phone (P51–P70)', combos: ['desktop-light', 'phone-dark'], run: async p => { await p.locator('main [role=tab]:has-text("Components")').first().click(); await p.waitForTimeout(300); await p.locator('main button:text-is("Phone")').first().click(); await p.waitForTimeout(1200); } },
  ...[['app--no-connection', 'conn-page', 'users', 'No connection: a page that never loaded (P51)'], ['app--offline-banner', 'conn-banner', 'dashboard', 'No connection: a loaded page keeps its figures (P51)'], ['app--update', 'update', 'dashboard', 'A new version is ready (P53)'], ['app--update-required', 'update-required', 'dashboard', 'Update required: the app waits (P53)'], ['app--notifications', 'notifs', 'dashboard', 'Turn on notifications? Explain first (P54)'], ['app--notifications-settings', 'notifs-settings', 'dashboard', 'Notification settings: on this phone (P54)'], ['app--back-twice', 'back', 'dashboard', 'Back on the first screen: press again to leave (P52)'], ['app--splash', 'splash', 'dashboard', 'Splash: the closed boot curtain (P55)'],
    // P56–P70 (the phone kit): what the phone does, and what the app does about it
    ['app--signal-lost', 'sig-lost', 'dashboard', 'Signal lost: the page keeps its figures and says how old they are (P59)'], ['app--back-online', 'sig-back', 'dashboard', 'Signal back: refreshed, "Updated just now" (P58, P59)'],
    ['app--resumed', 'resume', 'dashboard', 'Back from the background: refreshed, session checked (P58)'], ['app--reopened', 'kill', 'dashboard', 'Killed and reopened: back where you were (P58)'],
    ['app--session-ended', 'expired', 'dashboard', 'The server ended the session (P57)'], ['app--locked', 'lock', 'dashboard', 'Locked after time away: fingerprint (P65)'],
    ['app--permission', 'perm-camera', 'dashboard', 'Camera asked at the moment of need, reason first (P63)'], ['app--permission-denied', 'perm-denied', 'dashboard', 'Camera denied for good: Open Settings (P63)'],
    ['app--scan', 'scan', 'dashboard', 'Scan a barcode (P64)'], ['app--scan-several', 'scan-multi', 'dashboard', 'Scan several: Done · 3 scanned (P64)'],
    ['app--printer', 'printers', 'dashboard', 'Choose the printer (P64)'], ['app--printer-none', 'printers-none', 'dashboard', 'No printer paired (P64)'], ['app--printer-off', 'printers-off', 'dashboard', 'Bluetooth is off (P64)'],
    ['app--call-sheet', 'actions', 'users', 'Call · WhatsApp · SMS · Copy (P64)'], ['app--keyboard', 'keyboard', 'dashboard', 'Keyboard open: the field and the action stay in view (P62)']]
    .map(([name, k, route, title]) => ({ name, route, title, combos: ['phone-dark', 'phone-light'], run: async p => { await p.evaluate(k => G.appState(k), k); await p.waitForTimeout(k === 'back' ? 200 : 1600); } })),   // the back note lasts 2 s
].map(s => ({ combos: KEY, ...s }));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const list = [...SCREENS, ...STATES].filter(s => !ONLY.length || ONLY.includes(s.name) || ONLY.includes(s.route));
  // Every shot is its own context, so they run side by side: SHOT_WORKERS, else from free memory and CPUs (like the
  // visual tests). index.json keeps the screen-list order whatever order the shots finish in.
  const jobs = list.flatMap(s => s.combos.map(c => ({ s, c })));
  const WORKERS = Math.max(1, +process.env.SHOT_WORKERS || Math.min(8, os.cpus().length - 2, Math.floor(os.freemem() / 400e6)) || 1);
  const index = new Array(jobs.length); let next = 0;
  const shootOne = async ({ s, c }, at) => {
    const ctx = await b.newContext({ ...COMBOS[c], reducedMotion: 'reduce' });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await routeProto(ctx, s.route);
    await p.goto('http://proto/'); await p.waitForTimeout(1000);
    try { if (s.run) { await s.run(p, c); await p.waitForTimeout(700); } }
    catch (e) { errs.push('state step failed: ' + e.message.split('\n')[0]); }
    const file = `${s.name}__${c}.png`;
    await p.screenshot({ path: path.join(OUT, file), fullPage: !!s.full });
    index[at] = { name: s.name, route: s.route, title: s.title, combo: c, file };
    console.log(file, errs.length ? 'ERRORS: ' + errs.join(' | ') : 'ok');
    await ctx.close();
  };
  await Promise.all(Array.from({ length: Math.min(WORKERS, jobs.length) }, async () => { while (next < jobs.length) { const at = next++; await shootOne(jobs[at], at); } }));
  await b.close();
  if (!ONLY.length) fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 2));
})();
