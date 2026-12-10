// Exposure tracking tests: dedupe per day, per-device logs that merge additively (also through
// the real sync Worker over SQLite), pruning, examples, two tabs on one device, and that
// matching every rule then filtering for display paints exactly what matching only the
// active rules did before.
import {
  dayNum, newLog, sentenceEvents, freshSeen, record, prune, combine, mergeRemote, statsRows, toCsv, KEEP_DAYS,
} from '../src/core/exposure.js';
import { compileRules, matchSentence, normalizeTokens, resolveMatches } from '../src/core/engine.js';
import { compilePatterns } from '../src/core/patterns.js';
import worker from '../sync-worker/src/index.js';
import { makeD1 } from './sync-test.js';

const TOKEN = 'test-token';

// A sentence as the pipeline sees it: matches after resolution with every point shown.
const S1 = '雨が降っているので、出かけません。';
const S1_MATCHES = [{ id: '2', start: 1, end: 2 }, { id: '29', start: 4, end: 7 }, { id: '413', start: 7, end: 9 }, { id: '18', start: 13, end: 16 }];
const S2 = '雨が降っています。';
const S2_MATCHES = [{ id: '2', start: 1, end: 2 }, { id: '29', start: 4, end: 7 }];

// "Load" a page: every sentence on it is analysed and recorded (what analysisStep does).
function readPage(log, seen, page, day, sentences) {
  let n = 0;
  for (const [sent, ms] of sentences) n += record(log, seen, sentenceEvents(ms, sent, page, day), { day, page, sentence: sent });
  return n;
}

async function postExposure(env, log) {
  const req = new Request('https://sync.example.workers.dev/exposure', {
    method: 'POST', headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json', Origin: 'https://reader.ttsu.app' },
    body: JSON.stringify({ log }),
  });
  const res = await worker.fetch(req, env);
  return { status: res.status, body: await res.json() };
}

export async function runExposureTests() {
  const fails = [];
  const ok = (cond, msg) => { if (!cond) fails.push(msg); };
  const D = 20000; // some day

  // ---- dedupe: same page twice on one day = 1; again the next day = 2 ----
  {
    const log = newLog('dA');
    let seen = freshSeen(null, D);
    readPage(log, seen, 'p1', D, [[S1, S1_MATCHES]]);
    readPage(log, seen, 'p1', D, [[S1, S1_MATCHES]]); // re-render / scroll back / reload
    ok(log.points['29'].t === 1 && log.points['413'].t === 1, `same page twice on the same day = 1 (got ${log.points['29'].t})`);
    seen = freshSeen(seen, D + 1);
    readPage(log, seen, 'p1', D + 1, [[S1, S1_MATCHES]]);
    ok(log.points['29'].t === 2 && log.points['29'].d[D] === 1 && log.points['29'].d[D + 1] === 1, 'same page the next day = 2 (one per day)');
    ok(log.points['29'].f === D && log.points['29'].l === D + 1, 'first / last seen days');
    // another page, same day: a real second encounter; distinct pages = 2
    readPage(log, seen, 'p2', D + 1, [[S1, S1_MATCHES]]);
    ok(log.points['29'].t === 3 && log.points['29'].p.length === 2, 'same sentence on another page counts, distinct pages = 2');
    // two instances of one point in one sentence are two encounters
    const two = [{ id: '29', start: 0, end: 2 }, { id: '29', start: 5, end: 7 }];
    const L2 = newLog('dB');
    readPage(L2, freshSeen(null, D), 'p1', D, [['見ていて、待っている。', two]]);
    ok(L2.points['29'].t === 2, 'two matches of one point in a sentence = 2 encounters');
    // order of matches doesn't change the keys (deterministic dedupe)
    const s = freshSeen(null, D);
    const L3 = newLog('dC');
    readPage(L3, s, 'p1', D, [['見ていて、待っている。', two]]);
    readPage(L3, s, 'p1', D, [['見ていて、待っている。', [...two].reverse()]]);
    ok(L3.points['29'].t === 2, 'match order does not affect dedupe');
  }

  // ---- examples (≤ 3, newest replace oldest, length-capped) and pruning ----
  {
    const log = newLog('dA');
    const seen = freshSeen(null, D);
    for (let i = 0; i < 5; i++) readPage(log, seen, 'p' + i, D, [[`文${i}`.padEnd(i === 4 ? 200 : 3, 'あ'), [{ id: '1', start: 0, end: 1 }]]]);
    const x = log.points['1'].x;
    ok(x.length === 3 && x[0][1].startsWith('文2') && x[2][1].startsWith('文4'), 'keeps the 3 newest examples');
    ok(x[2][1].length <= 80 && x[2][1].endsWith('…'), 'long example sentences are capped');
    log.points['1'].d[D - KEEP_DAYS - 5] = 7;
    log.points['1'].t += 7;
    prune(log, D);
    ok(!(D - KEEP_DAYS - 5 in log.points['1'].d) && log.points['1'].t === 12, 'prune drops old daily detail but keeps the total');
    const c = combine([log], D + 40).get('1');
    ok(c.total === 12 && c.last30 === 0, 'last 30 days computed from daily counts');
  }

  // ---- device merge: logs sum; re-syncing never double counts ----
  {
    const A = newLog('dA');
    const B = newLog('dB');
    readPage(A, freshSeen(null, D), 'p1', D, [[S1, S1_MATCHES]]);          // A: 29×1
    const sb = freshSeen(null, D);
    readPage(B, sb, 'p9', D, [[S1, S1_MATCHES], [S2, S2_MATCHES]]);        // B: 29×2
    A.rev = 1; B.rev = 1;
    const sum = combine([A, B], D).get('29');
    ok(sum.total === 3 && sum.last30 === 3 && sum.pages === 2, `two devices sum (got ${sum.total})`);

    // through the Worker: A uploads, B uploads, both download; then everyone syncs again
    const env = { DB: await makeD1(), SYNC_TOKEN: TOKEN };
    let remA = {}, remB = {};
    const sync = async (log, rem) => { const r = await postExposure(env, log); ok(r.status === 200, 'exposure sync 200'); return mergeRemote(rem, r.body.logs, log.device).remotes; };
    remA = await sync(A, remA);
    remB = await sync(B, remB);
    remA = await sync(A, remA);
    const viewA = () => combine([A, ...Object.values(remA)], D).get('29').total;
    const viewB = () => combine([B, ...Object.values(remB)], D).get('29').total;
    ok(viewA() === 3 && viewB() === 3, `both devices show the sum after syncing (A ${viewA()}, B ${viewB()})`);
    remA = await sync(A, remA); remA = await sync(A, remA); remB = await sync(B, remB);
    ok(viewA() === 3 && viewB() === 3, 're-syncing does not double count');
    ok(!remA.dA && !remB.dB, 'a device never takes its own log from the server');

    // B reads more and syncs; A picks it up. An older upload of B can't overwrite it.
    readPage(B, sb, 'p9', D, [['雨が降っていた。', [{ id: '29', start: 4, end: 7 }]]]);
    B.rev = 2;
    const staleB = JSON.parse(JSON.stringify({ ...B, rev: 1, points: { 29: { t: 1, d: { [D]: 1 }, f: D, l: D, p: [], x: [] } } }));
    remB = await sync(B, remB);
    await postExposure(env, staleB); // old copy arriving late
    remA = await sync(A, remA);
    ok(viewA() === 4, `newer log of a device wins on the server (A sees ${viewA()})`);
    // a stale local copy of a remote log never replaces a newer one
    ok(mergeRemote({ dB: B }, [staleB], 'dA').remotes.dB.rev === 2, 'client keeps the newer remote rev');
  }

  // ---- stats rows / CSV include zero-encounter points ----
  {
    const log = newLog('dA');
    readPage(log, freshSeen(null, D), 'p1', D, [[S1, S1_MATCHES]]);
    const rows = statsRows([{ id: '29', level: 'N5', pattern: '〜ている', status: 'learn' }, { id: '999', level: 'N1', pattern: '〜x', status: 'not set' }], combine([log], D));
    ok(rows.length === 2 && rows[1].total === 0 && rows[0].total === 1, 'stats rows list zero-encounter points too');
    const csv = toCsv(rows);
    ok(csv.split('\n')[0].startsWith('id,level,pattern,status,total,last_30_days') && csv.includes('999,N1,〜x,not set,0,0'), 'CSV export');
  }

  return fails;
}

// Two tabs on one device: each write re-reads storage, so both tabs' counts survive and a
// sentence both tabs analysed is counted once. Uses the real ExposureStore over a fake storage.
export async function runStoreTests() {
  const fails = [];
  const ok = (cond, msg) => { if (!cond) fails.push(msg); };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
  globalThis.addEventListener = globalThis.addEventListener || (() => {});
  globalThis.document = globalThis.document || { addEventListener: () => {}, visibilityState: 'visible' };
  const { ExposureStore } = await import('../src/runtime/exposure-store.js');
  const day = dayNum();
  const tab1 = new ExposureStore();
  const tab2 = new ExposureStore();
  ok(tab1.device === tab2.device, 'tabs share the device id');
  tab1.add(sentenceEvents(S1_MATCHES, S1, 'p1', day), day, 'p1', S1);
  tab2.add(sentenceEvents(S1_MATCHES, S1, 'p1', day), day, 'p1', S1); // same page open twice
  tab2.add(sentenceEvents(S2_MATCHES, S2, 'p1', day), day, 'p1', S2);
  tab1.flush();
  tab2.flush();
  const c = new ExposureStore().combined().get('29');
  ok(c && c.total === 2, `two tabs: shared sentence once, both tabs' other counts kept (got ${c && c.total})`);
  tab1.add(sentenceEvents(S1_MATCHES, S1, 'p1', day), day, 'p1', S1);
  tab1.flush();
  ok(new ExposureStore().combined().get('29').total === 2, 'reload on the same day adds nothing');
  return fails;
}

// Matching all rules and filtering for display = matching only the active rules (pre-v1.7.0).
export function runDisplayEquivalence(rulesFile, patternsFile, tokenize) {
  const fails = [];
  const patterns = compilePatterns(patternsFile);
  const all = compileRules(rulesFile);
  const byAll = new Map(all.map((r) => [r.id, r]));
  for (const p of patterns.list) byAll.set(p.id, p);
  const sentences = [];
  for (const r of Object.values(rulesFile.rules)) for (const s of (r.tests && r.tests.match) || []) sentences.push(s.replace(/[【】]/g, ''));
  for (const p of patternsFile.patterns) for (const s of (p.tests && p.tests.match) || []) sentences.push(s.replace(/[【】]/g, ''));
  const ids = [...all.map((r) => r.id), ...patterns.list.map((p) => p.id)];
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const toks = sentences.map((s) => normalizeTokens(tokenize(s)));
  const rawAll = sentences.map((s, i) => matchSentence(all, toks[i], s, patterns));
  for (const frac of [0.05, 0.2, 0.5, 0.9]) {
    const activeIds = new Set(ids.filter(() => rnd() < frac));
    const subset = {};
    for (const id of activeIds) if (rulesFile.rules[id]) subset[id] = rulesFile.rules[id];
    const part = compileRules({ macros: rulesFile.macros, rules: subset });
    const byPart = new Map(part.map((r) => [r.id, r]));
    for (const p of patterns.list) byPart.set(p.id, p);
    const shown = (id) => activeIds.has(id);
    let diff = 0;
    sentences.forEach((s, i) => {
      const before = resolveMatches(matchSentence(part, toks[i], s, patterns), byPart, shown);
      const after = resolveMatches(rawAll[i], byAll, shown);
      const key = (ms) => ms.map((m) => `${m.id}@${m.segs.join(';')}`).sort().join('|');
      if (key(before) !== key(after)) { diff++; if (diff <= 3) fails.push(`display differs (${Math.round(frac * 100)}% active): ${s}  before ${key(before)}  after ${key(after)}`); }
    });
    if (diff > 3) fails.push(`…${diff} sentences differ at ${Math.round(frac * 100)}% active`);
  }
  return { fails, sentences: sentences.length };
}
