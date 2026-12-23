const { chromium } = require('../../tools/prototype-shots/node_modules/playwright');
const OUT = process.argv[2] || __dirname + '/../screenshots'; const FILE = 'file://' + require('path').resolve(__dirname, '../index.html');
const only = process.argv[3] ? process.argv[3].split(',') : null;
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 220)); }); p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
  await p.goto(FILE); await p.waitForTimeout(1500);
  const set = (fn, arg) => p.evaluate(fn, arg);
  const shot = async (n) => { await p.waitForTimeout(550); await p.locator('.app').screenshot({ path: OUT + '/' + n + '.png' }); };
  const reset = () => set(() => { if (typeof SYNCS !== 'undefined') { SYNCS.mode = 'connected'; SYNCS.first = 0; } S.stack = []; S.expOpen = null; S.expAsk = null; S.drawer = false; S.sheet = null; S.dialog = null; S.search = false; S.cartOpen = false; S.toast = ''; S.list = 'data'; S.net = 'online'; S.update = null; S.recSrc = null; S.print = 'idle'; S.printFail = null; S.printer = 'RPP02N'; S.map = 'path'; S.phoneNet = 'wifi'; RT.logo = true; UPD.step = 'start'; UPD.pct = 0; HEALTH.exact = false; HEALTH.autostart = 'blocked'; S.dark = false; S.role = 'owner'; S.nav = 'tab'; S.reduce = false; S.slowmo = false; S.splash = null; S.done = null; BACKEND.kind = 'kit'; BACKEND.codeErr = false; docReset(); });
  const steps = {
    /* P153: a form opened with settings: the supplier locked, Paid now disabled with why; a lock to a supplier not on the phone */
    'form-with-settings': () => set(() => { S.role = 'cashier'; S.stack = ['suppliers']; S.supId = 's1'; S.route = 'supplier'; openForm('receive', { lock: { sup: 's1' }, title: 'Receive from ' + sup('s1').name, after: 'open', disable: { paidNow: 'Amina pays deliveries from this supplier' } }); }),
    'form-with-settings-dark': () => set(() => { S.dark = true; S.stack = ['suppliers']; S.supId = 's1'; S.route = 'supplier'; openForm('receive', { lock: { sup: 's1' }, title: 'Receive from ' + sup('s1').name, after: 'open', disable: { paidNow: 'Amina pays deliveries from this supplier' } }); }),
    'form-lock-refused': () => set(() => { S.route = 'suppliers'; openForm('receive', { lock: { sup: 's-gone' } }); }),
    /* P154: a swipe that decides opens the sheet; a hold half filled; the amount pad over a form; a row mid-swipe */
    'swipe-decide': () => set(() => { S.role = 'owner'; S.route = 'expenses'; S.expAsk = 'approve'; S.expOpen = 'EXP-0036'; }),
    'swipe-decide-dark': () => set(() => { S.dark = true; S.role = 'owner'; S.route = 'expenses'; S.expAsk = 'approve'; S.expOpen = 'EXP-0036'; }),
    'swipe-armed': async () => { await set(() => { S.role = 'owner'; S.route = 'expenses'; S.expOpen = null; S.expAsk = null; }); await p.waitForTimeout(400); const r = await p.locator('.app button:has-text("Night guard tip")').boundingBox(); await p.mouse.move(r.x + 40, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(r.x + 100, r.y + r.height / 2, { steps: 4 }); await p.mouse.move(r.x + 170, r.y + r.height / 2, { steps: 4 }); await p.waitForTimeout(100); await p.locator('.app').screenshot({ path: OUT + '/swipe-armed.png' }); await p.mouse.up(); return 'shot'; },
    'hold-pay': async () => { await set(() => { S.role = 'owner'; S.stack = ['suppliers']; S.supId = 's1'; S.route = 'supplier'; S.sheet = 'paysup2'; }); await p.waitForTimeout(600); const r = await p.locator('.app button:has-text("Hold to pay")').boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(450); await p.locator('.app').screenshot({ path: OUT + '/hold-pay.png' }); await p.mouse.up(); return 'shot'; },
    'hold-ask': async () => { await set(() => { S.role = 'owner'; S.stack = ['suppliers']; S.supId = 's1'; S.route = 'supplier'; S.sheet = 'paysup2'; }); await p.waitForTimeout(600); await p.locator('.app button:has-text("Hold to pay")').click(); await p.waitForTimeout(300); },
    'amount-pad': async () => { await set(() => { S.route = 'expenses'; S.sheet = 'newexp'; }); await p.waitForTimeout(500); await p.locator('.app [aria-label^="Amount:"]').click(); for (const k of ['1', '2', '000']) await p.locator('.app [aria-label="' + k + '"]').click(); },
    /* P155: the question an error raises, and what Profile says in each mode */
    'reports-ask': () => set(() => { S.reports = 'ask'; S.reportsOn = false; S.route = 'profile'; askReports(); }),
    'reports-ask-on-dark': async () => { await set(() => { S.dark = true; S.reports = 'ask'; S.reportsOn = true; S.route = 'profile'; }); await p.waitForTimeout(400); await p.locator('.app button:has-text("App log")').scrollIntoViewIfNeeded(); },
    'reports-automatic': async () => { await set(() => { S.reports = 'automatic'; S.route = 'profile'; }); await p.waitForTimeout(400); await p.locator('.app button:has-text("App log")').scrollIntoViewIfNeeded(); },
    /* P117: another backend */
    'backend-other-signin': () => set(() => { BACKEND.kind = 'other'; S.route = 'othersignin'; }),
    'backend-other-signin-dark': () => set(() => { BACKEND.kind = 'other'; S.route = 'othersignin'; S.dark = true; }),
    'backend-other-code': () => set(() => { BACKEND.kind = 'other'; codeCountdown(42); S.route = 'othercode'; }),
    'backend-other-code-wrong': () => set(() => { BACKEND.kind = 'other'; BACKEND.codeErr = true; codeCountdown(0); S.route = 'othercode'; }),
    'backend-other-code-dark': () => set(() => { BACKEND.kind = 'other'; codeCountdown(42); S.route = 'othercode'; S.dark = true; }),
    'backend-other-forgot': () => set(() => { BACKEND.kind = 'other'; S.route = 'otherforgot'; }),
    'backend-other-reset': () => set(() => { BACKEND.kind = 'other'; codeCountdown(51); S.route = 'otherreset'; }),
    'backend-other-home': () => set(() => { BACKEND.kind = 'other'; S.route = 'home'; }),
    'backend-other-drawer': () => set(() => { BACKEND.kind = 'other'; S.route = 'home'; S.drawer = true; }),
    'backend-other-home-dark': () => set(() => { BACKEND.kind = 'other'; S.route = 'home'; S.dark = true; }),
    /* P118: motion (slow motion stretches the tokens so the shot catches the slide) */
    'motion-splash': () => set(() => { S.route = 'home'; splashPlay(false); }),
    'motion-splash-opening': async () => { await set(() => { S.route = 'home'; splashPlay(false); }); await p.waitForTimeout(700); await set(() => { const el = document.querySelector('.splash'); el.style.clipPath = 'circle(34% at 50% 42%)'; }); },
    'motion-push': async () => { await set(() => { S.slowmo = true; S.route = 'sales'; }); await p.waitForTimeout(300); await set(() => go('sale', 'S-1304')); },
    'motion-pop': async () => { await set(() => { S.slowmo = true; S.route = 'sale'; S.saleId = 'S-1304'; S.stack = ['sales']; }); await p.waitForTimeout(1900); await set(() => back()); },
    'motion-step': async () => { await set(() => { S.slowmo = true; DOC.c = 'c2'; S.stack = ['home']; S.route = 'neworder'; }); await p.waitForTimeout(1900); await set(() => { DOC.dir = 'step-next'; DOC.step = 1; }); },
    'motion-done': async () => { await set(() => { S.route = 'home'; done({ title: 'Order made', ref: 'SO-0042', text: 'Baraka Mushi pays when the goods are picked up.', facts: [['Customer', 'Baraka Mushi'], ['Lines', '2 lines · 18 units'], ['Total', money(14600)]], primary: ['Print the order', null, 'Printer'], secondary: ['Make another order', null, 'Plus'] }); }); await p.waitForTimeout(700); },
    'motion-done-dark': () => set(() => { S.dark = true; S.route = 'home'; done({ title: 'Order made', ref: 'SO-0042', text: 'Baraka Mushi pays when the goods are picked up.', facts: [['Customer', 'Baraka Mushi'], ['Lines', '2 lines · 18 units'], ['Total', money(14600)]], primary: ['Print the order', null, 'Printer'], secondary: ['Make another order', null, 'Plus'] }); }),
    'motion-printing': () => set(() => { S.receipt = SALES[2]; S.route = 'receipt'; S.print = 'printing'; }),
    'motion-reduced': () => set(() => { S.reduce = true; S.route = 'home'; done({ title: 'Order made', ref: 'SO-0042', text: 'With reduced motion the check is already drawn.', facts: [['Total', money(14600)]], primary: ['Print the order', null, 'Printer'] }); }),
    /* P115 on a phone: lines from the catalog */
    'lines-customer': () => set(() => { DOC.c = 'c2'; S.stack = ['home']; S.route = 'neworder'; }),
    'lines-catalog': () => set(() => { DOC.c = 'c2'; DOC.step = 1; docSet('p1', 12); docSet('p4', 6); S.stack = ['home']; S.route = 'neworder'; }),
    'lines-catalog-dark': () => set(() => { S.dark = true; DOC.c = 'c2'; DOC.step = 1; docSet('p1', 12); docSet('p4', 6); S.stack = ['home']; S.route = 'neworder'; }),
    'lines-qty': () => set(() => { DOC.c = 'c2'; DOC.step = 1; docSet('p1', 12); S.stack = ['home']; S.route = 'neworder'; DOC.qtyId = 'p3'; S.sheet = 'qty'; }),
    'lines-qty-update': () => set(() => { DOC.c = 'c2'; DOC.step = 1; docSet('p1', 12); S.stack = ['home']; S.route = 'neworder'; DOC.qtyId = 'p1'; S.sheet = 'qty'; }),
    'lines-qty-over-stock': () => set(() => { DOC.c = 'c2'; DOC.step = 1; S.stack = ['home']; S.route = 'neworder'; DOC.qtyStart = 4; DOC.qtyId = 'p2'; S.sheet = 'qty'; }),
    'lines-qty-over-limit': () => set(() => { DOC.c = 'c1'; DOC.pay = 'credit'; DOC.step = 1; docSet('p1', 5); S.stack = ['home']; S.route = 'neworder'; DOC.qtyStart = 6; DOC.qtyId = 'p3'; S.sheet = 'qty'; }),
    'lines-sheet': () => set(() => { DOC.c = 'c2'; DOC.step = 1; docSet('p1', 12); docSet('p4', 6); docSet('p3', 4); S.stack = ['home']; S.route = 'neworder'; S.sheet = 'doclines'; }),
    'lines-check': () => set(() => { DOC.c = 'c2'; DOC.step = 2; docSet('p1', 12); docSet('p4', 6); S.stack = ['home']; S.route = 'neworder'; }),
    /* P102: the data modes */
    'sync-home': () => set(() => { SYNCS.mode = 'sync'; S.route = 'home'; }),
    'sync-page': () => set(() => { SYNCS.mode = 'sync'; S.stack = ['home']; S.route = 'sync'; }),
    'sync-offline': () => set(() => { SYNCS.mode = 'sync'; S.net = 'offline'; S.route = 'home'; }),
    'sync-conflict': () => set(() => { SYNCS.mode = 'sync'; S.stack = ['home', 'sync']; S.route = 'conflict'; }),
    'sync-first': () => set(() => { SYNCS.mode = 'sync'; S.route = 'home'; SYNCS.first = 46; }),
    'sync-signout': () => set(() => { SYNCS.mode = 'sync'; S.route = 'profile'; signOutAsk(); }),
    'phone-backups': () => set(() => { SYNCS.mode = 'phone'; S.stack = ['home']; S.route = 'sync'; }),
    home: () => set(() => { S.route = 'home'; }),
    'home-drawer': () => set(() => { S.route = 'home'; S.drawer = true; }),
    'home-cashier': () => set(() => { S.role = 'cashier'; S.route = 'home'; }),
    waiting: () => set(() => { S.role = 'owner'; S.route = 'waiting'; }),
    till: () => set(() => { S.cart.splice(0); S.customer = 'c0'; S.pay = 'cash'; S.route = 'till'; addP(PRODUCTS[0]); addP(PRODUCTS[0]); addP(PRODUCTS[1]); }),
    'till-empty': () => set(() => { S.cart.splice(0); S.route = 'till'; }),
    'till-cart': () => set(() => { S.cart.splice(0); S.customer = 'c0'; S.route = 'till'; addP(PRODUCTS[0]); addP(PRODUCTS[1]); S.cartOpen = true; }),
    'till-credit': () => set(() => { S.cart.splice(0); S.customer = 'c1'; S.pay = 'credit'; S.part = true; S.partAmt = 1000; S.route = 'till'; for (let i = 0; i < 9; i++) addP(PRODUCTS[0]); S.cartOpen = true; }),
    'till-who': () => set(() => { S.route = 'till'; S.sheet = 'cust'; }),
    receipt: () => set(() => { S.receipt = SALES[2]; S.route = 'receipt'; }),
    'receipt-credit': () => set(() => { S.receipt = SALES[0]; S.route = 'receipt'; }),
    'receipt-printing': () => set(() => { S.receipt = SALES[2]; S.route = 'receipt'; S.print = 'printing'; }),
    'receipt-printed': () => set(() => { S.receipt = SALES[2]; S.route = 'receipt'; S.print = 'done'; }),
    'receipt-failed': () => set(() => { S.receipt = SALES[2]; S.route = 'receipt'; S.printFail = 'off'; S.print = 'failed'; }),
    'receipt-no-bluetooth': () => set(() => { S.receipt = SALES[2]; S.route = 'receipt'; S.printFail = 'bt'; S.print = 'failed'; }),
    'receipt-no-printer': () => set(() => { S.receipt = SALES[2]; S.route = 'receipt'; S.printFail = 'none'; S.print = 'failed'; }),
    'receipt-copy': () => set(() => { S.stack = ['sales', 'sale']; S.recSrc = { kind: 'sale', id: 'S-1299', copy: true }; S.route = 'receipt'; }),
    'receipt-cancelled': () => set(() => { S.stack = ['sales', 'sale']; S.recSrc = { kind: 'sale', id: 'S-1296', copy: true }; S.route = 'receipt'; }),
    'receipt-payment': () => set(() => { S.stack = ['payments']; S.recSrc = { kind: 'payment', id: 'P-0089', copy: false }; S.route = 'receipt'; }),
    'receipt-share': () => set(() => { S.receipt = SALES[2]; S.route = 'receipt'; S.sheet = 'share'; }),
    'receipt-printer': () => set(() => { S.receipt = SALES[2]; S.route = 'receipt'; S.sheet = 'printer'; }),
    'printer-bluetooth-off': () => set(() => { S.route = 'profile'; S.printFail = 'bt'; S.sheet = 'printer'; }),
    'receipt-dark': () => set(() => { S.receipt = SALES[0]; S.route = 'receipt'; S.dark = true; }),
    receiptsettings: async () => { await set(() => { S.role = 'owner'; S.route = 'receiptsettings'; }); await p.locator('.scroll').last().evaluate(e => { e.scrollTop = 0; }); },
    'receiptsettings-more': async () => { await set(() => { S.role = 'owner'; S.route = 'receiptsettings'; }); await p.waitForTimeout(200); await p.locator('.scroll').last().evaluate(e => { e.scrollTop = e.scrollHeight; }); },
    'receiptsettings-no-logo': async () => { await set(() => { S.role = 'owner'; S.route = 'receiptsettings'; RT.logo = false; }); await p.locator('.scroll').last().evaluate(e => { e.scrollTop = 0; }); },
    'receiptsettings-preview': () => set(() => { S.role = 'owner'; S.route = 'receiptsettings'; S.sheet = 'rpreview'; }),
    'receiptsettings-pdf': async () => { await set(() => { S.role = 'owner'; S.route = 'receiptsettings'; S.sheet = 'rpreview'; }); await p.waitForTimeout(400); await p.getByRole('tab', { name: 'PDF' }).click(); },
    'receiptsettings-cashier': () => set(() => { S.role = 'cashier'; S.route = 'receiptsettings'; }),
    'receiptsettings-dark': () => set(() => { S.role = 'owner'; S.route = 'receiptsettings'; S.dark = true; }),
    sales: () => set(() => { S.route = 'sales'; }),
    'sales-filter': () => set(() => { S.route = 'sales'; S.sheet = 'filter'; }),
    'sales-loading': () => set(() => { S.route = 'sales'; S.list = 'loading'; }),
    sale: () => set(() => { S.route = 'sale'; S.saleId = 'S-1304'; }),
    'sale-pay': () => set(() => { S.route = 'sale'; S.saleId = 'S-1304'; S.sheet = 'takepay'; }),
    customers: () => set(() => { S.route = 'customers'; }),
    customer: () => set(() => { S.route = 'customer'; S.cid = 'c1'; S.custPane = 'overview'; }),
    'customer-call': () => set(() => { S.route = 'customer'; S.cid = 'c1'; S.sheet = 'call'; }),
    alerts: () => set(() => { S.route = 'alerts'; S.expanded = 1; }),
    profile: () => set(() => { S.route = 'profile'; }),
    design: () => set(() => { S.route = 'design'; }),
    phonestatus: () => set(() => { S.stack = ['settings']; S.route = 'phonestatus'; S.phoneNet = 'wifi'; }),
    'phonestatus-dark': () => set(() => { S.stack = ['settings']; S.route = 'phonestatus'; S.phoneNet = 'wifi'; S.dark = true; }),
    'phonestatus-nosignal': () => set(() => { S.stack = ['settings']; S.route = 'phonestatus'; S.phoneNet = 'none'; }),
    trailmap: () => set(() => { S.stack = ['settings']; S.route = 'trailmap'; S.map = 'path'; }),
    'trailmap-dark': () => set(() => { S.stack = ['settings']; S.route = 'trailmap'; S.map = 'path'; S.dark = true; }),
    'trailmap-empty': () => set(() => { S.stack = ['settings']; S.route = 'trailmap'; S.map = 'none'; }),
    'trailmap-notiles': () => set(() => { S.stack = ['settings']; S.route = 'trailmap'; S.map = 'tiles'; }),
    'trailmap-delete': () => set(() => { S.stack = ['settings']; S.route = 'trailmap'; S.map = 'path'; S.dialog = { title: 'Delete the trail?', text: 'This removes every place point and every status reading kept on this phone. It cannot be undone.', action: 'Delete', tone: 'destructive', cancel: 'Keep it' }; }),
    payments: () => set(() => { S.route = 'payments'; }), payment: () => set(() => { S.route = 'payment'; S.payId = 'P-0090'; }), 'payment-asked': () => set(() => { S.route = 'payment'; S.payId = 'P-0087'; }),
    products: () => set(() => { S.route = 'products'; }), product: () => set(() => { S.route = 'product'; S.pid = 'p1'; S.prodTab = 'overview'; }), 'product-batches': () => set(() => { S.route = 'product'; S.pid = 'p1'; S.prodTab = 'batches'; }),
    movements: () => set(() => { S.route = 'movements'; }), deliveries: () => set(() => { S.route = 'deliveries'; }), delivery: () => set(() => { S.route = 'delivery'; S.delId = 'DEL-0009'; }), 'delivery-check': () => set(() => { S.route = 'delivery'; S.delId = 'DEL-0010'; S.sheet = 'check'; }),
    receive: () => set(() => { S.route = 'receive'; }), suppliers: () => set(() => { S.route = 'suppliers'; }), supplier: () => set(() => { S.route = 'supplier'; S.supId = 's1'; S.supTab = 'overview'; }),
    count: () => set(() => { S.route = 'count'; S.countStep = 0; S.countPane = 'count'; }), 'count-cash': () => set(() => { S.route = 'count'; S.countStep = 1; S.countPane = 'count'; }), 'count-send': () => set(() => { S.route = 'count'; S.countStep = 2; S.countPane = 'count'; S.counted.p2 = 3; }),
    expenses: () => set(() => { S.route = 'expenses'; }), 'expense-new': () => set(() => { S.route = 'expenses'; S.sheet = 'newexp'; }), accounts: () => set(() => { S.route = 'accounts'; }), account: () => set(() => { S.route = 'account'; S.accId = 'a1'; S.accTab = 'history'; }),
    alertsettings: () => set(() => { S.route = 'alertsettings'; }), users: () => set(() => { S.route = 'users'; }), settings: () => set(() => { S.route = 'settings'; }),
    login: () => set(() => { S.route = 'login'; }), twofa: () => set(() => { S.route = 'twofa'; }), lock: () => set(() => { S.route = 'lock'; }), ended: () => set(() => { S.route = 'ended'; }),
    offline: () => set(() => { S.route = 'home'; S.net = 'offline'; }), 'update-offer': () => set(() => { S.route = 'sales'; S.update = 'available'; }), 'update-required': () => set(() => { S.update = 'required'; }),
    'update-page': () => set(() => { S.stack = ['profile']; S.route = 'update'; UPD.step = 'start'; }), 'update-ready': () => set(() => { S.stack = ['profile']; S.route = 'update'; UPD.step = 'ready'; }),
    'update-dark': () => set(() => { S.stack = ['profile']; S.route = 'update'; UPD.step = 'downloading'; UPD.pct = 51; S.dark = true; }),
    health: () => set(() => { S.stack = ['profile']; S.route = 'health'; }), 'health-confirmed': () => set(() => { S.stack = ['profile']; S.route = 'health'; HEALTH.autostart = 'confirmed'; HEALTH.exact = true; }),
    licenses: () => set(() => { S.stack = ['profile']; S.route = 'licenses'; }),
    /* P166: the account, users and organization screens, light and dark: a state from the picker's P166 group, or a page */
    ...Object.fromEntries([['details', 'details'], ['details-code', 'detailscode'], ['password', 'password'], ['twostep-key', 'twokey'], ['twostep-codes', 'twocodes'], ['twostep-required', 'tworequired'], ['user-remove-ask', 'removeask'], ['delegation-asked', 'waitdeleg'], ['ask-colleague', 'askdeleg'], ['my-requests', 'myrequests'], ['request', 'request'], ['rule', 'rule'], ['status', 'status'], ['location-ask', 'locask'],
      ['twostep', "S.route = 'twostep'"], ['devices', "S.route = 'devices'"], ['user', "S.uid = 'u2'; S.route = 'user'"], ['delegations', "S.route = 'delegations'"], ['notifrules', "S.route = 'notifrules'"], ['statuses', "S.route = 'statuses'"], ['locations', "S.route = 'locations'"], ['location', "S.locId = 'l1'; S.route = 'location'"]]
      .flatMap(([n, how]) => [false, true].map(dark => ['p166-' + n + (dark ? '-dark' : ''), () => set(([how, dark]) => { APPR.remove = false; APPR.location = false; TWO.step = ''; S.stack = ['profile'];
        if (how.includes('=')) eval(how); else document.querySelector('[data-p166="' + how + '"]').click(); S.dark = dark; }, [how, dark])]))),
    /* P167: an organization that requires two-step, light and dark: the step's three screens, Open another organization, and Settings */
    ...Object.fromEntries(['key', 'code', 'codes', 'orgs', 'settings'].flatMap(n => [false, true].map(dark => ['p167-' + n + (dark ? '-dark' : ''), async () => { await set(([n, dark]) => { document.querySelector('[data-p167="' + n + '"]').click(); S.dark = dark; }, [n, dark]);
      if (n === 'settings') { await p.waitForTimeout(400); await set(() => document.querySelector('.app [data-testid=twostep-lacking]').scrollIntoView({ block: 'center' })); } }]))),
    /* P168: an Owner or Admin sends a user a link to set a new password: the dialog, the status after, the list, the disabled reasons, the request */
    ...Object.fromEntries(['confirm', 'sent', 'list', 'owner', 'invited', 'ask'].flatMap(n => [false, true].map(dark => ['p168-' + n + (dark ? '-dark' : ''), () => set(([n, dark]) => { document.querySelector('[data-p168="' + n + '"]').click(); S.dark = dark; }, [n, dark])]))),
  };
  for (const [n, fn] of Object.entries(steps)) { if (only && !only.includes(n)) continue; await reset(); if (await fn() !== 'shot') await shot(n); }
  console.log('errors:', JSON.stringify(errs)); await b.close();
})();
