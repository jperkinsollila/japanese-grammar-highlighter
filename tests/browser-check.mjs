// End-to-end check in headless Chromium (Playwright):  node tests/browser-check.mjs [--shots DIR]
//  1. sample.html: every paragraph's painted ranges equal its data-expect, none inside <rt>
//  2. taps: highlight tap opens popup and is swallowed; tap elsewhere closes it (swallowed);
//     plain-text taps, ruby taps and edge "page turn" buttons pass through untouched
//  3. chapter swap (paginated-mode DOM replacement) is picked up by the MutationObserver
//  4. test-page.html: all rule tests pass in the browser too
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const shotsIdx = process.argv.indexOf('--shots');
const shots = shotsIdx > 0 ? process.argv[shotsIdx + 1] : null;
if (shots) mkdirSync(shots, { recursive: true });

const PORT = 8765;
const server = spawn(process.execPath, [path.join(here, 'serve.js'), String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 400));
const base = `http://localhost:${PORT}/tests/`;

let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) failures++; };

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => { console.log('pageerror', e.message); failures++; });
  await page.goto(base + 'sample.html');
  await page.waitForFunction(() => +document.documentElement.dataset.jghPainted > 0, null, { timeout: 90000 });
  await page.waitForTimeout(1200);

  const verify = async (label) => {
    const res = await page.evaluate(() => {
      const ranges = [];
      for (const [name, h] of CSS.highlights) for (const r of h) ranges.push({ name, r });
      const out = [];
      for (const p of document.querySelectorAll('#chapter p')) {
        const mine = ranges.filter(({ r }) => p.contains(r.startContainer));
        mine.sort((a, b) => a.r.compareBoundaryPoints(Range.START_TO_START, b.r));
        const inRt = mine.some(({ r }) => r.startContainer.parentElement.closest('rt') || r.endContainer.parentElement.closest('rt'));
        out.push({ text: p.textContent.replace(/\s+/g, ''), expect: p.dataset.expect, got: mine.map(({ r }) => r.toString()).join('|'), names: mine.map((x) => x.name).join(','), inRt });
      }
      return out;
    });
    for (const p of res) {
      check(p.got === p.expect && !p.inRt, `${label}: ${p.text}  expected [${p.expect}] got [${p.got}] (${p.names})${p.inRt ? ' — RANGE INSIDE <rt>!' : ''}`);
    }
  };
  await verify('vertical');
  if (shots) await page.screenshot({ path: path.join(shots, 'vertical-light.png') });

  // Tap on a highlight: find the first painted range on screen.
  const rect = await page.evaluate(() => {
    const h = [...CSS.highlights.values()][0];
    for (const hl of CSS.highlights.values()) for (const r of hl) {
      const b = r.getClientRects()[0];
      if (b && b.width) return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    }
    return null;
  });
  check(!!rect, 'found a painted range to tap');
  await page.evaluate(() => { window.__textClicks = 0; window.__lastLog = ''; });
  await page.mouse.click(rect.x, rect.y);
  const popup = await page.evaluate(() => {
    const host = document.querySelector('div[data-jgh-ui]');
    const box = host && host.shadowRoot && host.shadowRoot.querySelector('.popup');
    return box ? box.innerText : null;
  });
  check(!!popup && /#\d+/.test(popup), `tap on highlight opens popup: ${JSON.stringify(popup)}`);
  check(await page.evaluate(() => window.__textClicks === 0), 'highlight tap did not reach the page');
  if (shots) await page.screenshot({ path: path.join(shots, 'popup-light.png') });

  // Tap elsewhere closes the popup and is swallowed.
  await page.mouse.click(600, 120);
  const closed = await page.evaluate(() => !document.querySelector('div[data-jgh-ui]').shadowRoot.querySelector('.popup'));
  check(closed, 'tap elsewhere closes popup');

  // Plain text tap passes through.
  const plain = await page.evaluate(() => {
    const p = [...document.querySelectorAll('#chapter p')].find((x) => x.dataset.expect === '');
    const r = document.createRange(); r.setStart(p.firstChild, 1); r.setEnd(p.firstChild, 2);
    const b = r.getClientRects()[0]; return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  });
  await page.evaluate(() => { window.__textClicks = 0; });
  await page.mouse.click(plain.x, plain.y);
  check(await page.evaluate(() => window.__textClicks === 1), 'tap on non-highlighted text passes through to the page');

  // Ruby (furigana toggle) on non-highlighted ruby passes through.
  const rubyPt = await page.evaluate(() => {
    const ruby = document.querySelector('#chapter p ruby'); // 雨 in paragraph 1 (not highlighted)
    const b = ruby.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  });
  await page.mouse.click(rubyPt.x, rubyPt.y);
  check(await page.evaluate(() => window.__lastLog === 'ruby clicked (furigana toggle)'), 'ruby tap still reaches ttsu-style listener');

  // Edge page-turn zones are untouched.
  await page.click('#edgeR');
  check(await page.evaluate(() => window.__lastLog.startsWith('page turn')), 'edge page-turn button still works');

  // Particle pattern: tap には → popup shows the pattern, its meaning for this sentence and its parts.
  const niwaPt = await page.evaluate(() => {
    const p = document.getElementById('niwa');
    const r = document.createRange(); r.setStart(p.firstChild, 1); r.setEnd(p.firstChild, 3);
    const b = r.getClientRects()[0]; return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  });
  await page.mouse.click(niwaPt.x, niwaPt.y);
  const niwaPopup = await page.evaluate(() => document.querySelector('div[data-jgh-ui]').shadowRoot.querySelector('.popup')?.innerText || '');
  check(/には/.test(niwaPopup) && /for X/.test(niwaPopup) && /Parts: に/.test(niwaPopup) && !/#4 /.test(niwaPopup.split('Parts:')[0]),
    `には popup shows pattern meaning + parts: ${JSON.stringify(niwaPopup)}`);
  await page.mouse.click(600, 120);

  const root = () => 'document.querySelector("div[data-jgh-ui]").shadowRoot';
  // Independence: marking には Known leaves に highlighted (and the に inside には stays unpainted).
  await page.evaluate(() => document.querySelector('.harness-menu').click());
  await page.evaluate(`(() => { const r = ${root()}; const i = r.querySelector('.filters input'); i.value = 'には'; i.dispatchEvent(new Event('input')); })()`);
  await page.evaluate(`(() => { const r = ${root()}; const row = [...r.querySelectorAll('.gp')].find((g) => g.textContent.includes('〜には')); [...row.querySelectorAll('.seg button')].find((b) => b.textContent.startsWith('Known')).click(); })()`);
  await page.waitForTimeout(1500);
  const niwaRanges = await page.evaluate(() => {
    const p = document.getElementById('niwa'); const out = [];
    for (const h of CSS.highlights.values()) for (const r of h) if (!r.collapsed && p.contains(r.startContainer)) out.push(r.toString());
    return out.join('|');
  });
  await page.evaluate(`${root()}.querySelector('.actions .btn').click()`);
  check(niwaRanges === 'に', `には Known → only the separate に stays highlighted (got [${niwaRanges}])`);
  // put には back on Learn for the later layout checks
  await page.evaluate(() => document.querySelector('.harness-menu').click());
  await page.evaluate(`(() => { const r = ${root()}; const i = r.querySelector('.filters input'); i.value = 'には'; i.dispatchEvent(new Event('input')); const row = [...r.querySelectorAll('.gp')].find((g) => g.textContent.includes('〜には')); [...row.querySelectorAll('.seg button')].find((b) => b.textContent === 'Learn').click(); r.querySelector('.actions .btn').click(); })()`);
  await page.waitForTimeout(1500);

  // Dark + sepia screenshots with popup.
  for (const theme of ['sepia', 'dark']) {
    await page.click(`[data-theme="${theme}"]`);
    await page.mouse.click(rect.x, rect.y);
    if (shots) await page.screenshot({ path: path.join(shots, `popup-${theme}.png`) });
    await page.mouse.click(600, 120);
  }

  // Horizontal mode re-check (same DOM, different layout).
  await page.click('[data-theme=""]');
  await page.click('#mode');
  await page.waitForTimeout(300);
  await verify('horizontal');
  if (shots) await page.screenshot({ path: path.join(shots, 'horizontal-light.png') });

  // Chapter swap (DOM replaced as ttsu does when changing section).
  await page.click('#swap');
  // New chapter painted, and the old chapter's (now collapsed) ranges cleaned up.
  await page.waitForFunction(() => {
    let live = 0, stale = 0;
    for (const h of CSS.highlights.values()) for (const r of h) { if (r.collapsed || !r.startContainer.isConnected) stale++; else live++; }
    return live >= 3 && stale === 0;
  }, null, { timeout: 10000 });
  await verify('after chapter swap');

  // Settings panel renders.
  await page.evaluate(() => [...document.querySelectorAll('.harness-menu')][0].click());
  const panel = await page.evaluate(() => document.querySelector('div[data-jgh-ui]').shadowRoot.querySelector('.panel')?.innerText || '');
  check(/grammar list/i.test(panel) && /learning/i.test(panel), 'settings panel opens from menu command');
  if (shots) await page.screenshot({ path: path.join(shots, 'panel.png') });

  // Grammar list: set #57 (〜ないで) to Learn from the list, via search.
  await page.evaluate(`(() => { const r = ${root()}; const i = r.querySelector('.filters input'); i.value = '57'; i.dispatchEvent(new Event('input')); })()`);
  await page.evaluate(`(() => { const r = ${root()}; const row = [...r.querySelectorAll('.gp')].find((g) => g.textContent.includes('#57 ')); [...row.querySelectorAll('.seg button')].find((b) => b.textContent === 'Learn').click(); })()`);
  check(await page.evaluate(`${root()}.querySelector('.legend').textContent.includes('#57')`), 'Learn from the grammar list adds the point to "Learning now"');
  // An untouched point shows no stage selected (not Known).
  await page.evaluate(`(() => { const r = ${root()}; const i = r.querySelector('.filters input'); i.value = '58'; i.dispatchEvent(new Event('input')); })()`);
  const pressed58 = await page.evaluate(`(() => { const r = ${root()}; const row = [...r.querySelectorAll('.gp')].find((g) => g.textContent.includes('#58 ')); return [...row.querySelectorAll('.seg button.on')].map((b) => b.textContent); })()`);
  check(pressed58.length === 0, `point not studying (default off on sample page) has no stage selected (got ${JSON.stringify(pressed58)})`);
  await page.evaluate(`${root()}.querySelector('.actions .btn').click()`);

  // Popup: mark the tapped point Known ✓ → its highlight disappears, and stays gone after reload.
  await page.waitForFunction(() => {
    for (const [name, hl] of CSS.highlights) if (name !== 'jgh-faint') for (const r of hl) if (!r.collapsed) return true;
    return false;
  }, null, { timeout: 10000 });
  const tapTarget = await page.evaluate(() => {
    for (const [name, hl] of CSS.highlights) if (name !== 'jgh-faint') for (const r of hl) {
      const b = r.getClientRects()[0];
      if (b && b.width && !r.collapsed) return { x: b.left + b.width / 2, y: b.top + b.height / 2, name };
    }
    return null;
  });
  await page.mouse.click(tapTarget.x, tapTarget.y);
  const markedId = await page.evaluate(`(() => { const r = ${root()}; const item = r.querySelector('.popup .item'); const id = item.querySelector('.id').textContent.slice(1); [...item.querySelectorAll('.seg button')].find((b) => b.textContent.startsWith('Known')).click(); return id; })()`);
  await page.waitForTimeout(1500);
  const countFor = () => page.evaluate((n) => { let k = 0; const h = CSS.highlights.get(n); if (h) for (const r of h) if (!r.collapsed) k++; return k; }, tapTarget.name);
  check(await countFor() === 0, `Known ✓ on #${markedId} removes its highlight`);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('jgh-harness:settings')).progress);
  check(stored[markedId] === 'known' && stored['57'] === 'learn' && stored['ni-wa'] === 'learn', `progress saved: ${JSON.stringify(stored)}`);
  await page.reload();
  await page.waitForFunction(() => +document.documentElement.dataset.jghPainted > 0, null, { timeout: 90000 });
  await page.waitForTimeout(1200);
  const stillPainted = await page.evaluate(() => {
    const ids = []; for (const p of document.querySelectorAll('#chapter p')) ids.push(p.textContent); return ids.length; });
  check(stillPainted > 0, 'page reloaded');
  const reloadedProgress = await page.evaluate(() => JSON.parse(localStorage.getItem('jgh-harness:settings')).progress);
  check(reloadedProgress[markedId] === 'known', 'marks survive a reload');

  // Browser test page.
  const tp = await browser.newPage();
  await tp.goto(base + 'test-page.html');
  await tp.waitForFunction(() => document.documentElement.dataset.done, null, { timeout: 120000 });
  const done = JSON.parse(await tp.evaluate(() => document.documentElement.dataset.done));
  check(done.fail === 0, `test-page.html in browser: ${done.pass} pass, ${done.fail} fail, ${done.stub} stubs`);
} finally {
  await browser.close();
  server.kill();
}
console.log(failures ? `\n${failures} check(s) failed` : '\nall browser checks passed');
process.exit(failures ? 1 : 0);
