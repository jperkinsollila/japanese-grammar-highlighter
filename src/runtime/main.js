// Japanese grammar highlighter — userscript entry point.
//
// Pipeline: find Japanese text blocks (MutationObserver) → watch which are on or near screen
// (IntersectionObserver) → tokenize + match one sentence per idle slice
// (requestIdleCallback) → paint with the CSS Highlight API. Nothing runs on the page-turn path.

import rulesFile from '../grammar-rules.json';
import patternsFile from '../particle-patterns.json';
import { compileRules, normalizeTokens, matchSentence, splitSentences, resolveMatches } from '../core/engine.js';
import { compilePatterns } from '../core/patterns.js';
import { loadTokenizer } from './dict.js';
import { collectBlock, findBlock, looksJapanese, isBlockEl, UI_ATTR } from './textmap.js';
import { HighlightRenderer, WrapRenderer, PALETTE, paletteCss } from './render.js';
import { UI, pageIsDark } from './ui.js';
import { DEFAULT_SETTINGS, computeActive, importGrammarCsv, effectiveStage, levelProgress } from './stages.js';
import { stamp, toWire, mergeInto, unclaimed, exportBackup, importBackup } from '../core/sync.js';
import { sentenceEvents, dayNum, pageKeyOf, statsRows, toCsv, EMPTY_STATS } from '../core/exposure.js';
import { ExposureStore } from './exposure-store.js';
import { chosenStage } from './stages.js';

const PREFIX = 'jgh-';
const LOOKAHEAD = 12; // sibling blocks prepared ahead of the visible ones (next page in paginated mode)

// ---------------------------------------------------------------- storage
const hasGM = typeof GM_getValue === 'function';
function loadSettings() {
  let raw = hasGM ? GM_getValue('settings', null) : null;
  if (!hasGM) { try { raw = JSON.parse(localStorage.getItem('jgh-settings')); } catch (e) { raw = null; } }
  return migrateProgress({ ...DEFAULT_SETTINGS, ...(raw || {}) });
}

// Numbered points that became particle patterns (e.g. #156 → "ni-tsuite"): carry over marks once.
function migrateProgress(s) {
  const progress = { ...(s.progress || {}) };
  let changed = false;
  for (const p of patternsFile.patterns) {
    if (progress[p.id]) continue;
    for (const old of p.replacesRules || []) {
      if (progress[old]) { progress[p.id] = progress[old]; changed = true; break; }
    }
  }
  return changed ? { ...s, progress } : s;
}
function storeSettings(s) {
  if (hasGM) GM_setValue('settings', s);
  else { try { localStorage.setItem('jgh-settings', JSON.stringify(s)); } catch (e) { /* private mode */ } }
}

class LRU {
  constructor(max) { this.max = max; this.m = new Map(); }
  get(k) { const v = this.m.get(k); if (v !== undefined) { this.m.delete(k); this.m.set(k, v); } return v; }
  set(k, v) { this.m.set(k, v); if (this.m.size > this.max) this.m.delete(this.m.keys().next().value); }
  clear() { this.m.clear(); }
}

// ---------------------------------------------------------------- state
let settings = loadSettings();
const patterns = compilePatterns(patternsFile); // always matched in full: they consume single particles
const ALL_IDS = [...Object.keys(rulesFile.rules).filter((id) => rulesFile.rules[id].supported), ...patterns.list.map((p) => p.id)];
const isKnownId = (id) => (rulesFile.rules[id] && rulesFile.rules[id].supported) || patterns.byId.has(id);
let active = computeActive(settings, PALETTE.length, ALL_IDS);
// Every supported rule is matched, whatever its stage, so exposure can be counted for all
// points; what gets painted is filtered afterwards (resolveMatches' isShown), which gives the
// same highlights as matching only the active rules (see tests/exposure-test.js).
const compiled = compileRules(rulesFile);
const byId = new Map(compiled.map((r) => [r.id, r]));
for (const p of patterns.list) byId.set(p.id, p);
const isShown = (id) => active.colorOf.has(id) || active.faint.has(id);
const exposure = new ExposureStore();
const PAGE = pageKeyOf(location);
let rulesetVersion = 0;
let tokenizer = null;
let tokenizerState = 'idle'; // idle | loading | downloading | ready | error
let downloadPct = 0;
let tokenizerError = '';

const tokenCache = new LRU(6000); // sentence → normalized tokens (survives ruleset changes)
const matchCache = new LRU(6000); // sentence → { raw matches, resolved with every point shown }
const states = new Map(); // block element → { text, map, matches, version, painted }
const observed = new Set();
const visible = new Set();
const queue = [];
const queued = new Set();
const scanJobs = [];
const walkers = new WeakMap();
let job = null;
let idleHandle = 0;

const ric = window.requestIdleCallback
  ? (cb) => window.requestIdleCallback(cb, { timeout: 400 })
  : (cb) => setTimeout(() => cb({ timeRemaining: () => 8, didTimeout: true }), 40);

let mo = null;
const renderer = HighlightRenderer.supported()
  ? new HighlightRenderer(PREFIX)
  : new WrapRenderer(PREFIX, () => {}, () => { if (mo) mo.takeRecords(); });

const ui = new UI({
  getSettings: () => settings,
  saveSettings: (patch) => { settings = { ...settings, ...patch }; storeSettings(settings); applySettings(); },
  // Marking a point in the popup or the list: saved immediately in Violentmonkey storage.
  // Every user change gets a fresh timestamp, un-marking included (see src/core/sync.js).
  setStage: (id, stage) => {
    settings = { ...settings, progress: { ...(settings.progress || {}), [id]: stamp(stage) } };
    storeSettings(settings);
    applySettings();
  },
  setStages: (ids, stage) => {
    const progress = { ...(settings.progress || {}) };
    const now = Date.now();
    for (const id of ids) progress[id] = stamp(stage, now);
    settings = { ...settings, progress };
    storeSettings(settings);
    applySettings();
  },
  stageOf: (id) => effectiveStage(settings, id),
  listRules: () => allPoints(),
  importCsv: async (text, name) => {
    const { rows, warnings } = importGrammarCsv(text);
    // Importing is a user action: each CSV row becomes a stamped mark (never a deletion), so it
    // syncs like any other change. csvRows is kept for the CSV's Pattern/Meaning text.
    const now = Date.now();
    const progress = { ...(settings.progress || {}) };
    for (const [id, row] of Object.entries(rows)) progress[id] = stamp(csvStage(row.stage), now);
    settings = { ...settings, csvRows: rows, progress, csvInfo: { name, importedAt: now, count: Object.keys(rows).length } };
    storeSettings(settings);
    applySettings();
    return { count: Object.keys(rows).length, strong: active.strong.length, caught: Object.values(rows).filter((r) => r.stage === 'caught').length, warnings };
  },
  status: () => statusInfo(),
  // ---- exposure ----
  exposureRows: () => exposureRows(),
  exposureCsv: () => toCsv(exposureRows()),
  exposureJson: () => JSON.stringify({ exportedAt: new Date().toISOString(), points: exposureRows(), devices: exposure.exportAll() }, null, 1),
  exposureInfo: () => ({ device: exposure.device, devices: 1 + Object.keys(exposure.remotes()).length }),
  // ---- cloud sync + backup ----
  syncInfo: () => ({ ...(settings.sync || {}), unclaimed: unclaimedIds().length }),
  saveSync: (url, token) => {
    url = String(url || '').trim().replace(/\/+$/, '');
    token = String(token || '').trim();
    settings = { ...settings, sync: url && token ? { ...(settings.sync || {}), url, token, lastError: null } : null };
    storeSettings(settings);
  },
  syncNow: () => syncNow(),
  exportBackup: () => JSON.stringify(exportBackup(settings.progress), null, 1),
  importBackup: (text) => {
    const { progress, changed } = importBackup(settings.progress, text);
    settings = { ...settings, progress };
    storeSettings(settings);
    applySettings();
    return changed;
  },
  // One-time, only on request: stamp selections made before timestamps existed.
  claimExisting: () => {
    const ids = unclaimedIds();
    const now = Date.now();
    const progress = { ...(settings.progress || {}) };
    for (const id of ids) progress[id] = stamp(effectiveStage(settings, id), now);
    settings = { ...settings, progress };
    storeSettings(settings);
    return ids.length;
  },
});

function csvStage(stage) {
  if (stage === 'confirmed' || stage === 'heard') return 'learn';
  if (stage === 'caught') return 'faint';
  if (stage === 'automatic') return 'known';
  return 'none';
}

// Selections without a timestamp: old in-script marks, and stages from a CSV imported before
// v1.5 that no mark overrides. Only "Claim existing selections" ever stamps these.
function unclaimedIds() {
  const ids = new Set(unclaimed(settings.progress));
  for (const id of Object.keys(settings.csvRows || {})) if (!(settings.progress || {})[id]) ids.add(id);
  return [...ids];
}

function syncEndpoint(url) {
  return /\/sync$/.test(url) ? url : url + '/sync';
}
function exposureEndpoint(url) {
  return url.replace(/\/sync$/, '') + '/exposure';
}

// Exposure: upload this device's log, keep every other device's latest log. A Worker from
// before v1.7.0 answers 404; marks still sync and the reply says the Worker needs updating.
async function syncExposure(cfg) {
  const r = await httpJson('POST', exposureEndpoint(cfg.url), { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' }, JSON.stringify({ log: exposure.ownLog() }));
  if (r.status === 404) return { error: 'exposure not synced: redeploy the sync Worker (v1.7.0) and run schema.sql' };
  if (r.status !== 200 || !r.data || !Array.isArray(r.data.logs)) return { error: `exposure not synced: server answered ${r.status}${r.data && r.data.error ? ' (' + r.data.error + ')' : ''}` };
  return { devices: r.data.logs.length, changed: exposure.acceptRemote(r.data.logs) };
}

// GM_xmlhttpRequest is not subject to page CSP / CORS; fetch is the fallback (the Worker sends CORS headers).
function httpJson(method, url, headers, body) {
  return new Promise((resolve, reject) => {
    const gm = typeof GM_xmlhttpRequest === 'function' ? GM_xmlhttpRequest : null;
    if (gm) {
      gm({
        method, url, headers, data: body, responseType: 'json', timeout: 20000,
        onload: (r) => {
          let data = r.response;
          if (typeof data === 'string') { try { data = JSON.parse(data); } catch (e) { data = null; } }
          if (data == null && r.responseText) { try { data = JSON.parse(r.responseText); } catch (e) { data = null; } }
          resolve({ status: r.status, data });
        },
        onerror: () => reject(new Error('network error')),
        ontimeout: () => reject(new Error('timed out')),
      });
    } else {
      fetch(url, { method, headers, body }).then(async (r) => resolve({ status: r.status, data: await r.json().catch(() => null) }), () => reject(new Error('network error')));
    }
  });
}

let syncing = null;
function syncNow() {
  if (syncing) return syncing;
  const cfg = settings.sync;
  if (!cfg || !cfg.url || !cfg.token) return Promise.reject(new Error('Sync is not set up.'));
  syncing = (async () => {
    try {
      const sent = toWire(settings.progress);
      const r = await httpJson('POST', syncEndpoint(cfg.url), { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' }, JSON.stringify({ items: sent }));
      if (r.status === 401) throw new Error('wrong sync token (401)');
      if (r.status !== 200 || !r.data || !Array.isArray(r.data.items)) throw new Error(`server answered ${r.status}${r.data && r.data.error ? ': ' + r.data.error : ''}`);
      // re-read settings: the user may have toggled something while the request was in flight
      const { progress, changed } = mergeInto(settings.progress, r.data.items);
      let ex;
      try { ex = await syncExposure(cfg); } catch (e) { ex = { error: 'exposure not synced: ' + ((e && e.message) || e) }; }
      settings = { ...settings, progress, sync: { ...settings.sync, lastSyncAt: Date.now(), lastError: ex.error || null } };
      storeSettings(settings);
      applySettings();
      return { sent: sent.length, received: r.data.items.length, changed, exposure: ex };
    } catch (e) {
      settings = { ...settings, sync: { ...settings.sync, lastError: (e && e.message) || String(e) } };
      storeSettings(settings);
      throw e;
    } finally {
      syncing = null;
    }
  })();
  return syncing;
}

const levelRank = (l) => ({ N5: 0, N4: 1, N3: 2, N2: 3, N1: 4 }[l] ?? 5);
// numbered points by #, particle patterns after the numbered points of their level
const orderKey = (x) => (/^\d+$/.test(x.id) ? +x.id : 10000);

function patternTitle(p) {
  return p.surfaces.slice(0, 3).map((x) => '〜' + x).join(' / ');
}

function ruleInfo(id) {
  const pat = patterns.byId.get(id);
  if (pat) {
    return {
      pattern: patternTitle(pat),
      meaning: '',
      stage: effectiveStage(settings, id),
      components: pat.components.map((c) => {
        const rid = patternsFile.particleRules[c];
        const r = rid && rulesFile.rules[rid];
        return r ? `${c} (#${rid} ${r.meaning})` : c;
      }),
    };
  }
  const r = rulesFile.rules[id];
  const c = (settings.csvRows || {})[id];
  return {
    pattern: (c && c.pattern) || (r && r.pattern) || '',
    meaning: (c && c.meaning) || (r && r.meaning) || '',
    stage: effectiveStage(settings, id),
  };
}

// Exposure stats for every point in the grammar list (zero rows included).
function exposureRows() {
  const status = (id) => ({ learn: 'learn', faint: 'faint', known: 'known' }[chosenStage(settings, id)] || 'not set');
  const pts = allPoints().map((p) => ({ id: p.id, level: p.level || '', pattern: p.pattern, status: status(p.id), detectable: p.supported }));
  return statsRows(pts, exposure.combined());
}

// Every grammar point the list shows: numbered rules (not the ones moved to particle patterns)
// and particle patterns.
function allPoints() {
  return [
    ...Object.entries(rulesFile.rules).filter(([, r]) => !r.movedTo).map(([id, r]) => ({ id, level: r.level, pattern: r.pattern, meaning: r.meaning, supported: !!r.supported })),
    ...patterns.list.map((p) => ({ id: p.id, level: p.level, pattern: patternTitle(p), meaning: p.meanings.map((m) => m.text).join(' · '), supported: true, particle: true })),
  ].sort((a, b) => levelRank(a.level) - levelRank(b.level) || orderKey(a) - orderKey(b));
}

function statusInfo() {
  const unsupported = [...active.strong, ...active.faint].filter((id) => !isKnownId(id) && (settings.progress || {})[id]);
  const dict = { idle: 'dictionary not loaded yet', loading: 'loading dictionary…', downloading: `downloading dictionary… ${downloadPct}%`, ready: 'dictionary ready (offline)', error: 'dictionary error: ' + tokenizerError }[tokenizerState];
  const mode = renderer instanceof HighlightRenderer ? 'CSS highlights' : 'span fallback';
  return {
    line: `${active.strong.length} learning · ${active.faint.size} faint · ${dict} · ${mode}`,
    unsupported: unsupported.sort((a, b) => a - b),
    progress: levelProgress(settings, allPoints()),
    strong: active.strong.map((id) => ({ id, color: active.colorOf.get(id), ...ruleInfo(id) })),
  };
}

// ---------------------------------------------------------------- settings → ruleset
function wanted() {
  return settings.enabled && (active.strong.length > 0 || active.faint.size > 0);
}

function applySettings() {
  active = computeActive(settings, PALETTE.length, ALL_IDS);
  rulesetVersion++; // re-resolve for display; sentence matches stay cached (they don't depend on stages)
  for (const st of states.values()) renderer.clear(st);
  ui.updateFab();
  for (const b of visible) enqueue(b, true);
  schedule();
}

// ---------------------------------------------------------------- discovery
function scanLater(node) {
  if (node && (node.nodeType === 1 || node.nodeType === 3)) { scanJobs.push(node); schedule(); }
}

// Process up to `budget` text nodes of the oldest scan job.
function scanStep(budget) {
  const rootNode = scanJobs[0];
  if (!rootNode.isConnected) { scanJobs.shift(); return; }
  let w = walkers.get(rootNode);
  if (!w) {
    if (rootNode.nodeType === 3) { considerText(rootNode); scanJobs.shift(); return; }
    w = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT);
    walkers.set(rootNode, w);
  }
  for (let i = 0; i < budget; i++) {
    const n = w.nextNode();
    if (!n) { walkers.delete(rootNode); scanJobs.shift(); return; }
    considerText(n);
  }
}

function considerText(n) {
  const v = n.nodeValue;
  if (!v || v.length < 1 || !looksJapanese(v)) return;
  const block = findBlock(n, document.body);
  if (!block || observed.has(block)) return;
  observed.add(block);
  io.observe(block);
  maybeHint();
}

// First Japanese text on a page while nothing is selected: say how to start, once per page.
let hinted = false;
function maybeHint() {
  if (hinted || !settings.enabled || active.strong.length || active.faint.size) return;
  hinted = true;
  ui.notice('Grammar highlighter: nothing selected yet. Tap 文 (bottom-left) and set some grammar to Learn.');
  setTimeout(() => ui.notice(null), 9000);
}

const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) {
      visible.add(e.target);
      enqueue(e.target, true); lookahead(e.target); // analysed even when nothing is shown: exposure counts
    } else visible.delete(e.target);
  }
  schedule();
}, { rootMargin: '50%' });

function lookahead(block) {
  let n = block.nextElementSibling;
  for (let i = 0; n && i < LOOKAHEAD; n = n.nextElementSibling) {
    if (observed.has(n)) { enqueue(n, false); i++; }
  }
}

function enqueue(block, front) {
  const st = states.get(block);
  if (st && st.version === rulesetVersion && st.painted) return;
  if (queued.has(block)) {
    if (!front) return;
    queue.splice(queue.indexOf(block), 1);
  }
  queued.add(block);
  if (front) queue.unshift(block); else queue.push(block);
}

function invalidate(block) {
  const st = states.get(block);
  if (st) { renderer.clear(st); states.delete(block); }
  if (job && job.block === block) job = null;
  if (visible.has(block)) enqueue(block, true);
}

// ---------------------------------------------------------------- scheduler
function schedule() {
  if (idleHandle) return;
  if (!scanJobs.length && !queue.length && !job) return;
  idleHandle = ric(work) || 1;
}

function work(deadline) {
  idleHandle = 0;
  let steps = 0;
  try {
    while (deadline.timeRemaining() > 3 || steps === 0) {
      steps++;
      if (scanJobs.length) { scanStep(400); continue; }
      if (!tokenizer) { ensureTokenizer(); break; }
      if (!job && !queue.length) break;
      analysisStep();
    }
  } catch (e) {
    console.error('[grammar-highlighter]', e);
  }
  gc();
  schedule();
}

function analysisStep() {
  if (!job) {
    const block = queue.shift();
    queued.delete(block);
    if (!block.isConnected) return;
    let st = states.get(block);
    const fresh = collectBlock(block);
    if (!st || st.text !== fresh.text) {
      if (st) renderer.clear(st);
      st = { text: fresh.text, map: fresh, matches: null, version: -1, painted: null };
      states.set(block, st);
    } else if (st.mapStale || !st.painted) {
      st.map = fresh;
      st.mapStale = false;
    }
    if (st.version === rulesetVersion && st.matches) { paint(block, st); return; }
    job = { block, st, sentences: splitSentences(st.text), i: 0, acc: [] };
    return;
  }
  const { st, sentences } = job;
  if (job.i < sentences.length) {
    const [s, e] = sentences[job.i++];
    const sent = st.text.slice(s, e);
    if (looksJapanese(sent)) {
      let cached = matchCache.get(sent);
      if (!cached) {
        let toks = tokenCache.get(sent);
        if (!toks) { toks = normalizeTokens(tokenizer.tokenize(sent)); tokenCache.set(sent, toks); }
        const raw = matchSentence(compiled, toks, sent, patterns);
        cached = { raw, all: resolveMatches(raw, byId) };
        matchCache.set(sent, cached);
      }
      const ms = cached.raw;
      // Exposure: every point the resolver keeps, whatever its stage (deduped per day in the store).
      if (cached.all.length) {
        const day = dayNum();
        exposure.add(sentenceEvents(cached.all, sent, PAGE, day), day, PAGE, sent);
      }
      for (const m of ms) job.acc.push({ ...m, segs: m.segs.map(([a, b]) => [a + s, b + s]), start: m.start + s, end: m.end + s });
    }
    if (job.i < sentences.length) return;
  }
  st.matches = resolveMatches(job.acc, byId, isShown);
  st.version = rulesetVersion;
  const block = job.block;
  job = null;
  paint(block, st);
}

function paint(block, st) {
  if (!block.isConnected) return;
  const items = [];
  for (const m of wanted() ? st.matches : []) {
    if (active.colorOf.has(m.id)) items.push({ match: m, id: m.id, style: 's' + active.colorOf.get(m.id) });
    else if (active.faint.has(m.id)) items.push({ match: m, id: m.id, style: 'faint' });
  }
  if (st.mapStale) { st.map = collectBlock(block); st.mapStale = false; }
  renderer.render(st, items, document);
  document.documentElement.dataset.jghPainted = String(countPainted());
}

function countPainted() {
  let n = 0;
  for (const st of states.values()) if (st.painted) n += st.painted.length;
  return n;
}

// Removed blocks leave collapsed Ranges behind in the highlight sets; drop them promptly.
let gcTimer = 0;
function gcSoon() {
  if (!gcTimer) gcTimer = setTimeout(() => { gcTimer = 0; lastGc = 0; gc(); }, 300);
}

let lastGc = 0;
function gc() {
  const now = performance.now();
  if (now - lastGc < 2000) return;
  lastGc = now;
  for (const [block, st] of states) {
    if (!block.isConnected) { renderer.clear(st); states.delete(block); }
  }
  for (const b of observed) {
    if (!b.isConnected) { io.unobserve(b); observed.delete(b); visible.delete(b); }
  }
}

// ---------------------------------------------------------------- tokenizer
function ensureTokenizer() {
  if (tokenizerState !== 'idle') return;
  tokenizerState = 'loading';
  let hideTimer = 0;
  loadTokenizer({
    progress: (f) => {
      tokenizerState = 'downloading';
      downloadPct = Math.round(f * 100);
      ui.notice(`Downloading Japanese dictionary (one time, ~18 MB)… ${downloadPct}%`);
    },
    done: () => {
      ui.notice('Dictionary saved: works offline from now on.');
      hideTimer = setTimeout(() => ui.notice(null), 3500);
    },
  }).then((t) => {
    tokenizer = t;
    tokenizerState = 'ready';
    document.documentElement.dataset.jghState = 'ready';
    schedule();
  }, (e) => {
    tokenizerState = 'error';
    tokenizerError = e && e.message ? e.message : String(e);
    clearTimeout(hideTimer);
    ui.notice('Grammar highlighter: could not load the dictionary (' + tokenizerError + '). Reload to retry.');
    setTimeout(() => ui.notice(null), 8000);
    console.error('[grammar-highlighter] dictionary', e);
  });
}

// ---------------------------------------------------------------- taps
function onClick(e) {
  if (ui.contains(e.target)) return;
  if (ui.popupOpen) {
    // Tapping elsewhere closes the popup, and that tap does nothing else (no page turn).
    ui.closePopup();
    e.preventDefault();
    e.stopImmediatePropagation();
    return;
  }
  if (!wanted()) return;
  const x = e.clientX, y = e.clientY;
  const hits = [];
  const candidates = [];
  const tb = e.target && e.target.nodeType === 1 ? findBlock(e.target, document.body) : null;
  if (tb && states.has(tb)) candidates.push(tb);
  for (const b of visible) if (b !== tb && states.has(b)) candidates.push(b);
  for (const b of candidates) {
    const st = states.get(b);
    for (const p of renderer.hitTest(st, x, y, e.target)) hits.push({ p, st });
    if (hits.length) break;
  }
  if (!hits.length) return; // not on a highlight: let ttsu / the page handle the tap
  e.preventDefault();
  e.stopImmediatePropagation();
  const len = (m) => m.segs.reduce((a, s) => a + s[1] - s[0], 0);
  hits.sort((a, b) => len(a.p.match) - len(b.p.match));
  const items = hits.map(({ p, st }) => {
    const seen = exposure.combined().get(p.id) || EMPTY_STATS;
    const item = { id: p.id, style: p.style, ...ruleInfo(p.id), text: p.match.segs.map(([a, b]) => st.text.slice(a, b)).join('…'), seen: { total: seen.total, last30: seen.last30 } };
    const pat = patterns.byId.get(p.id);
    if (pat) {
      // meanings chosen for this occurrence first, the pattern's other uses after
      item.meanings = p.match.meanings.map((k) => pat.meanings[k].text);
      item.otherMeanings = pat.meanings.map((m) => m.text).filter((t) => !item.meanings.includes(t));
    }
    return item;
  });
  ui.showPopup(items, x, y, pageIsDark(e.target));
}

// ---------------------------------------------------------------- boot
function boot() {
  const style = document.createElement('style');
  style.setAttribute(UI_ATTR, '');
  style.textContent = paletteCss(PREFIX);
  (document.head || document.documentElement).append(style);

  window.addEventListener('click', onClick, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { ui.closePopup(); ui.closePanel(); } }, true);

  mo = new MutationObserver((muts) => {
    for (const m of muts) {
      const t = m.target;
      if (t.nodeType === 1 && (t.hasAttribute(UI_ATTR) || (t.closest && t.closest('[' + UI_ATTR + ']')))) continue;
      if (m.type === 'characterData') {
        const b = findBlock(t, document.body);
        if (b && states.has(b)) invalidate(b);
        continue;
      }
      let touched = false;
      for (const n of m.addedNodes) {
        if (n.nodeType === 1 && n.hasAttribute(UI_ATTR)) continue;
        if (n.nodeType === 1 || n.nodeType === 3) { scanLater(n); touched = true; }
      }
      if (m.removedNodes.length) { touched = true; gcSoon(); }
      if (touched) {
        const b = t.nodeType === 1 ? (isBlockEl(t) ? t : findBlock(t, document.body)) : null;
        if (b && states.has(b)) invalidate(b);
      }
    }
    schedule();
  });
  mo.observe(document.body || document.documentElement, { childList: true, subtree: true, characterData: true });

  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('Grammar highlighter settings', () => ui.openPanel());
    GM_registerMenuCommand('Grammar exposure stats', () => ui.openStats());
    GM_registerMenuCommand('Toggle highlighting on/off', () => ui.h.saveSettings({ enabled: !settings.enabled }));
    GM_registerMenuCommand('Sync progress now', () => {
      if (!settings.sync) { ui.openPanel(); return; }
      ui.notice('Syncing…');
      syncNow().then((r) => ui.notice(`Synced: ${r.changed} change(s) received.`), (e) => ui.notice('Sync failed: ' + e.message)).finally(() => setTimeout(() => ui.notice(null), 4000));
    });
  }
  if (typeof GM_addValueChangeListener === 'function') {
    GM_addValueChangeListener('settings', (k, oldV, newV, remote) => {
      if (remote) { settings = { ...DEFAULT_SETTINGS, ...(newV || {}) }; applySettings(); }
    });
    for (const k of ['exposure', 'exposureRemote']) GM_addValueChangeListener(k, () => exposure.invalidate());
  }

  applySettings();
  scanLater(document.body || document.documentElement);
}

if (document.body) boot();
else document.addEventListener('DOMContentLoaded', boot, { once: true });
