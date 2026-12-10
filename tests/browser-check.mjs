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
import { mkdirSync, readFileSync } from 'node:fs';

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
  // Repaint happens in idle time after the stage change: wait for it rather than a fixed delay.
  await page.waitForFunction(() => {
    const p = document.getElementById('niwa'); const out = [];
    for (const h of CSS.highlights.values()) for (const r of h) if (!r.collapsed && p.contains(r.startContainer)) out.push(r.toString());
    return out.join('|') === 'に';
  }, null, { timeout: 5000 }).catch(() => {});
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
  // Per-level table: N5…N1 + Particles + Total, and it fits the panel at tablet-portrait width.
  await page.setViewportSize({ width: 768, height: 1024 });
  const prog = await page.evaluate(() => {
    const r = document.querySelector('div[data-jgh-ui]').shadowRoot;
    const t = r.querySelector('table.prog');
    const p = r.querySelector('.panel');
    return t && { rows: [...t.querySelectorAll('tbody tr')].map((tr) => tr.cells[0].textContent), fits: t.scrollWidth <= p.clientWidth, text: t.parentElement.innerText };
  });
  check(prog && prog.rows.join() === 'N5,N4,N3,N2,N1,Particles,Total' && prog.fits && /Not detectable: \d+/.test(prog.text), 'per-level progress table renders and fits: ' + (prog && prog.rows.join()));
  if (shots) await page.screenshot({ path: path.join(shots, 'panel-tablet.png') });
  await page.setViewportSize({ width: 1100, height: 760 });
  // Hostile page, like ttsu: a window keydown handler that blurs the focused element and
  // cancels keys bound to reader shortcuts, plus a capture-phase pointer/mouse-down that is
  // cancelled (as swipe handlers do). Typing in the search box and the filter chips must still work.
  await page.evaluate(() => {
    window.__hostileKey = (e) => { if (/^(Key[A-Z]|Digit\d|Space)$/.test(e.code)) { if (document.activeElement) document.activeElement.blur(); e.preventDefault(); } };
    window.__hostileDown = (e) => e.preventDefault();
    window.addEventListener('keydown', window.__hostileKey);
    document.addEventListener('mousedown', window.__hostileDown, true);
    document.addEventListener('pointerdown', window.__hostileDown, true);
  });
  const listInfo = () => page.evaluate(() => {
    const r = document.querySelector('div[data-jgh-ui]').shadowRoot;
    const rows = [...r.querySelectorAll('.list .gp')];
    return { n: rows.length, levels: [...new Set(rows.map((g) => (g.querySelector('.meta')?.textContent.match(/N\d/) || [''])[0]))].join(','), first: rows[0]?.textContent || '' };
  });
  const searchBox = page.getByRole('searchbox', { name: 'Search grammar' });
  await searchBox.click();
  await page.keyboard.type('even if');
  await page.waitForTimeout(150);
  const typed = await listInfo();
  const typedVal = await searchBox.inputValue();
  check(typedVal === 'even if' && typed.n > 0 && typed.n < 40, `search box takes typing on a page with reader shortcuts (value "${typedVal}", ${typed.n} rows)`);
  const chip = (t) => page.locator('div[data-jgh-ui] .fchips button', { hasText: new RegExp('^' + t + '$') });
  await chip('N2').click();
  const n2 = await listInfo();
  check(n2.levels === 'N2' && n2.n > 50 && (await searchBox.inputValue()) === '', `N2 chip shows only N2 points (${n2.n}, levels ${n2.levels})`);
  await chip('Known').click();
  const kn = await listInfo();
  check(/〜は/.test(kn.first) && kn.n < 10, `Known chip shows known points (${kn.n})`);
  await chip('Learn \\+ Faint').click();
  const mine = await listInfo();
  check(mine.n > 0 && mine.n !== kn.n, `Learn + Faint chip lists studied points (${mine.n})`);
  await chip('N5').click();
  await page.evaluate(() => {
    window.removeEventListener('keydown', window.__hostileKey);
    document.removeEventListener('mousedown', window.__hostileDown, true);
    document.removeEventListener('pointerdown', window.__hostileDown, true);
  });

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
  check(stored[markedId].stage === 'known' && typeof stored[markedId].updated_at === 'number' && stored['57'].stage === 'learn' && stored['ni-wa'].stage === 'learn', `progress saved: ${JSON.stringify(stored)}`);
  await page.reload();
  await page.waitForFunction(() => +document.documentElement.dataset.jghPainted > 0, null, { timeout: 90000 });
  await page.waitForTimeout(1200);
  const stillPainted = await page.evaluate(() => {
    const ids = []; for (const p of document.querySelectorAll('#chapter p')) ids.push(p.textContent); return ids.length; });
  check(stillPainted > 0, 'page reloaded');
  const reloadedProgress = await page.evaluate(() => JSON.parse(localStorage.getItem('jgh-harness:settings')).progress);
  check(reloadedProgress[markedId].stage === 'known', 'marks survive a reload');

  // ---- Exposure counts ----
  const flushExposure = () => page.evaluate(() => dispatchEvent(new Event('pagehide')));
  const expLog = () => page.evaluate(() => JSON.parse(localStorage.getItem('jgh-harness:exposure') || 'null'));
  const totalOf = (log) => Object.values((log && log.points) || {}).reduce((a, p) => a + p.t, 0);
  await flushExposure();
  const log1 = await expLog();
  const t1 = totalOf(log1);
  const shownIds = await page.evaluate(() => [...CSS.highlights.keys()].length);
  check(t1 > 0 && log1.points[markedId] && log1.points[markedId].t > 0, `exposure counted, including the point just marked Known (#${markedId}: ${log1 && log1.points[markedId] && log1.points[markedId].t}, total ${t1})`);
  check(Object.keys(log1.points).length > 9, `points that aren't highlighted are counted too (${Object.keys(log1.points).length} points seen, ${shownIds} highlight groups)`);
  await page.reload();
  await page.waitForFunction(() => +document.documentElement.dataset.jghPainted > 0, null, { timeout: 90000 });
  await page.waitForTimeout(1500);
  await flushExposure();
  check(totalOf(await expLog()) === t1, `reloading the same page on the same day adds nothing (${t1} → ${totalOf(await expLog())})`);
  // Popup shows the count.
  const tap2 = await page.evaluate(() => {
    for (const [name, hl] of CSS.highlights) if (name !== 'jgh-faint') for (const r of hl) {
      const b = r.getClientRects()[0];
      if (b && b.width && !r.collapsed) return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    }
    return null;
  });
  await page.mouse.click(tap2.x, tap2.y);
  const seenLine = await page.evaluate(`${root()}.querySelector('.popup .seen')?.textContent || ''`);
  check(/^Seen [1-9]\d*× in total · \d+ in the last 30 days$/.test(seenLine), `popup shows the encounter count: "${seenLine}"`);
  await page.mouse.click(5, 5);
  // Highlighting off: nothing painted, but new text is still counted.
  await page.evaluate(() => [...document.querySelectorAll('.harness-menu')].find((b) => /Toggle highlighting/.test(b.textContent)).click());
  await page.evaluate(() => { const p = document.createElement('p'); p.textContent = '彼は毎朝コーヒーを飲みながら新聞を読んでいる。'; document.querySelector('#chapter').append(p); });
  await page.waitForTimeout(2500);
  await flushExposure();
  const log2 = await expLog();
  const painted = await page.evaluate(() => { let k = 0; for (const h of CSS.highlights.values()) for (const r of h) if (!r.collapsed) k++; return k; });
  check(painted === 0 && totalOf(log2) > t1, `highlighting off: nothing painted (${painted}) but new text is counted (${t1} → ${totalOf(log2)})`);
  await page.evaluate(() => [...document.querySelectorAll('.harness-menu')].find((b) => /Toggle highlighting/.test(b.textContent)).click());
  // Stats view: every point, sortable, filterable.
  await page.evaluate(() => [...document.querySelectorAll('.harness-menu')].find((b) => /exposure stats/i.test(b.textContent)).click());
  const stats = (q) => page.evaluate(`(() => { const r = ${root()}; ${q} })()`);
  const nRows = await stats(`return r.querySelectorAll('table.stats tbody tr').length`);
  check(nRows === 554, `stats view lists every point, zero-count ones included (${nRows})`);
  const totals = await stats(`return [...r.querySelectorAll('table.stats tbody tr')].map((tr) => +tr.cells[4].textContent)`);
  check(totals.every((v, i) => i === 0 || totals[i - 1] >= v) && totals[0] > 0, 'stats sorted by total (desc) by default');
  await stats(`[...r.querySelectorAll('table.stats th')].find((th) => th.textContent.startsWith('Pattern')).click()`);
  const pats = await stats(`return [...r.querySelectorAll('table.stats tbody tr')].slice(0, 30).map((tr) => tr.cells[2].textContent)`);
  check(pats.every((v, i) => i === 0 || pats[i - 1].localeCompare(v, 'ja') <= 0), 'tapping a column header sorts by it');
  await stats(`[...r.querySelectorAll('.fchips[aria-label="Level"] button')].find((b) => b.textContent === 'N4').click()`);
  const lv = await stats(`return [...new Set([...r.querySelectorAll('table.stats tbody tr')].map((tr) => tr.cells[0].textContent))]`);
  await stats(`[...r.querySelectorAll('.fchips[aria-label="Status"] button')].find((b) => b.textContent === 'Known').click()`);
  await stats(`[...r.querySelectorAll('.fchips[aria-label="Level"] button')].find((b) => b.textContent === 'All').click()`);
  const knownRows = await stats(`return [...r.querySelectorAll('table.stats tbody tr')].map((tr) => tr.cells[1].textContent + ':' + tr.cells[3].textContent)`);
  check(lv.join() === 'N4' && knownRows.includes('#' + markedId + ':known') && knownRows.every((x) => x.endsWith(':known')), `level and status filters (${lv.join()}; known: ${knownRows.join(' ')})`);
  if (shots) {
    await page.setViewportSize({ width: 768, height: 1024 });
    await stats(`[...r.querySelectorAll('.fchips[aria-label="Status"] button')].find((b) => b.textContent === 'All').click(); [...r.querySelectorAll('table.stats th')].find((th) => th.textContent.startsWith('Total')).click()`);
    await page.screenshot({ path: path.join(shots, 'exposure-stats.png') });
    await page.setViewportSize({ width: 1100, height: 760 });
  }
  const dl = page.waitForEvent('download');
  await stats(`[...r.querySelectorAll('.panel.wide button')].find((b) => b.textContent === 'CSV').click()`);
  const csvText = await (await dl).createReadStream().then((st) => new Promise((res) => { let d = ''; st.on('data', (c) => (d += c)); st.on('end', () => res(d)); }));
  check(csvText.startsWith('id,level,pattern,status,total,last_30_days,first_seen,last_seen,distinct_pages,examples') && csvText.trim().split('\n').length === 555, `CSV export has a row per point (${csvText.trim().split('\n').length - 1})`);
  await stats(`[...r.querySelectorAll('.panel.wide button')].find((b) => b.textContent === 'Close').click()`);

  // ---- Cloud sync against the Worker running locally (in-memory SQLite) ----
  const syncSrv = spawn(process.execPath, ['--no-warnings', path.join(here, 'sync-server.mjs'), '8790', 'tok'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 600));
  const server = async (items, token = 'tok') => (await fetch('http://localhost:8790/sync', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ items }) })).json();
  const R = 'document.querySelector("div[data-jgh-ui]").shadowRoot';
  const openSync = async () => {
    await page.evaluate(() => document.querySelector('.harness-menu').click());
    await page.evaluate(`(() => { const d = [...${R}.querySelectorAll('details')].find((x) => /sync/i.test(x.querySelector('summary').textContent)); d.open = true; })()`);
  };
  const clickBtn = (label) => page.evaluate(`[...${R}.querySelectorAll('details button')].find((b) => b.textContent.startsWith(${JSON.stringify(label)})).click()`);
  const syncStatus = () => page.evaluate(`[...${R}.querySelectorAll('details')].find((x) => /sync/i.test(x.querySelector('summary').textContent)).querySelector('.row div').textContent`);
  try {
    await openSync();
    check(await page.evaluate(`![...${R}.querySelectorAll('details button')].some((b) => b.textContent === 'Sync now')`), 'Sync button hidden until URL + token are set');
    await page.evaluate(`(() => { const d = ${R}; d.querySelector('input[type=url]').value = 'http://localhost:8790'; d.querySelector('input[type=password]').value = 'tok'; })()`);
    await clickBtn('Save');
    await clickBtn('Sync now');
    await page.waitForFunction(`/Synced just now|failed/.test([...${R}.querySelectorAll('details')].find((x) => /sync/i.test(x.querySelector('summary').textContent)).querySelector('.row div').textContent)`, null, { timeout: 10000 });
    check(/Synced just now/.test(await syncStatus()), `sync succeeds: ${await syncStatus()}`);
    const exServer = await (await fetch('http://localhost:8790/exposure', { method: 'POST', headers: { Authorization: 'Bearer tok', 'Content-Type': 'application/json' }, body: '{}' })).json();
    check(exServer.logs && exServer.logs.length === 1 && Object.keys(exServer.logs[0].points).length > 0 && /Exposure: 1 device/.test(await syncStatus()), `Sync now uploads this device's exposure log (${exServer.logs && exServer.logs.length} log(s))`);
    let rows = (await server([])).items;
    const ids = rows.map((r) => r.id);
    check(ids.includes('29') && rows.find((r) => r.id === '29').known === 1 && ids.includes('ni-wa'), `stamped marks reach the server: ${JSON.stringify(rows)}`);
    check(!ids.includes('4') && !ids.includes('81'), 'unclaimed (pre-sync) selections are not uploaded');

    // another device: a newer change (63 → Known) and an older one (29 → Learn, ignored)
    const t29 = rows.find((r) => r.id === '29').updated_at;
    await server([{ id: '63', known: 1, stage: 'known', updated_at: Date.now() + 5000 }, { id: '29', known: 0, stage: 'learn', updated_at: t29 - 1 }]);
    await clickBtn('Sync now');
    await page.waitForTimeout(800);
    const local = await page.evaluate(() => JSON.parse(localStorage.getItem('jgh-harness:settings')).progress);
    check(local['63'] && local['63'].stage === 'known', 'a newer change from another device arrives');
    check(local['29'] && local['29'].stage === 'known' && local['29'].updated_at === t29, 'an older change from another device is ignored');

    // claim old selections → they upload on the next sync
    await clickBtn('Claim existing selections');
    await clickBtn('Sync now');
    await page.waitForTimeout(800);
    rows = (await server([])).items;
    check(rows.some((r) => r.id === '4') && rows.some((r) => r.id === '81'), 'after "Claim existing selections", old selections upload');

    // wrong token → error shown
    await page.evaluate(`(() => { ${R}.querySelector('input[type=password]').value = 'nope'; })()`);
    await clickBtn('Save');
    await clickBtn('Sync now');
    await page.waitForTimeout(800);
    check(/401/.test(await syncStatus()), `wrong token shows the error: ${await syncStatus()}`);

    // export backup
    const [dl] = await Promise.all([page.waitForEvent('download'), clickBtn('Export JSON')]);
    const file = JSON.parse(readFileSync(await dl.path(), 'utf8'));
    check(file.format === 'jgh-progress' && file.items.some((i) => i.id === '63' && i.stage === 'known'), 'Export JSON downloads a backup with the marks');
    await page.evaluate(`[...${R}.querySelectorAll('details')].find((x) => /sync/i.test(x.querySelector('summary').textContent)).scrollIntoView()`);
    if (shots) await page.screenshot({ path: path.join(shots, 'sync.png') });
    await page.evaluate(`${R}.querySelector('.actions .btn').click()`);
  } finally {
    syncSrv.kill();
  }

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
