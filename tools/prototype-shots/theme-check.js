/*
 * Opens a prototype the way a user does: the built file itself, Tailwind and the fonts from the internet, in a window of a
 * computer and of a phone, on a computer set to light and to dark. For each it chooses Light, then Dark, and fails when text
 * can hardly be read on what is behind it, when a border is drawn in the other theme's color, when the page scrolls
 * sideways, or when the drawn phone is not in view. The other checks here compile their own styles, so they cannot see any
 * of this. It needs the internet.
 *
 *   node theme-check.js                                   # the kit's two prototypes
 *   node theme-check.js path/to/index.html [more.html]    # a product's own
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '../..');
const files = process.argv.slice(2).length ? process.argv.slice(2) : ['prototype/index.html', 'prototype-phone/index.html'].map((f) => path.join(ROOT, f)).filter((f) => fs.existsSync(f));
const WINDOWS = [{ name: 'computer', width: 1436, height: 900 }, { name: 'phone', width: 390, height: 844 }];
const LEAST = 2.5; // under this, text is as good as gone; the kit's own colors are held to 4.5 where they are defined

/** In the page: what cannot be read, and what is out of view. */
function look({ least, dark }) {
  const c = document.createElement('canvas'); c.width = c.height = 1;
  const g = c.getContext('2d', { willReadFrequently: true });
  const rgba = (css) => { g.clearRect(0, 0, 1, 1); g.fillStyle = '#000'; g.fillStyle = css; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const lum = (x) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(x[0]) + 0.7152 * f(x[1]) + 0.0722 * f(x[2]); };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  /* what is behind an element: its own and its parents' backgrounds, or null over a picture or a gradient */
  const behind = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return null; const b = rgba(s.backgroundColor); if (b[3] > 0) layers.push(b); if (b[3] === 1) break; } return layers.reverse().reduce((under, l) => over(l, under), [255, 255, 255, 1]); };
  const out = { text: [], borders: [], phone: null, sideways: document.documentElement.scrollWidth - innerWidth };
  const seen = new Set();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const el = n.parentElement, words = n.textContent.trim();
    if (!words || !el || ['SCRIPT', 'STYLE', 'OPTION'].includes(el.tagName)) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    const top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.x + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.y + r.height / 2)));
    if (!top || !(top === el || el.contains(top) || top.contains(el))) continue; // under something else
    const bg = behind(el); if (!bg) continue;
    const ink = rgba(getComputedStyle(el).color);
    for (let e = el; e; e = e.parentElement) ink[3] *= +getComputedStyle(e).opacity;
    if (ink[3] < 0.05 || el.closest('[disabled], [aria-disabled=true], .sr-only')) continue;
    const at = ratio(over(ink, bg), bg);
    if (at < least && !seen.has(words)) { seen.add(words); out.text.push(`"${words.slice(0, 40)}" ${at.toFixed(1)}:1`); }
  }
  /* a card's border in dark is dark: a light one is Tailwind's own default, drawn because the theme's never reached it */
  if (dark) for (const el of document.querySelectorAll('[class*="border"]')) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect(); if (parseFloat(s.borderTopWidth) !== 1 || s.borderTopStyle !== 'solid' || r.width < 40 || r.bottom < 0 || r.top > innerHeight) continue;
    const b = rgba(s.borderTopColor); if (b[3] > 0.9 && Math.max(...b.slice(0, 3)) - Math.min(...b.slice(0, 3)) < 24 && lum(b) > 0.6) out.borders.push(el.className.toString().slice(0, 60));
  }
  const app = document.querySelector('.app');
  if (app) { const r = app.getBoundingClientRect(); out.phone = r.top >= -1 && r.top < innerHeight * 0.25; }
  return out;
}

(async () => {
  let failed = 0; const fail = (m) => { failed++; console.log('FAIL', m); };
  const b = await chromium.launch();
  for (const file of files) for (const w of WINDOWS) for (const computer of ['light', 'dark']) {
    const p = await b.newPage({ viewport: { width: w.width, height: w.height }, colorScheme: computer, reducedMotion: 'reduce' });
    p.on('pageerror', (e) => fail(`${path.basename(path.dirname(file))}: page error ${e.message}`));
    await p.goto('file://' + path.resolve(file), { waitUntil: 'load' });
    await p.waitForTimeout(3500);
    if (!await p.evaluate(() => !!window.tailwind && !!window.Vue)) { fail(`${file}: Tailwind or Vue did not load (is there internet?)`); await p.close(); continue; }
    for (const chosen of ['light', 'dark']) {
      await p.evaluate((dark) => { // the phone prototype keeps it in S, the web one on the page
        if (typeof S === 'object' && S && 'dark' in S) { S.dark = dark; S.themeMode = dark ? 'dark' : 'light'; }
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
      }, chosen === 'dark');
      await p.waitForTimeout(700);
      const at = `${path.basename(path.dirname(path.resolve(file)))}, ${w.name} window, computer in ${computer}, ${chosen} chosen`;
      const r = await p.evaluate(look, { least: LEAST, dark: chosen === 'dark' });
      if (r.text.length) fail(`${at}: ${r.text.length} texts can hardly be read: ${r.text.slice(0, 6).join(', ')}`);
      if (r.borders.length) fail(`${at}: ${r.borders.length} light borders in dark: ${r.borders.slice(0, 2).join(' | ')}`);
      if (r.phone === false) fail(`${at}: the phone is not in view`);
      if (r.sideways > 1) fail(`${at}: scrolls sideways by ${r.sideways}px`);
      if (!r.text.length && !r.borders.length && r.phone !== false && r.sideways <= 1) console.log('ok  ', at);
    }
    await p.close();
  }
  await b.close();
  console.log(failed ? `${failed} failed` : 'every theme reads');
  process.exit(failed ? 1 : 0);
})();
